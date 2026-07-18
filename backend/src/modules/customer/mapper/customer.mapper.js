export const toCustomerDTO = (customer) => {
  if (!customer) return null;
  
  return {
    id: customer.id,
    customerCode: customer.customerCode,
    name: customer.name,
    phone: customer.phone,
    alternatePhone: customer.alternatePhone || null,
    email: customer.email || null,
    addressLine1: customer.addressLine1 || null,
    addressLine2: customer.addressLine2 || null,
    city: customer.city || null,
    state: customer.state || null,
    postalCode: customer.postalCode || null,
    country: customer.country || null,
    status: customer.status,
    notes: customer.notes || null,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
    
    // Relationships
    trustLevel: customer.trustLevel ? {
      id: customer.trustLevel.id,
      name: customer.trustLevel.name,
      creditLimit: customer.trustLevel.creditLimit,
    } : null,
    
    creditAccount: customer.account ? {
      id: customer.account.id,
      availableCredit: Number(customer.trustLevel?.creditLimit || 0) + Number(customer.trustLevel?.bufferAmount || 0) - Number(customer.account.balance),
      currentOutstanding: Number(customer.account.balance),
      status: customer.account.status,
    } : null,
  };
};
