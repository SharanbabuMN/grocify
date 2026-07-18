import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const roles = await prisma.role.findMany({
    include: {
      rolePermissions: {
        include: {
          permission: true
        }
      }
    }
  });

  for (const role of roles) {
    console.log(`Role: ${role.name}`);
    const perms = role.rolePermissions.map(rp => rp.permission.name);
    console.log(`Permissions: ${perms.join(', ')}`);
    console.log('-----------------------------------');
  }
}

main().finally(() => prisma.$disconnect());
