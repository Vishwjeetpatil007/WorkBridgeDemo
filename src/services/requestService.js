/**
 * Service Request & Review Service (Phase 1: Frontend Demo Operations)
 *
 * FUTURE SUPABASE INTEGRATION:
 * Persist rows in `service_requests` and `reviews` tables via Supabase client.
 */

export const requestService = {
  createRequestPayload(formData, customer, worker) {
    return {
      id: `req-${Date.now().toString().slice(-4)}`,
      customerId: customer?.id || 'cust-guest',
      customerName: customer?.name || formData.customerName || 'Guest Customer',
      customerPhone: customer?.phone || formData.customerPhone || '+91 98000 00000',
      workerId: worker.id,
      workerName: worker.name,
      workerProfession: worker.profession,
      category: formData.category || worker.profession,
      description: formData.description.trim(),
      preferredDate: formData.preferredDate,
      preferredTime: formData.preferredTime,
      location: formData.location.trim(),
      address: formData.address.trim(),
      notes: formData.notes?.trim() || '',
      estimatedAmountINR: worker.visitChargeINR || 350,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      hasReview: false,
    };
  },

  createReviewPayload({ workerId, customer, requestId, rating, comment }) {
    return {
      id: `rev-${Date.now().toString().slice(-5)}`,
      workerId,
      customerId: customer.id,
      customerName: customer.name,
      requestId: requestId || null,
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
  },
};
