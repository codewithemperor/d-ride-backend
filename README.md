# D-Ride Backend

A production-ready backend for D-Ride, a delivery platform connecting drivers and customers with real-time location tracking, order management, KYC verification, push notifications, and admin controls.

## 🚀 Features

- **Real-time Location Tracking**: Track drivers and orders in real-time using Socket.IO and Redis
- **Order Management**: Complete order lifecycle from creation to delivery
- **KYC Verification**: Document upload and verification system for drivers
- **Push Notifications**: Multi-channel notifications (Push, Email, SMS)
- **Admin Dashboard**: Comprehensive admin controls and monitoring
- **Geospatial Queries**: PostGIS integration for location-based operations
- **Background Jobs**: Bull queue for async operations
- **Rate Limiting**: Redis-based rate limiting for API protection
- **Comprehensive Logging**: Winston logger with structured logging

## 🛠 Tech Stack

### Core Technologies
- **Node.js**: v20 LTS with ES6 Modules
- **Express.js**: Web framework
- **PostgreSQL 15+**: Database with PostGIS extension
- **Redis**: Caching and real-time data
- **Prisma**: ORM with ES6 module support

### Real-time & Background Processing
- **Socket.IO**: Real-time communication
- **Bull**: Redis-based job queue
- **Node-cron**: Scheduled tasks

### Authentication & Security
- **JWT**: JSON Web Token authentication
- **bcryptjs**: Password hashing
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API rate limiting

### External Services
- **Cloudinary**: File storage (images/documents)
- **Firebase Admin**: Push notifications (FCM)
- **Email Service**: SMTP integration
- **SMS Service**: Third-party SMS integration

### Development & Quality
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **Winston**: Structured logging
- **Joi**: Request validation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v20.0.0 or higher
- **PostgreSQL**: 15+ with PostGIS extension
- **Redis**: 7+ 
- **Docker & Docker Compose**: (Optional, for local development)
- **Cloudinary Account**: For file storage
- **Firebase Project**: For push notifications

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd d-ride-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and configure your variables:

```bash
cp .env.example .env
```

Edit `.env` file with your actual configuration values.

### 4. Database Setup

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Wait for services to be ready (about 30 seconds)
docker-compose ps
```

#### Option B: Manual Setup

Ensure you have PostgreSQL 15+ with PostGIS extension and Redis 7+ running locally.

### 5. Database Migrations

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with initial data
npm run prisma:seed
```

### 6. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in your `.env`).

## 📁 Project Structure

```
d-ride-backend/
├── src/
│   ├── config/           # Configuration files (database, redis, external services)
│   ├── modules/          # Feature modules (auth, driver, user, kyc, etc.)
│   ├── shared/           # Shared utilities, middleware, enums, errors
│   ├── socket/           # Socket.IO configuration and handlers
│   ├── jobs/             # Background jobs and scheduled tasks
│   ├── database/         # Database schema and migrations
│   ├── routes/           # Route definitions
│   ├── app.js            # Express app configuration
│   └── server.js         # Server entry point
├── tests/                # Test files (unit, integration, e2e)
├── logs/                 # Application logs
├── uploads/              # Temporary file uploads
└── docker-compose.yml    # Local development environment
```

### Module Structure

Each feature module follows a consistent structure:

```
modules/[feature]/
├── [feature].controller.js    # HTTP request handlers
├── [feature].service.js       # Business logic
├── [feature].validator.js     # Request validation
├── [feature].routes.js        # Route definitions
└── [feature].middleware.js    # Feature-specific middleware
```

## 📚 API Documentation

