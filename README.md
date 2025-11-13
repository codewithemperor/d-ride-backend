# 🚀 D-Ride Backend

A production-ready backend for **D-Ride**, a delivery platform connecting drivers and customers with real-time location tracking, order management, KYC verification, push notifications, and admin controls.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#installation)
- [Environment Setup](#-environment-setup)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Development Guidelines](#development-guidelines)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## 🚀 Features

### Core Functionality
- **🔐 Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (USER, DRIVER, ADMIN)
  - Password reset with OTP
  - Secure password hashing with bcrypt

- **📱 User Management**
  - Customer registration and profile management
  - Order history and tracking
  - Saved addresses management
  - Driver rating system

- **🚗 Driver Management**
  - Driver registration and profile management
  - KYC document upload and verification
  - Vehicle details management
  - Online/offline status control
  - Earnings and performance metrics

- **📦 Order Management**
  - Real-time order creation and tracking
  - Fare calculation with surge pricing
  - Driver matching algorithm
  - Order status transitions
  - Payment processing
  - Order cancellation and refunds

- **📍 Location Tracking**
  - Real-time GPS location updates
  - Redis-based location caching
  - Geospatial queries with PostGIS
  - Driver proximity search
  - Location history and analytics

- **📄 KYC Verification**
  - Multi-document upload (ID, License, Registration)
  - Admin verification workflow
  - Document status tracking
  - Automated notifications

- **🔔 Notification System**
  - Multi-channel notifications (Push, Email, SMS)
  - Firebase Cloud Messaging (FCM) integration
  - Device token management
  - Notification templates and history
  - Real-time order updates

- **⚖️ Dispute Resolution**
  - Dispute creation and management
  - Admin resolution workflow
  - Status tracking and notifications
  - Evidence attachment support

- **👨 Admin Dashboard**
  - User and driver management
  - Order monitoring and analytics
  - KYC verification queue
  - System statistics and reports
  - Revenue and performance metrics

### Real-time Features
- **Socket.IO Integration**
  - Real-time order status updates
  - Live location tracking
  - Driver-customer communication
  - Admin dashboard updates
  - Push notifications for critical events

---

## 🛠️ Tech Stack

### Core Technologies
- **Node.js**: v20 LTS with ES6 Modules
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL 15+ with PostGIS extension
- **ORM**: Prisma with ES6 module support
- **Cache**: Redis 7+ for real-time data
- **Real-time**: Socket.IO for WebSocket connections

### Development Tools
- **Language**: TypeScript 5
- **Package Manager**: npm
- **Linting**: ESLint with Node.js config
- **Formatting**: Prettier
- **Testing**: Jest for unit and integration tests

### External Services
- **File Storage**: Cloudinary for images and documents
- **Push Notifications**: Firebase Cloud Messaging (FCM)
- **Email Service**: NodeMailer with SMTP
- **SMS Service**: Third-party SMS provider
- **Background Jobs**: Bull with Redis
- **Logging**: Winston with structured logging

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js**: v20.0.0 or higher
- **npm**: v8.0.0 or higher
- **PostgreSQL**: 15+ with PostGIS extension
- **Redis**: 7+ (for local development)
- **Docker**: 20.10+ (optional, for local development)

### Required Accounts
- **Cloudinary Account**: For file storage
- **Firebase Project**: For push notifications
- **Email Service**: SMTP server (e.g., Gmail, SendGrid)

### System Requirements
- **RAM**: Minimum 4GB RAM (8GB recommended)
- **Storage**: Minimum 10GB free space
- **Network**: Stable internet connection

---

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/d-ride-backend.git
cd d-ride-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 4. Database Setup

#### Option A: Docker (Recommended)
```bash
# Start PostgreSQL and Redis containers
docker-compose up -d

# Wait for services to be ready (about 30 seconds)
docker-compose ps
```

#### Option B: Manual Setup
```bash
# Install PostgreSQL 15+ with PostGIS
# Install Redis 7+
# Start both services locally
```

---

## 🔧 Environment Setup

### Required Environment Variables

Create a `.env` file with the following variables:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/dride_db"

# Redis Configuration
REDIS_HOST="localhost"
REDIS_PORT=6379
REDIS_PASSWORD="your-redis-password"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRY="7d"

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"

# Firebase Configuration
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"

# Email Service (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"

# SMS Service (Optional)
SMS_API_KEY="your-sms-api-key"

# App Configuration
NODE_ENV="development"
PORT=3000
BASE_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:3001"

# Admin Credentials (for seeding)
ADMIN_EMAIL="admin@dride.com"
ADMIN_PASSWORD="SecureAdminPassword123"
```

### Environment Variables Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ | - |
| `REDIS_HOST` | Redis server host | ✅ | localhost |
| `REDIS_PORT` | Redis server port | ✅ | 6379 |
| `REDIS_PASSWORD` | Redis password | ✅ | - |
| `JWT_SECRET` | JWT secret key | ✅ | - |
| `JWT_EXPIRY` | Token expiration time | ✅ | 7d |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | ✅ | - |
| `CLOUDINARY_API_KEY` | Cloudinary API key | ✅ | - |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | ✅ | - |
| `FIREBASE_PROJECT_ID` | Firebase project ID | ✅ | - |
| `FIREBASE_CLIENT_EMAIL` | Firebase service email | ✅ | - |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | ✅ | - |
| `NODE_ENV` | Environment | ✅ | development |
| `PORT` | Server port | ✅ | 3000 |
| `BASE_URL` | Backend URL | ✅ | http://localhost:3000 |
| `FRONTEND_URL` | Frontend URL | ✅ | http://localhost:3001 |

---

## 🗄️ Database Setup

### Using Docker (Recommended)

1. **Start Services**:
   ```bash
   docker-compose up -d
   ```

2. **Wait for Readiness**:
   ```bash
   docker-compose ps
   ```

3. **Run Migrations**:
   ```bash
   npm run prisma:migrate
   ```

### Manual Setup

1. **Install PostgreSQL 15+** with PostGIS extension
2. **Create Database**:
   ```sql
   CREATE DATABASE d_ride_db;
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```

3. **Update DATABASE_URL** in `.env`:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/d_ride_db"
   ```

### Run Database Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Run Database Migrations
npm run prisma:migrate

# Seed Database (Development Only)
npm run prisma:seed
```

---

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

### Environment-Specific Scripts

| Script | Description | Environment |
|--------|-------------|------------|
| `npm run dev` | Start development server with hot reload | Development |
| `npm start` | Start production server | Production |
| `npm run build` | Build for production | Production |
| `npm run test` | Run test suite | All |
| `npm run lint` | Run code linting | All |
| `npm run format` | Format code | All |

### Health Check

The application includes health endpoints:

- **`/health`**: Basic health check
- **`/api/health`**: API-specific health check

```bash
curl http://localhost:3000/health
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "phoneNumber": "+2348012345678",
  "role": "USER"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Driver Registration
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "driver@example.com",
  "password": "password123",
  "fullName": "Mike Johnson",
  "phoneNumber": "+2348012345679",
  "role": "DRIVER",
  "locationState": "Lagos"
}
```

### Order Management

#### Create Delivery Order
```http
POST /api/delivery/request
Authorization: Bearer <token>
Content-Type: application/json

