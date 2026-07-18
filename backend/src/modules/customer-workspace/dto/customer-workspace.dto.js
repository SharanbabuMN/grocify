export class CustomerWorkspaceDto {
  static toResponse(customer, summary, credit, analytics, timeline, recentInvoices, recentPayments, recentReminders) {
    return {
      customer: {
        id: customer.id,
        name: customer.name,
        customerCode: customer.customerCode,
        phone: customer.phone,
        email: customer.email,
        addressLine1: customer.addressLine1,
        addressLine2: customer.addressLine2,
        city: customer.city,
        state: customer.state,
        postalCode: customer.postalCode,
        country: customer.country,
        status: customer.status,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
        trustLevelName: customer.trustLevel?.name || 'Unassigned',
        createdByName: customer.createdByName || 'System'
      },
      summary,
      credit,
      analytics,
      timeline,
      recentInvoices,
      recentPayments,
      recentReminders
    };
  }
}
