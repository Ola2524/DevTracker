import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient, Track, DeveloperLevel } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed test user from .syntera/test-accounts.json (password never hardcoded)
  const TEST_EMAIL = 'syntera.test+devtracker7025a9@example.com';
  try {
    const accounts = JSON.parse(
      readFileSync(join(__dirname, '..', '..', '.syntera', 'test-accounts.json'), 'utf-8'),
    ) as Array<{ email: string; password: string }>;
    const entry = accounts.find((a) => a.email === TEST_EMAIL);
    if (!entry) {
      console.warn(`No test account entry found for ${TEST_EMAIL}; skipping user seed.`);
    } else {
      const hashed = await bcrypt.hash(entry.password, 10);
      await prisma.user.upsert({
        where: { email: TEST_EMAIL },
        update: {},
        create: { email: TEST_EMAIL, passwordHash: hashed, name: 'Test User' },
      });
      console.log(`Seeded test user ${TEST_EMAIL}.`);
    }
  } catch (err) {
    console.warn('Could not read .syntera/test-accounts.json; skipping user seed.', err);
  }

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