{
  "pickupAddress": "123 Test Street, Lagos",
  "pickupCoordinates": { "lat": 6.5244, "lng": 3.3792 },
  "dropoffAddress": "456 Test Avenue, Lagos",
  "dropoffCoordinates": { "lat": 6.5344, "lng": 3.3892 },
  "receiverPhone": "+2348012345699",
  "packageDescription": "Test package",
  "estimatedFare": 500.00,
  "paymentMethod": "CASH"
}
```

#### Get Fare Estimate
```http
POST /api/delivery/estimate
Content-Type: application/json

{
  "pickupCoords": { "lat": 6.5244, "lng": 3.3792 },
  "dropoffCoords": { "lat": 6.5344, "lng": 3.3892 }
}
```

### Location Tracking

#### Update Driver Location
```http
POST /api/location/update
Authorization: Bearer <token>
Content-Type: application/json

{
  "latitude": 6.5244,
  "longitude": 3.3792,
  "accuracy": 10.0,
  "speed": 0.0,
  "heading": 90.0
}
```

### Real-time Features

#### Socket.IO Events

**Connection**:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

**Driver Location Updates**:
```javascript
// Driver emits location
socket.emit('location:update', {
  driverId: 'driver-123',
  location: { lat: 6.5244, lng: 3.3792 }
});

