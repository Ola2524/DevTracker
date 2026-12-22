import { PrismaClient, Track } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const prisma = new PrismaClient();

interface TestAccount {
  email: string;
  password: string;
  role: string;
}

function loadTestAccounts(): TestAccount[] {
  try {
    const raw = readFileSync(resolve(__dirname, '../../.syntera/test-accounts.json'), 'utf-8');
    return JSON.parse(raw) as TestAccount[];
  } catch {
    console.warn('No .syntera/test-accounts.json found; skipping test account seeding.');
    return [];
  }
}

async function main() {
  console.log('Seeding database...');

  // Seed market skill data for each track
  const frontendSkills = [
    { skillName: 'React', demandRank: 1 },
    { skillName: 'TypeScript', demandRank: 2 },
    { skillName: 'Next.js', demandRank: 3 },
    { skillName: 'Tailwind CSS', demandRank: 4 },
    { skillName: 'GraphQL', demandRank: 5 },
  ];

  const backendSkills = [
    { skillName: 'Node.js', demandRank: 1 },
    { skillName: 'PostgreSQL', demandRank: 2 },
    { skillName: 'Docker', demandRank: 3 },
    { skillName: 'Redis', demandRank: 4 },
    { skillName: 'GraphQL', demandRank: 5 },
  ];

  for (const skill of frontendSkills) {
    await prisma.marketSkillData.upsert({
      where: {
        track_skillName_source: {
          track: Track.FRONTEND,
          skillName: skill.skillName,
          source: 'seed',
        },
      },
      update: { demandRank: skill.demandRank },
      create: {
        track: Track.FRONTEND,
        skillName: skill.skillName,
        demandRank: skill.demandRank,
        source: 'seed',
      },
    });
  }

  for (const skill of backendSkills) {
    await prisma.marketSkillData.upsert({
      where: {
        track_skillName_source: {
          track: Track.BACKEND,
          skillName: skill.skillName,
          source: 'seed',
        },
      },
      update: { demandRank: skill.demandRank },
      create: {
        track: Track.BACKEND,
        skillName: skill.skillName,
        demandRank: skill.demandRank,
        source: 'seed',
      },
    });
  }

  // Seed test accounts from .syntera/test-accounts.json
  const accounts = loadTestAccounts();
  for (const account of accounts) {
    const passwordHash = await bcrypt.hash(account.password, 10);
    await prisma.user.upsert({
      where: { email: account.email },
      update: { passwordHash },
      create: {
        email: account.email,
        passwordHash,
        name: account.role === 'test' ? 'Test User' : account.email.split('@')[0],
      },
    });
  }
  if (accounts.length > 0) {
    console.log(`Seeded ${accounts.length} test account(s).`);
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
