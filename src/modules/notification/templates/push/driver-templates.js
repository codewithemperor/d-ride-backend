/**
 * Push notification templates for drivers
 */

/**
 * New order template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const newOrderTemplate = (orderData) => {
  const { orderId, pickupAddress, fare, distance, goodsImageUrl } = orderData;
  
  return {
    type: 'ORDER_NEW',
    title: 'New Delivery Request',
    body: `Pickup: ${pickupAddress.substring(0, 50)}${pickupAddress.length > 50 ? '...' : ''} • Fare: ₦${fare}`,
    imageUrl: goodsImageUrl || null,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      orderId,
      fare: fare.toString(),
      distance: distance?.toString() || '0',
      pickupAddress,
    },
  };
};

/**
 * Order cancelled template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const orderCancelledTemplate = (orderData) => {
  const { orderId, reason } = orderData;
  
  return {
    type: 'ORDER_CANCELLED',
    title: 'Order Cancelled',
    body: `Customer cancelled order #${orderId}${reason ? `: ${reason}` : ''}`,
    clickAction: 'OPEN_DASHBOARD',
    data: {
      orderId,
      reason: reason || 'No reason provided',
    },
  };
};

/**
 * Payment received template
 * @param {Object} paymentData - Payment information
 * @returns {Object} Notification object
 */
export const paymentReceivedTemplate = (paymentData) => {
  const { amount, orderId } = paymentData;
  
  return {
    type: 'PAYMENT_RECEIVED',
    title: 'Payment Confirmed',
    body: `₦${amount} credited to your account`,
    clickAction: 'OPEN_EARNINGS',
    data: {
      amount: amount.toString(),
      orderId,
    },
  };
};

/**
 * KYC approved template
 * @returns {Object} Notification object
 */
export const kycApprovedTemplate = () => {
  return {
    type: 'KYC_APPROVED',
    title: 'Account Verified',
    body: 'Congratulations! You can now start accepting orders',
    clickAction: 'OPEN_DASHBOARD',
    data: {
      verified: 'true',
    },
  };
};

/**
 * KYC rejected template
 * @param {string} reason - Rejection reason
 * @returns {Object} Notification object
 */
export const kycRejectedTemplate = (reason) => {
  return {
    type: 'KYC_REJECTED',
    title: 'Document Verification Failed',
    body: `Your KYC was rejected: ${reason}`,
    clickAction: 'OPEN_KYC_UPLOAD',
    data: {
      reason,
      verified: 'false',
    },
  };
};

/**
 * Dispute created template
 * @param {Object} disputeData - Dispute information
 * @returns {Object} Notification object
 */
export const disputeCreatedTemplate = (disputeData) => {
  const { disputeId, orderId, title } = disputeData;
  
  return {
    type: 'DISPUTE_CREATED',
    title: 'Dispute Raised',
    body: `A dispute has been raised for order #${orderId}: ${title}`,
    clickAction: 'OPEN_DISPUTE',
    data: {
      disputeId,
      orderId,
      title,
    },
  };
};

/**
 * Dispute resolved template
 * @param {Object} disputeData - Dispute resolution information
 * @returns {Object} Notification object
 */
export const disputeResolvedTemplate = (disputeData) => {
  const { disputeId, resolution } = disputeData;
  
  return {
    type: 'DISPUTE_RESOLVED',
    title: 'Dispute Resolved',
    body: `Dispute #${disputeId} has been resolved`,
    clickAction: 'OPEN_DISPUTE',
    data: {
      disputeId,
      resolution,
    },
  };
};

/**
 * Earnings milestone template
 * @param {number} milestone - Milestone amount
 * @returns {Object} Notification object
 */
export const earningsMilestoneTemplate = (milestone) => {
  return {
    type: 'EARNINGS_MILESTONE',
    title: 'Milestone Achieved!',
    body: `You've earned ₦${milestone} today!`,
    clickAction: 'OPEN_EARNINGS',
    data: {
      milestone: milestone.toString(),
    },
  };
};

/**
 * Rating received template
 * @param {Object} ratingData - Rating information
 * @returns {Object} Notification object
 */
export const ratingReceivedTemplate = (ratingData) => {
  const { rating, orderId, customerName } = ratingData;
  
  return {
    type: 'RATING_RECEIVED',
    title: 'New Rating',
    body: `You received ${rating} stars${customerName ? ` from ${customerName}` : ''} for order #${orderId}`,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      rating: rating.toString(),
      orderId,
      customerName: customerName || '',
    },
  };
};

/**
 * Driver online status template
 * @returns {Object} Notification object
 */
export const driverOnlineTemplate = () => {
  return {
    type: 'DRIVER_ONLINE',
    title: 'You\'re Online',
    body: 'You are now visible to customers and can receive orders',
    clickAction: 'OPEN_DASHBOARD',
    data: {
      status: 'online',
    },
  };
};

/**
 * Driver offline status template
 * @returns {Object} Notification object
 */
export const driverOfflineTemplate = () => {
  return {
    type: 'DRIVER_OFFLINE',
    title: 'You\'re Offline',
    body: 'You are now offline and won\'t receive orders',
    clickAction: 'OPEN_DASHBOARD',
    data: {
      status: 'offline',
    },
  };
};

/**
 * Order accepted by another driver template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const orderAcceptedByOtherTemplate = (orderData) => {
  const { orderId } = orderData;
  
  return {
    type: 'ORDER_ACCEPTED_BY_OTHER',
    title: 'Order Taken',
    body: `Order #${orderId} has been accepted by another driver`,
    clickAction: 'OPEN_DASHBOARD',
    data: {
      orderId,
    },
  };
};

/**
 * Weekly earnings summary template
 * @param {Object} earningsData - Weekly earnings information
 * @returns {Object} Notification object
 */
export const weeklyEarningsTemplate = (earningsData) => {
  const { totalEarnings, totalDeliveries, averageRating } = earningsData;
  
  return {
    type: 'WEEKLY_EARNINGS',
    title: 'Weekly Summary',
    body: `This week: ₦${totalEarnings} from ${totalDeliveries} deliveries • ${averageRating}⭐ avg rating`,
    clickAction: 'OPEN_EARNINGS',
    data: {
      totalEarnings: totalEarnings.toString(),
      totalDeliveries: totalDeliveries.toString(),
      averageRating: averageRating.toString(),
    },
  };
};

/**
 * Low balance alert template
 * @param {number} balance - Current balance
 * @returns {Object} Notification object
 */
export const lowBalanceTemplate = (balance) => {
  return {
    type: 'LOW_BALANCE',
    title: 'Low Balance Alert',
    body: `Your account balance is low: ₦${balance}`,
    clickAction: 'OPEN_WALLET',
    data: {
      balance: balance.toString(),
    },
  };
};