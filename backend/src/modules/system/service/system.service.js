import { prisma } from '../../../config/database.js';
import { hashPassword } from '../../../utils/password.js';

export const isInitialized = async () => {
  const ownerUser = await prisma.user.findFirst({
    where: {
      role: {
        name: 'OWNER'
      }
    }
  });

  return !!ownerUser;
};

export const setupApp = async (data, ipAddress, userAgent) => {
  const initialized = await isInitialized();
  if (initialized) {
    throw { status: 403, message: 'Application has already been initialized.' };
  }

  const { storeName, ownerName, phone, email, password } = data;
  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    // 1. Create or ensure OWNER role exists
    let ownerRole = await tx.role.findUnique({ where: { name: 'OWNER' } });
    if (!ownerRole) {
      ownerRole = await tx.role.create({
        data: {
          name: 'OWNER',
          description: 'Store Owner with full access'
        }
      });
    }

    // 2. Create the Store entity
    const store = await tx.store.create({
      data: { name: storeName }
    });

    // 3. Create System Settings (linked to store)
    await tx.systemSettings.createMany({
      data: [
        { storeId: store.id, key: 'CURRENCY', value: 'INR' },
        { storeId: store.id, key: 'TIMEZONE', value: 'Asia/Kolkata' }
      ]
    });

    // 4. Create the OWNER user
    const user = await tx.user.create({
      data: {
        name: ownerName,
        email,
        phone,
        passwordHash,
        roleId: ownerRole.id,
      }
    });

    // 5. Create Default Trust Levels (Idempotent for Global Trust Levels)
    await tx.trustLevel.createMany({
      data: [
        { name: 'Bronze', creditLimit: 5000, bufferAmount: 500, paymentDeadlineDays: 15 },
        { name: 'Silver', creditLimit: 10000, bufferAmount: 1000, paymentDeadlineDays: 30 },
        { name: 'Gold', creditLimit: 25000, bufferAmount: 2500, paymentDeadlineDays: 45 },
      ],
      skipDuplicates: true,
    });

    // 6. Audit Log
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'SYSTEM_INITIALIZED',
        entityName: 'System',
        entityId: store.id,
        ipAddress,
        userAgent
      }
    });
  });
};
