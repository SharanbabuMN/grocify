import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 1. Seed Roles
  console.log('Seeding Roles...');
  const roles = [
    { name: 'SUPER_ADMIN', description: 'System Super Administrator' },
    { name: 'OWNER', description: 'Store Owner with full access' },
    { name: 'STAFF', description: 'Store Staff Member' },
  ];

  await prisma.role.createMany({
    data: roles,
    skipDuplicates: true,
  });

  // 2. Seed Permissions
  console.log('Seeding Permissions...');
  const permissions = [
    'CUSTOMER_CREATE', 'CUSTOMER_UPDATE', 'CUSTOMER_DELETE', 'CUSTOMER_VIEW',
    'TRUSTLEVEL_CREATE', 'TRUSTLEVEL_UPDATE', 'TRUSTLEVEL_VIEW',
    'PAYMENT_CREATE', 'PAYMENT_VIEW', 'PAYMENT_REFUND',
    'ACCOUNT_VIEW', 'LEDGER_VIEW',
    'CREDIT_SALE_CREATE', 'CREDIT_SALE_VIEW', 'CREDIT_SALE_REVERSE',
    'MANAGE_SETTINGS', 'SEND_REMINDER', 'USER_MANAGE', 'CREDIT_OVERRIDE',
    'REPORT_VIEW'
  ];

  await prisma.permission.createMany({
    data: permissions.map((name) => ({ name, description: `${name} permission` })),
    skipDuplicates: true,
  });

  // 3. Seed Trust Levels
  console.log('Seeding Trust Levels...');
  const trustLevels = [
    { name: 'Bronze', creditLimit: 5000, bufferAmount: 500, paymentDeadlineDays: 15 },
    { name: 'Silver', creditLimit: 10000, bufferAmount: 1000, paymentDeadlineDays: 30 },
    { name: 'Gold', creditLimit: 25000, bufferAmount: 2500, paymentDeadlineDays: 45 },
  ];

  for (const tl of trustLevels) {
    await prisma.trustLevel.upsert({
      where: { name: tl.name },
      update: {
        creditLimit: tl.creditLimit,
        bufferAmount: tl.bufferAmount,
        paymentDeadlineDays: tl.paymentDeadlineDays,
      },
      create: tl,
    });
  }

  // 4. Seed Default Admin & Owner Permissions Map
  console.log('Mapping Permissions...');
  const allPerms = await prisma.permission.findMany();

  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  const ownerRole = await prisma.role.findUnique({ where: { name: 'OWNER' } });
  const staffRole = await prisma.role.findUnique({ where: { name: 'STAFF' } });

  // Map permissions to SUPER_ADMIN & OWNER (gets everything)
  if (superAdminRole) {
    await prisma.rolePermission.createMany({
      data: allPerms.map((p) => ({
        roleId: superAdminRole.id,
        permissionId: p.id,
      })),
      skipDuplicates: true,
    });
  }

  if (ownerRole) {
    await prisma.rolePermission.createMany({
      data: allPerms.map((p) => ({
        roleId: ownerRole.id,
        permissionId: p.id,
      })),
      skipDuplicates: true,
    });
  }

  // Map permissions to STAFF (restricted subset)
  if (staffRole) {
    const staffPermNames = [
      'CUSTOMER_VIEW', 'CUSTOMER_CREATE', 'CUSTOMER_UPDATE',
      'TRUSTLEVEL_VIEW',
      'PAYMENT_VIEW', 'PAYMENT_CREATE',
      'LEDGER_VIEW', 'ACCOUNT_VIEW',
      'CREDIT_SALE_VIEW', 'CREDIT_SALE_CREATE',
      'SEND_REMINDER'
    ];
    const staffPerms = allPerms.filter(p => staffPermNames.includes(p.name));
    await prisma.rolePermission.createMany({
      data: staffPerms.map((p) => ({
        roleId: staffRole.id,
        permissionId: p.id,
      })),
      skipDuplicates: true,
    });
  }

  // 5. Seed Default Admin User
  console.log('Seeding Default Admin...');
  if (superAdminRole) {
    const adminEmail = 'admin@debtmanager.com';
    const passwordHash = await bcrypt.hash('Admin@123', 12);

    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        name: 'Super Admin',
        email: adminEmail,
        passwordHash,
        status: 'ACTIVE',
        roleId: superAdminRole.id,
      },
    });
  }

  // 6. Seed Default Store
  console.log('Seeding Default Store...');
  const storeId = '00000000-0000-0000-0000-000000000001';
  let defaultStore = await prisma.store.findFirst();
  
  if (!defaultStore) {
    defaultStore = await prisma.store.create({
      data: {
        id: storeId,
        name: 'Main Branch Store',
        isActive: true,
      }
    });
  }

  // 7. Seed Collection Policies
  console.log('Seeding Collection Policies...');
  const collectionPolicies = [
    { name: 'Pre-Due Reminder', daysBeforeDue: 3, daysAfterDue: null, maximumRetries: 1, channel: 'SMS' },
    { name: 'On-Due Reminder', daysBeforeDue: 0, daysAfterDue: null, maximumRetries: 1, channel: 'WHATSAPP' },
    { name: 'Overdue Warning', daysBeforeDue: null, daysAfterDue: 3, maximumRetries: 3, channel: 'EMAIL' },
  ];

  for (const policy of collectionPolicies) {
    const existingPolicy = await prisma.collectionPolicy.findFirst({
      where: {
        storeId: defaultStore.id,
        name: policy.name,
      }
    });

    if (existingPolicy) {
      await prisma.collectionPolicy.update({
        where: { id: existingPolicy.id },
        data: policy,
      });
    } else {
      await prisma.collectionPolicy.create({
        data: {
          ...policy,
          storeId: defaultStore.id,
        }
      });
    }
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
