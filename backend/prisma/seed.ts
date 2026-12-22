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

// ── DailyContent seeding   (5-10 items per track) ─────────
  const dailyContent: Array<{
    track: Track;
    title: string;
    bodyRef: string;
    type: 'ARTICLE' | 'VIDEO' | 'QUIZ' | 'EXERCISE';
  }> = [
    // FRONTEND
    { track: Track.FRONTEND, title: 'React Server Components explained', bodyRef: 'https://react.dev/reference/rsc/server-components', type: 'ARTICLE' },
    { track: Track.FRONTEND, title: 'TypeScript generics deep dive', bodyRef: 'https://www.typescriptlang.org/docs/handbook/2/generics.html', type: 'ARTICLE' },
    { track: Track.FRONTEND, title: 'Next.js App Router in 20 minutes', bodyRef: 'https://www.youtube.com/watch?v=nextjs-app-router', type: 'VIDEO' },
    { track: Track.FRONTEND, title: 'CSS Grid vs Flexbox quiz', bodyRef: 'https://devtrack.local/quiz/css-grid-flexbox', type: 'QUIZ' },
    { track: Track.FRONTEND, title: 'Build a responsive navbar with Tailwind', bodyRef: 'https://devtrack.local/exercise/tailwind-navbar', type: 'EXERCISE' },
    { track: Track.FRONTEND, title: 'State management: Zustand vs Redux', bodyRef: 'https://devtrack.local/article/state-management', type: 'ARTICLE' },
    // BACKEND
    { track: Track.BACKEND, title: 'REST API design best practices', bodyRef: 'https://devtrack.local/article/rest-best-practices', type: 'ARTICLE' },
    { track: Track.BACKEND, title: 'PostgreSQL indexing strategies', bodyRef: 'https://devtrack.local/article/pg-indexing', type: 'ARTICLE' },
    { track: Track.BACKEND, title: 'Docker for Node.js developers', bodyRef: 'https://www.youtube.com/watch?v=docker-node', type: 'VIDEO' },
    { track: Track.BACKEND, title: 'SQL joins quiz', bodyRef: 'https://devtrack.local/quiz/sql-joins', type: 'QUIZ' },
    { track: Track.BACKEND, title: 'Build a JWT auth middleware', bodyRef: 'https://devtrack.local/exercise/jwt-middleware', type: 'EXERCISE' },
    { track: Track.BACKEND, title: 'Redis caching patterns', bodyRef: 'https://devtrack.local/article/redis-caching', type: 'ARTICLE' },
    // DEVOPS
    { track: Track.DEVOPS, title: 'CI/CD pipelines with GitHub Actions', bodyRef: 'https://devtrack.local/article/github-actions', type: 'ARTICLE' },
    { track: Track.DEVOPS, title: 'Kubernetes fundamentals', bodyRef: 'https://www.youtube.com/watch?v=k8s-fundamentals', type: 'VIDEO' },
    { track: Track.DEVOPS, title: 'Terraform basics quiz', bodyRef: 'https://devtrack.local/quiz/terraform-basics', type: 'QUIZ' },
    { track: Track.DEVOPS, title: 'Write a multi-stage Dockerfile', bodyRef: 'https://devtrack.local/exercise/multistage-dockerfile', type: 'EXERCISE' },
    { track: Track.DEVOPS, title: 'Observability: metrics, traces, logs', bodyRef: 'https://devtrack.local/article/observability', type: 'ARTICLE' },
    // FULLSTACK
    { track: Track.FULLSTACK, title: 'End-to-end type safety with tRPC', bodyRef: 'https://devtrack.local/article/trpc-type-safety', type: 'ARTICLE' },
    { track: Track.FULLSTACK, title: 'Fullstack Next.js + Prisma walkthrough', bodyRef: 'https://www.youtube.com/watch?v=nextjs-prisma', type: 'VIDEO' },
    { track: Track.FULLSTACK, title: 'HTTP & web security quiz', bodyRef: 'https://devtrack.local/quiz/web-security', type: 'QUIZ' },
    { track: Track.FULLSTACK, title: 'Build a fullstack todo app', bodyRef: 'https://devtrack.local/exercise/fullstack-todo', type: 'EXERCISE' },
    { track: Track.FULLSTACK, title: 'Monorepo tooling compared', bodyRef: 'https://devtrack.local/article/monorepo-tooling', type: 'ARTICLE' },
  ];

  for (const content of dailyContent) {
    const existing = await prisma.dailyContent.findFirst({
      where: { track: content.track, title: content.title },
    });
    if (existing) {
      await prisma.dailyContent.update({
        where: { id: existing.id },
        data: { bodyRef: content.bodyRef, type: content.type },
      });
    } else {
      await prisma.dailyContent.create({
        data: {
          track: content.track,
          title: content.title,
          bodyRef: content.bodyRef,
          type: content.type,
          publishedDate: new Date(),
        },
      });
    }
  }

  // ── Test user with DeveloperProfile ─────────
  const bcrypt = (await import('bcryptjs')).default;
  const passwordHash = await bcrypt.hash('password123', 10);

  const testUser = await prisma.user.upsert({
    where: { email: 'test@devtrack.local' },
    update: {},
    create: {
      email: 'test@devtrack.local',
      passwordHash,
      name: 'Test User',
      profile: {
        create: {
          assessedLevel: 'JUNIOR',
          track: Track.FULLSTACK,
          isProfilePublic: true,
        },
      },
    },
  });

  console.log('Seeded test user:', testUser.email);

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