The API follows RESTful conventions with the following base structure:

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Password reset request

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/avatar` - Upload user avatar

### Driver Management
- `POST /api/drivers/register` - Driver registration
- `GET /api/drivers/profile` - Get driver profile
- `PUT /api/drivers/profile` - Update driver profile
- `POST /api/drivers/online` - Go online
- `POST /api/drivers/offline` - Go offline

### Delivery Orders
- `POST /api/deliveries/create` - Create new delivery order
- `GET /api/deliveries/active` - Get active orders
- `GET /api/deliveries/history` - Get order history
- `POST /api/deliveries/:id/accept` - Accept order (driver)
- `POST /api/deliveries/:id/reject` - Reject order (driver)
- `POST /api/deliveries/:id/complete` - Complete order

### Location Tracking
- `POST /api/location/update` - Update location
- `GET /api/location/nearby-drivers` - Find nearby drivers
- `GET /api/location/order-tracking/:id` - Track order location

### KYC Verification
- `POST /api/kyc/upload` - Upload KYC documents
- `GET /api/kyc/status` - Get KYC status
- `POST /api/kyc/submit` - Submit for verification

### Admin Panel
- `GET /api/admin/users` - List all users
- `GET /api/admin/drivers` - List all drivers
- `GET /api/admin/orders` - List all orders
- `POST /api/admin/users/:id/block` - Block user
- `POST /api/admin/drivers/:id/verify` - Verify driver

### Notifications
- `POST /api/notifications/device-token` - Register device token
- `GET /api/notifications/history` - Get notification history
- `POST /api/notifications/mark-read/:id` - Mark notification as read

## 🔧 Development Guidelines

### Code Style

- **ES6 Modules**: Use `import/export` syntax exclusively
- **File Extensions**: All files must use `.js` extension
- **Functions vs Classes**: 
  - Use functions for stateless operations (controllers, utilities, middleware)
  - Use classes for stateful services (SocketService, NotificationService)
- **Naming Conventions**:
  - Files: kebab-case (`auth.service.js`)
  - Variables: camelCase (`userId`)
  - Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`)
  - Classes: PascalCase (`UserService`)

### Error Handling

- Use custom error classes from `src/shared/errors/`
- Implement proper error logging
- Return standardized error responses
- Use HTTP status codes appropriately

### Validation

- Use Joi for request validation
- Validate all incoming requests
- Provide clear error messages
- Use middleware for validation

### Database

- Use Prisma ORM for all database operations
- Follow Prisma best practices
- Use transactions for complex operations
- Implement proper error handling for database operations

### Testing

- Write unit tests for utilities and services
- Write integration tests for API endpoints
- Write e2e tests for critical user flows
- Maintain test coverage above 80%

### Git Workflow

1. Create feature branch from `main`
2. Write code following the guidelines
3. Run tests and linting
4. Create pull request
5. Code review and merge

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**:
   ```bash
   cp .env.example .env.production
   # Edit with production values
   ```

2. **Database Setup**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

3. **Build and Start**:
   ```bash
   npm install --production
   npm start
   ```

### Docker Deployment

```bash
# Build image
docker build -t d-ride-backend .

# Run container
docker run -d \
  --name d-ride-backend \
  -p 3000:3000 \
  --env-file .env.production \
  --network d-ride-network \
  d-ride-backend
```

### Environment Variables

Ensure all required environment variables are set in production:

- Database credentials
- Redis configuration
- JWT secrets
- External service API keys
- Notification service credentials

## 🔧 Troubleshooting

### Common Issues

**Database Connection Issues**:
- Check PostgreSQL is running
- Verify DATABASE_URL in `.env`
- Ensure PostGIS extension is enabled

**Redis Connection Issues**:
- Check Redis is running
- Verify Redis credentials
- Check network connectivity

**Socket.IO Connection Issues**:
- Verify CORS configuration
- Check authentication middleware
- Ensure proper event handling

**File Upload Issues**:
- Check Cloudinary configuration
- Verify file size limits
- Ensure proper file type validation

### Logs

Check application logs in the `logs/` directory:
- `app.log`: Application logs
- `error.log`: Error logs
- `access.log`: HTTP access logs

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**D-Ride Backend** - Connecting drivers and customers with real-time delivery solutions.