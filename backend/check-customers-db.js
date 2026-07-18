import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('--- Stores ---');
  const stores = await prisma.store.findMany();
  console.log(JSON.stringify(stores, null, 2));

  console.log('\n--- Trust Levels ---');
  const trustLevels = await prisma.trustLevel.findMany();
  console.log(JSON.stringify(trustLevels, null, 2));

  console.log('\n--- Customers ---');
  const customers = await prisma.customer.findMany({
    include: {
      trustLevel: true,
      account: true
    }
  });
  console.log(JSON.stringify(customers, null, 2));

  console.log('\n--- Accounts ---');
  const accounts = await prisma.account.findMany();
  console.log(JSON.stringify(accounts, null, 2));
}

main()
  .catch(err => console.error(err))
  .finally(() => prisma.$disconnect());
