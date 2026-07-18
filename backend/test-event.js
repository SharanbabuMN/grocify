import eventBus, { EVENTS } from './src/common/events/eventBus.js';
import { registerEventListeners } from './src/common/events/eventListeners.js';
import { prisma } from './src/config/database.js';

async function main() {
  // Register listeners
  registerEventListeners();

  // Find a customer to test
  const customer = await prisma.customer.findFirst();
  if (!customer) {
    console.log('No customers in DB to test');
    return;
  }

  // Find a user
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('No users in DB to test');
    return;
  }

  console.log(`Testing event listener for Customer: ${customer.id}, User: ${user.id}`);

  // Emit event
  eventBus.emit(EVENTS.CUSTOMER_CREATED, {
    customer,
    userId: user.id,
    ipAddress: '127.0.0.1',
    userAgent: 'test'
  });

  // Wait for 3 seconds to let async event listener run
  await new Promise(resolve => setTimeout(resolve, 3000));
  console.log('Done test');
}

main()
  .catch(err => console.error(err))
  .finally(() => prisma.$disconnect());
