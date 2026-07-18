import { EventEmitter } from 'events';

class GlobalEventBus extends EventEmitter {}

const eventBus = new GlobalEventBus();
// Increase limit in case we register many listeners across a large monolithic app
eventBus.setMaxListeners(20);

export const EVENTS = {
  // Customer Events
  CUSTOMER_CREATED: 'CUSTOMER_CREATED',
  CUSTOMER_UPDATED: 'CUSTOMER_UPDATED',
  CUSTOMER_STATUS_CHANGED: 'CUSTOMER_STATUS_CHANGED',
  CUSTOMER_DELETED: 'CUSTOMER_DELETED',

  // Credit Sale Events
  CREDIT_SALE_APPROVED: 'CREDIT_SALE_APPROVED',
  CREDIT_SALE_REJECTED: 'CREDIT_SALE_REJECTED',
  BUFFER_USED: 'BUFFER_USED', // When a sale dips into the buffer limit

  // Payment Events
  PAYMENT_COMPLETED: 'PAYMENT_COMPLETED',
  PAYMENT_REFUNDED: 'PAYMENT_REFUNDED',

  // Collection Events
  COLLECTION_CREATED: 'COLLECTION_CREATED',
  COLLECTION_STATUS_CHANGED: 'COLLECTION_STATUS_CHANGED',
};

/**
 * Call this in app.js or index.js to reset listeners during hot reloads
 * to prevent MaxListenersExceededWarning
 */
export const resetEventBus = () => {
  eventBus.removeAllListeners();
};

export default eventBus;
