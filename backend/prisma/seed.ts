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

  const fullstackSkills = [
    { skillName: 'Next.js', demandRank: 1 },
    { skillName: 'TypeScript', demandRank: 2 },
    { skillName: 'PostgreSQL', demandRank: 3 },
    { skillName: 'Docker', demandRank: 4 },
    { skillName: 'AWS', demandRank: 5 },
  ];

  const mobileSkills = [
    { skillName: 'React Native', demandRank: 1 },
    { skillName: 'Swift', demandRank: 2 },
    { skillName: 'Kotlin', demandRank: 3 },
    { skillName: 'Flutter', demandRank: 4 },
    { skillName: 'Expo', demandRank: 5 },
  ];

  const devopsSkills = [
    { skillName: 'Kubernetes', demandRank: 1 },
    { skillName: 'Terraform', demandRank: 2 },
    { skillName: 'Docker', demandRank: 3 },
    { skillName: 'CI/CD', demandRank: 4 },
    { skillName: 'AWS', demandRank: 5 },
  ];

  const trackSkills: Array<{ track: Track; skills: { skillName: string; demandRank: number }[] }> = [
    { track: Track.FRONTEND, skills: frontendSkills },
    { track: Track.BACKEND, skills: backendSkills },
    { track: Track.FULLSTACK, skills: fullstackSkills },
    { track: Track.MOBILE, skills: mobileSkills },
    { track: Track.DEVOPS, skills: devopsSkills },
  ];

  for (const { track, skills } of trackSkills) {
    for (const skill of skills) {
      await prisma.marketSkillData.upsert({
        where: {
          track_skillName_source: {
            track,
            skillName: skill.skillName,
            source: 'seed',
          },
        },
        update: { demandRank: skill.demandRank },
        create: {
          track,
          skillName: skill.skillName,
          demandRank: skill.demandRank,
          source: 'seed',
        },
      });
    }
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
