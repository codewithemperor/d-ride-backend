/**
 * Push notification templates for customers
 */

/**
 * Driver assigned template
 * @param {Object} driverData - Driver information
 * @returns {Object} Notification object
 */
export const driverAssignedTemplate = (driverData) => {
  const { driverName, driverPhone, vehicleInfo, orderId, profilePictureUrl } = driverData;
  
  return {
    type: 'DRIVER_ASSIGNED',
    title: 'Driver Assigned',
    body: `${driverName} will pick up your package`,
    imageUrl: profilePictureUrl || null,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverId: driverData.driverId || '',
      driverName,
      driverPhone,
      vehicleInfo: vehicleInfo || '',
    },
  };
};

/**
 * Driver en route template
 * @param {Object} driverData - Driver information
 * @returns {Object} Notification object
 */
export const driverEnRouteTemplate = (driverData) => {
  const { driverName, eta, orderId } = driverData;
  
  return {
    type: 'DRIVER_EN_ROUTE',
    title: 'Driver On The Way',
    body: `${driverName} is ${eta} minutes away`,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverName,
      eta: eta.toString(),
    },
  };
};

/**
 * Driver arrived at pickup template
 * @param {Object} driverData - Driver information
 * @returns {Object} Notification object
 */
export const driverArrivedPickupTemplate = (driverData) => {
  const { driverName, orderId } = driverData;
  
  return {
    type: 'DRIVER_ARRIVED_PICKUP',
    title: 'Driver Arrived',
    body: `${driverName} has arrived at pickup location`,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverName,
    },
  };
};

/**
 * Package picked up template
 * @param {Object} driverData - Driver information
 * @returns {Object} Notification object
 */
export const packagePickedUpTemplate = (driverData) => {
  const { driverName, eta, orderId } = driverData;
  
  return {
    type: 'PACKAGE_PICKED_UP',
    title: 'Package Picked Up',
    body: `Your package is on the way to destination${eta ? ` (${eta} min)` : ''}`,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverName,
      eta: eta?.toString() || '',
    },
  };
};

/**
 * Driver arrived at dropoff template
 * @param {Object} driverData - Driver information
 * @returns {Object} Notification object
 */
export const driverArrivedDropoffTemplate = (driverData) => {
  const { driverName, orderId } = driverData;
  
  return {
    type: 'DRIVER_ARRIVED_DROPOFF',
    title: 'Driver Arrived',
    body: `${driverName} has arrived at destination`,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverName,
    },
  };
};

/**
 * Delivery completed template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const deliveryCompletedTemplate = (orderData) => {
  const { orderId, fare, driverName } = orderData;
  
  return {
    type: 'ORDER_DELIVERED',
    title: 'Package Delivered',
    body: `Your package has been delivered successfully${driverName ? ` by ${driverName}` : ''}`,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      orderId,
      fare: fare.toString(),
      driverName: driverName || '',
    },
  };
};

/**
 * Payment reminder template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const paymentReminderTemplate = (orderData) => {
  const { orderId, fare } = orderData;
  
  return {
    type: 'PAYMENT_REMINDER',
    title: 'Payment Pending',
    body: `Please confirm payment of ₦${fare} for order #${orderId}`,
    clickAction: 'OPEN_PAYMENT',
    data: {
      orderId,
      fare: fare.toString(),
    },
  };
};

/**
 * Order cancelled template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const orderCancelledTemplate = (orderData) => {
  const { orderId, reason, refundAmount } = orderData;
  
  let body = `Your order #${orderId} has been cancelled`;
  if (reason) {
    body += `: ${reason}`;
  }
  if (refundAmount) {
    body += ` • Refund: ₦${refundAmount}`;
  }
  
  return {
    type: 'ORDER_CANCELLED',
    title: 'Order Cancelled',
    body,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      orderId,
      reason: reason || '',
      refundAmount: refundAmount?.toString() || '',
    },
  };
};

/**
 * Order accepted template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const orderAcceptedTemplate = (orderData) => {
  const { orderId, driverName } = orderData;
  
  return {
    type: 'ORDER_ACCEPTED',
    title: 'Driver Found',
    body: `${driverName} has accepted your order #${orderId}`,
    clickAction: 'OPEN_TRACKING',
    data: {
      orderId,
      driverName,
    },
  };
};

/**
 * No drivers available template
 * @param {Object} orderData - Order information
 * @returns {Object} Notification object
 */
export const noDriversAvailableTemplate = (orderData) => {
  const { orderId } = orderData;
  
  return {
    type: 'NO_DRIVERS_AVAILABLE',
    title: 'No Drivers Available',
    body: `No drivers are currently available for order #${orderId}. Please try again later.`,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      orderId,
    },
  };
};

/**
 * Promotional offer template
 * @param {Object} offerData - Offer information
 * @returns {Object} Notification object
 */
export const promotionalOfferTemplate = (offerData) => {
  const { title, description, discountCode, validUntil } = offerData;
  
  return {
    type: 'PROMOTIONAL_OFFER',
    title: 'Special Offer!',
    body: `${title}: ${description}`,
    clickAction: 'OPEN_OFFERS',
    data: {
      title,
      description,
      discountCode: discountCode || '',
      validUntil: validUntil || '',
    },
  };
};

/**
 * Welcome offer template
 * @param {Object} offerData - Welcome offer information
 * @returns {Object} Notification object
 */
export const welcomeOfferTemplate = (offerData) => {
  const { discount, discountCode } = offerData;
  
  return {
    type: 'WELCOME_OFFER',
    title: 'Welcome to D-Ride!',
    body: `Here's ${discount}% off your first delivery! Use code: ${discountCode}`,
    clickAction: 'OPEN_OFFERS',
    data: {
      discount: discount.toString(),
      discountCode,
    },
  };
};

/**
 * Refund processed template
 * @param {Object} refundData - Refund information
 * @returns {Object} Notification object
 */
export const refundProcessedTemplate = (refundData) => {
  const { orderId, amount, reason } = refundData;
  
  return {
    type: 'REFUND_PROCESSED',
    title: 'Refund Processed',
    body: `Refund of ₦${amount} processed for order #${orderId}${reason ? `: ${reason}` : ''}`,
    clickAction: 'OPEN_ORDER_DETAILS',
    data: {
      orderId,
      amount: amount.toString(),
      reason: reason || '',
    },
  };
};

/**
 * Account verification required template
 * @returns {Object} Notification object
 */
export const verificationRequiredTemplate = () => {
  return {
    type: 'VERIFICATION_REQUIRED',
    title: 'Verify Your Account',
    body: 'Please verify your email address to continue using our services',
    clickAction: 'OPEN_VERIFICATION',
    data: {
      required: 'email_verification',
    },
  };
};

/**
 * New feature announcement template
 * @param {Object} featureData - Feature information
 * @returns {Object} Notification object
 */
export const newFeatureTemplate = (featureData) => {
  const { featureName, description } = featureData;
  
  return {
    type: 'NEW_FEATURE',
    title: 'New Feature Available',
    body: `${featureName}: ${description}`,
    clickAction: 'OPEN_FEATURE',
    data: {
      featureName,
      description,
    },
  };
};