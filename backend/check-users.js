import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    include: {
      role: true
    }
  });

  for (const user of users) {
    console.log(`User: ${user.name} (${user.email})`);
    console.log(`Role: ${user.role?.name}`);
    console.log(`Status: ${user.status}`);
    console.log('-----------------------------------');
  }
}

main().finally(() => prisma.$disconnect());