// Customer listens for updates
socket.on('location:update', (data) => {
  console.log('Driver location:', data);
});
```

---

## 📁 Project Structure

```
d-ride-backend/
├── src/
│   ├── config/           # Configuration files
│   ├── modules/          # Feature modules
│   │   ├── auth/       # Authentication
│   │   ├── driver/     # Driver management
│   │   ├── user/       # User management
│   │   ├── delivery/   # Order management
│   │   ├── location/   # Location tracking
│   │   ├── kyc/        # KYC verification
│   │   ├── dispute/    # Dispute resolution
│   │   ├── notification/ # Notifications
│   │   └── admin/      # Admin dashboard
│   ├── shared/           # Shared utilities
│   │   ├── middleware/ # Express middleware
│   │   ├── utils/       # Helper functions
│   │   ├── enums/       # Constants
│   │   └── errors/      # Error classes
│   ├── socket/           # Socket.IO handlers
│   ├── jobs/             # Background jobs
│   ├── database/         # Database schema
│   └── routes/           # Route definitions
├── tests/               # Test files
├── logs/                # Application logs
├── uploads/             # Temporary uploads
├── docker-compose.yml     # Docker configuration
└── README.md            # This file
```

---

## 🔧 Development Guidelines

### Code Style

- **ES6 Modules**: Use `import/export` syntax exclusively
- **File Extensions**: All files must use `.js` extension
- **Functions vs Classes**: 
  - Use functions for stateless operations
  - Use classes for stateful services
  - Export singletons for shared instances

### Naming Conventions

- **Files**: kebab-case (`auth.service.js`)
- **Variables**: camelCase (`userId`, `fullName`)
- **Constants**: UPPER_SNAKE (`MAX_RETRIES`)
- **Classes**: PascalCase (`UserService`)

### Database Best Practices

- **Transactions**: Use transactions for complex operations
- **Validation**: Validate all inputs before database operations
- **Error Handling**: Implement proper error handling for all database calls
- **Connection Pooling**: Use Prisma connection pooling

### Security Guidelines

- **Input Validation**: Validate all user inputs
- **SQL Injection**: Use parameterized queries (Prisma handles this)
- **Authentication**: Always verify JWT tokens
- **Authorization**: Check user roles for protected resources
- **Rate Limiting**: Implement rate limiting for all endpoints

### Testing Guidelines

- **Unit Tests**: Test all utility functions and services
- **Integration Tests**: Test all API endpoints
- **Coverage**: Maintain >80% test coverage
- **Mock Data**: Use consistent mock data for tests

---

## 🚀 Deployment

### Production Setup

1. **Environment Variables**:
   ```bash
   cp .env.example .env.production
   # Edit with production values
   ```

2. **Database**:
   ```bash
   # Use managed PostgreSQL service
   # Update DATABASE_URL in production
   npm run prisma:migrate
   npm run prisma:seed
   ```

3. **Build Application**:
   ```bash
   npm run build
   ```

4. **Start Server**:
   ```bash
   npm start
   ```

### Docker Deployment

1. **Build Image**:
   ```bash
   docker build -t d-ride-backend .
   ```

2. **Run Container**:
   ```bash
   docker run -d \
     -p 3000:3000 \
     --env-file .env.production \
     d-ride-backend
   ```

### Environment Variables for Production

| Variable | Production Value | Notes |
|----------|----------------|-------|
| `NODE_ENV` | `production` | Required |
| `PORT` | `3000` | Required |
| `DATABASE_URL` | Production PostgreSQL URL | Required |
| `REDIS_HOST` | Production Redis URL | Required |
| `JWT_SECRET` | Strong random string | Required |
| `CLOUDINARY_*` | Production credentials | Required |
| `FIREBASE_*` | Production credentials | Required |

---

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check PostgreSQL status
docker-compose ps

# Check logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up -d
```

#### Redis Connection Issues
```bash
# Check Redis status
docker-compose ps

# Test connection
redis-cli -h localhost -p 6379 ping

# Reset Redis
docker-compose restart redis
```

#### Port Conflicts
```bash
# Check what's using port 3000
lsof -i :3000

# Kill process using port
kill -9 <PID>
```

#### Migration Issues
```bash
# Reset database
npm run prisma:migrate reset

# Run fresh migration
npm run prisma:migrate
```

### Getting Help

1. **Check Logs**: Always check application logs first
2. **Environment**: Verify all required environment variables are set
3. **Dependencies**: Ensure all dependencies are installed correctly
4. **Database**: Verify database is accessible and migrated
5. **Network**: Check firewall and network connectivity

### Support

For issues not covered here:

1. **Create an Issue**: [GitHub Issues](https://github.com/your-repo/d-ride-backend/issues)
2. **Check Documentation**: Review this README and API docs
3. **Community**: Join our [Discord Community](https://discord.gg/d-ride)
4. **Email**: Contact support@dride.com

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

---

## 📞 Acknowledgments

- **Express.js** - Web framework
- **Prisma** - Database ORM
- **Socket.IO** - Real-time communication
- **Redis** - In-memory data store
- **Cloudinary** - File storage
- **Firebase** - Push notifications
- **OpenAI** - AI assistance

---

## 📞 Contact

- **Email**: support@dride.com
- **Website**: https://d-ride.com
- **Documentation**: [API Docs](https://api.d-ride.com)
- **Issues**: [GitHub Issues](https://github.com/your-repo/d-ride-backend/issues)

---

*Last Updated: December 2024*