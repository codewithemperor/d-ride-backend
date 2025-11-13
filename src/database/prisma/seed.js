import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { logger } from '../../shared/utils/logger.js';
import { ROLES, DRIVER_STATUS, KYC_STATUS, ORDER_STATUS, DISPUTE_STATUS } from '../../config/constants.js';

const prisma = new PrismaClient();

/**
 * Seed the database with initial data
 */
async function seed() {
  try {
    logger.info('🌱 Starting database seeding...');

    // Clean existing data (for development)
    if (process.env.NODE_ENV === 'development') {
      await cleanDatabase();
    }

    // Create admin user
    await createAdminUser();

    // Create test data (only in development)
    if (process.env.NODE_ENV === 'development') {
      await createTestData();
    }

    logger.info('✅ Database seeding completed successfully');
  } catch (error) {
    logger.error('❌ Database seeding failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Clean existing data
 */
async function cleanDatabase() {
  logger.info('🧹 Cleaning existing data...');
  
  const tableNames = [
    'orderStatusHistory',
    'notificationLog',
    'deviceToken',
    'dispute',
    'delivery',
    'driverLocation',
    'savedAddress',
    'driver',
    'user',
  ];

  for (const tableName of tableNames) {
    try {
      await prisma.$executeRawUnsafe(`DELETE FROM "${tableName}";`);
      logger.info(`✅ Cleared ${tableName}`);
    } catch (error) {
      logger.error(`❌ Failed to clear ${tableName}:`, error);
    }
  }
}

/**
 * Create admin user
 */
async function createAdminUser() {
  logger.info('👤 Creating admin user...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@dride.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  // Check if admin user already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    logger.info('👤 Admin user already exists');
    return;
  }

  // Hash admin password
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  // Create admin user
  const adminUser = await prisma.user.create({
    data: {
      email: adminEmail,
      password: hashedPassword,
      role: ROLES.ADMIN,
      fullName: 'System Administrator',
      locationState: 'Lagos',
      isActive: true,
      isDeleted: false,
    },
  });

  logger.info(`✅ Admin user created: ${adminUser.email}`);
}

/**
 * Create test data
 */
async function createTestData() {
  logger.info('🧪 Creating test data...');

  // Create test users
  await createTestUsers();

  // Create test drivers
  await createTestDrivers();

  // Create test deliveries
  await createTestDeliveries();

  logger.info('✅ Test data created successfully');
}

/**
 * Create test users
 */
async function createTestUsers() {
  logger.info('👥 Creating test users...');

  const testUsers = [
    {
      email: 'customer1@test.com',
      password: 'Password123',
      fullName: 'John Doe',
      phone: '+2348012345678',
      role: ROLES.USER,
      locationState: 'Lagos',
    },
    {
      email: 'customer2@test.com',
      password: 'Password123',
      fullName: 'Jane Smith',
      phone: '+2348012345679',
      role: ROLES.USER,
      locationState: 'Abuja',
    },
  ];

  for (const userData of testUsers) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    try {
      const user = await prisma.user.create({
        data: {
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          fullName: userData.fullName,
          phone: userData.phone,
          locationState: userData.locationState,
          isActive: true,
          isDeleted: false,
        },
      });

      logger.info(`✅ Test user created: ${user.email}`);
    } catch (error) {
      logger.error(`❌ Failed to create test user ${userData.email}:`, error);
    }
  }
}

/**
 * Create test drivers
 */
async function createTestDrivers() {
  logger.info('🚗 Creating test drivers...');

  const testDrivers = [
    {
      email: 'driver1@test.com',
      password: 'Password123',
      fullName: 'Mike Johnson',
      phone: '+2348012345680',
      vehicleType: 'Bike',
      vehicleModel: 'Honda CBR',
      plateNumber: 'ABC-123',
    },
    {
      email: 'driver2@test.com',
      password: 'Password123',
      fullName: 'Sarah Wilson',
      phone: '+2348012345681',
      vehicleType: 'Car',
      vehicleModel: 'Toyota Camry',
      plateNumber: 'XYZ-456',
    },
  ];

  for (const driverData of testDrivers) {
    try {
      const hashedPassword = await bcrypt.hash(driverData.password, 10);

      // Create user record
      const user = await prisma.user.create({
        data: {
          email: driverData.email,
          password: hashedPassword,
          role: ROLES.DRIVER,
          fullName: driverData.fullName,
          phone: driverData.phone,
          locationState: 'Lagos',
          isActive: true,
          isDeleted: false,
        },
      });

      // Create driver record
      const driver = await prisma.driver.create({
        data: {
          userId: user.id,
          nationalIdUrl: 'https://example.com/id1.jpg',
          licenseUrl: 'https://example.com/license1.jpg',
          vehicleRegistrationUrl: 'https://example.com/reg1.jpg',
          nationalIdStatus: KYC_STATUS.APPROVED,
          licenseStatus: KYC_STATUS.APPROVED,
          vehicleRegStatus: KYC_STATUS.APPROVED,
          overallKycStatus: KYC_STATUS.APPROVED,
          vehicleType: driverData.vehicleType,
          vehicleModel: driverData.vehicleModel,
          plateNumber: driverData.plateNumber,
          status: DRIVER_STATUS.OFFLINE,
          isAvailable: true,
          todayEarnings: 0,
          totalEarnings: 0,
          completedDeliveries: 0,
          averageRating: 4.5,
          totalRatings: 10,
        },
      });

      logger.info(`✅ Test driver created: ${user.email}`);
    } catch (error) {
      logger.error(`❌ Failed to create test driver ${driverData.email}:`, error);
    }
  }
}

/**
 * Create test deliveries
 */
async function createTestDeliveries() {
  logger.info('📦 Creating test deliveries...');

  // Get test users and drivers
  const customer = await prisma.user.findFirst({
    where: { role: ROLES.USER },
  });

  const driver = await prisma.driver.findFirst({
    include: { user: true },
  });

  if (!customer || !driver) {
    logger.warn('⚠️ No test users or drivers found for creating test deliveries');
    return;
  }

  const testDeliveries = [
    {
      customerUserId: customer.id,
      receiverPhone: '+2348012345699',
      pickupAddress: '123 Test Street, Lagos',
      pickupCoordinates: { lat: 6.5244, lng: 3.3792 },
      dropoffAddress: '456 Test Avenue, Lagos',
      dropoffCoordinates: { lat: 6.5344, lng: 3.3892 },
      packageDescription: 'Test package delivery',
      estimatedFare: 500.00,
      paymentMethod: 'CASH',
      status: ORDER_STATUS.COMPLETED,
      paymentStatus: 'PAID',
      requestedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      acceptedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
      pickedUpAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      deliveredAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      completedAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      driverId: driver.id,
    },
    {
      customerUserId: customer.id,
      receiverPhone: '+2348012345700',
      pickupAddress: '789 Test Road, Lagos',
      pickupCoordinates: { lat: 6.5344, lng: 3.3892 },
      dropoffAddress: '321 Test Boulevard, Lagos',
      dropoffCoordinates: { lat: 6.5444, lng: 3.3992 },
      packageDescription: 'Another test package',
      estimatedFare: 750.00,
      paymentMethod: 'CARD',
      status: ORDER_STATUS.DELIVERED,
      paymentStatus: 'PENDING',
      requestedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      acceptedAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
      pickedUpAt: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
      deliveredAt: null,
      completedAt: null,
      driverId: driver.id,
    },
  ];

  for (const deliveryData of testDeliveries) {
    try {
      const delivery = await prisma.delivery.create({
        data: deliveryData,
      });

      // Create status history
      await prisma.orderStatusHistory.create({
        data: {
          deliveryId: delivery.id,
          fromStatus: ORDER_STATUS.PENDING,
          toStatus: deliveryData.status,
          changedBy: customer.id,
          notes: 'Test delivery status',
        },
      });

      logger.info(`✅ Test delivery created: ${delivery.id}`);
    } catch (error) {
      logger.error(`❌ Failed to create test delivery:`, error);
    }
  }
}

/**
 * Create saved addresses for test users
 */
async function createTestSavedAddresses() {
  logger.info('📍 Creating test saved addresses...');

  const customer = await prisma.user.findFirst({
    where: { role: ROLES.USER },
  });

  if (!customer) {
    logger.warn('⚠️ No test customer found for creating saved addresses');
    return;
  }

  const savedAddresses = [
    {
      userId: customer.id,
      addressType: 'HOME',
      fullAddress: '123 Test Street, Lagos, Nigeria',
      coordinates: { lat: 6.5244, lng: 3.3792 },
      isDefault: true,
    },
    {
      userId: customer.id,
      addressType: 'OFFICE',
      fullAddress: '456 Test Avenue, Lagos, Nigeria',
      coordinates: { lat: 6.5344, lng: 3.3892 },
      isDefault: false,
    },
  ];

  for (const addressData of savedAddresses) {
    try {
      await prisma.savedAddress.create({
        data: addressData,
      });
      logger.info(`✅ Test saved address created for user: ${customer.id}`);
    } catch (error) {
      logger.error(`❌ Failed to create test saved address:`, error);
    }
  }
}

/**
 * Create test disputes
 */
async function createTestDisputes() {
  logger.info('⚖️ Creating test disputes...');

  const delivery = await prisma.delivery.findFirst({
    where: { status: ORDER_STATUS.COMPLETED },
  });

  if (!delivery) {
    logger.warn('⚠️ No completed delivery found for creating test dispute');
    return;
  }

  const testDisputes = [
    {
      deliveryId: delivery.id,
      raisedByUserId: delivery.customerUserId,
      title: 'Test Dispute',
      description: 'This is a test dispute for development purposes',
      status: DISPUTE_STATUS.OPEN,
    },
  ];

  for (const disputeData of testDisputes) {
    try {
      await prisma.dispute.create({
        data: disputeData,
      });
      logger.info(`✅ Test dispute created: ${disputeData.title}`);
    } catch (error) {
      logger.error(`❌ Failed to create test dispute:`, error);
    }
  }
}

/**
 * Main seed function
 */
async function main() {
  try {
    await seed();
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  main();
}

export { seed };