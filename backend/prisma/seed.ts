import { PrismaClient, Track, DeveloperLevel } from '@prisma/client';

const prisma = new PrismaClient();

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
