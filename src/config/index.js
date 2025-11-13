import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'REDIS_HOST',
  'REDIS_PORT',
  'JWT_SECRET',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

// Export configuration
export const config = {
  // Server
  port: parseInt(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',

  // Database
  database: {
    url: process.env.DATABASE_URL,
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || null,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiry: process.env.JWT_EXPIRY || '7d',
  },

  // Cloudinary
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // Firebase
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  // Email (Optional)
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  // SMS (Optional)
  sms: {
    apiKey: process.env.SMS_PROVIDER_API_KEY,
  },

  // Rate Limiting
  rateLimiting: {
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880,
    allowedFileTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'image/jpeg',
      'image/png',
      'application/pdf',
    ],
  },

  // Notifications
  notifications: {
    pushEnabled: process.env.PUSH_NOTIFICATION_ENABLED === 'true',
    emailEnabled: process.env.EMAIL_NOTIFICATION_ENABLED === 'true',
    smsEnabled: process.env.SMS_NOTIFICATION_ENABLED === 'true',
  },

  // Geolocation
  geolocation: {
    defaultSearchRadius: parseInt(process.env.DEFAULT_SEARCH_RADIUS) || 5000,
    maxSearchRadius: parseInt(process.env.MAX_SEARCH_RADIUS) || 20000,
    driverLocationTtl: parseInt(process.env.DRIVER_LOCATION_TTL) || 300,
  },

  // Order Configuration
  order: {
    autoDisputeHours: parseInt(process.env.AUTO_DISPUTE_HOURS) || 24,
    maxPendingOrders: parseInt(process.env.MAX_PENDING_ORDERS) || 5,
    driverTimeoutSeconds: parseInt(process.env.DRIVER_TIMEOUT_SECONDS) || 30,
  },
};

// Export all configurations
export * from './database.js';
export * from './redis.js';
export * from './cloudinary.js';
export * from './firebase.js';
export * from './constants.js';

// Default export
export default config;
