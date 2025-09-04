# Express TypeScript API

A comprehensive, production-ready Express.js API built with TypeScript, featuring authentication, file uploads, database integration, and extensive monitoring capabilities.

## 🚀 Features

### Core Features

- **TypeScript** - Full type safety and modern JavaScript features
- **Authentication** - JWT-based auth with Google OAuth support
- **Flexible Database Support** - MongoDB and/or MySQL with automatic detection
- **File Uploads** - S3 integration with multipart upload support
- **API Documentation** - Swagger/OpenAPI 3.0 documentation
- **Validation** - Request validation using Zod schemas
- **Error Handling** - Comprehensive error handling with custom error types
- **Internationalization** - Multi-language support with i18next

### Security Features

- **Helmet** - Security headers and protection
- **Rate Limiting** - Configurable rate limiting per endpoint
- **CORS** - Cross-origin resource sharing configuration
- **Input Validation** - Comprehensive request validation
- **Suspicious Activity Detection** - Automatic detection of malicious requests
- **Content Security Policy** - XSS and injection protection

### Monitoring & Performance

- **Request Logging** - Structured logging with Pino
- **Performance Monitoring** - Request timing and slow query detection
- **Health Checks** - Database and service health monitoring
- **Metrics Collection** - Application metrics and analytics
- **Request Timeout** - Configurable request timeouts

### Developer Experience

- **Hot Reload** - Development server with automatic restart
- **Testing** - Jest testing framework with MongoDB memory server
- **Code Quality** - TypeScript strict mode and comprehensive types
- **Documentation** - Extensive API documentation and code comments

## 📋 Prerequisites

- Node.js 18+
- pnpm 8+ (recommended package manager)
- MongoDB 4.4+
- MySQL 8.0+ (optional)
- AWS S3 account (for file uploads)

### Installing pnpm

If you don't have pnpm installed:

```bash
npm install -g pnpm
# or
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

## 🛠️ Installation

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd express-typescript-api
    ```

2. **Install dependencies**

    ```bash
    pnpm install
    ```

3. **Environment Configuration**

    ```bash
    cp .env.example .env
    ```

    Configure the following environment variables:

    ```env
    # Server
    NODE_ENV=development
    PORT=3000
    FRONTEND_URL=http://localhost:3000

    # Database (configure at least one)
    # MongoDB (optional)
    MONGODB_URI=mongodb://localhost:27017/myapp

    # MySQL (optional)
    MYSQL_HOST=localhost
    MYSQL_PORT=3306
    MYSQL_USER=root
    MYSQL_PASSWORD=password
    MYSQL_DATABASE=myapp

    # Authentication
    JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters
    SESSION_SECRET=your-super-secret-session-key-at-least-32-characters

    # Google OAuth (optional)
    GOOGLE_CLIENT_ID=your-google-client-id
    GOOGLE_CLIENT_SECRET=your-google-client-secret
    GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

    # AWS S3
    AWS_ACCESS_KEY_ID=your-aws-access-key
    AWS_SECRET_ACCESS_KEY=your-aws-secret-key
    AWS_REGION=us-east-1
    AWS_S3_BUCKET=your-s3-bucket-name

    # Email (optional)
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USER=your-email@gmail.com
    SMTP_PASS=your-app-password
    EMAIL_FROM=noreply@yourapp.com

    # PayPal (optional)
    PAYPAL_CLIENT_ID=your-paypal-client-id
    PAYPAL_CLIENT_SECRET=your-paypal-client-secret
    PAYPAL_ENV=sandbox

    # Admin
    ADMIN_EMAIL=admin@yourapp.com
    ADMIN_PASSWORD=Admin123!
    ```

4. **Start the development server**
    ```bash
    pnpm dev
    ```

## 🚀 Usage

### Development

```bash
pnpm dev            # Start development server with hot reload
pnpm build          # Build for production
pnpm start          # Start production server
```

### Testing

```bash
pnpm test           # Run tests
pnpm test:watch     # Run tests in watch mode
pnpm test:coverage  # Run tests with coverage report
```

## 🗄️ Database Configuration

This application supports flexible database configuration - you can use MongoDB, MySQL, or both simultaneously. The system automatically detects which databases are configured and connects only to those.

### MongoDB Only

```env
# Configure only MongoDB
MONGODB_URI=mongodb://localhost:27017/myapp

# Leave MySQL variables commented out or empty
# MYSQL_HOST=
# MYSQL_DB=
# MYSQL_USER=
# MYSQL_PASSWORD=
```

### MySQL Only

```env
# Leave MongoDB commented out or empty
# MONGODB_URI=

# Configure only MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=myapp
MYSQL_USER=root
MYSQL_PASSWORD=password
```

### Both Databases

```env
# Configure both databases
MONGODB_URI=mongodb://localhost:27017/myapp
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=myapp
MYSQL_USER=root
MYSQL_PASSWORD=password
```

The application will:

- ✅ Connect to configured databases
- ⏭️ Skip unconfigured databases
- ❌ Fail if no databases are configured
- 📊 Report connection status in logs and health checks

## 📚 API Documentation

Once the server is running, visit:

- **Swagger UI**: http://localhost:3000/api-docs
- **API Spec JSON**: http://localhost:3000/api-docs.json
- **Health Check**: http://localhost:3000/health

### Authentication Endpoints

#### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!",
  "name": "John Doe"
}
```

#### Login User

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

#### Get Current User

```http
GET /api/auth/me
Authorization: Bearer <jwt-token>
```

### File Upload Endpoints

#### Upload Image

```http
POST /api/files/upload
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

file: <image-file>
```

#### Multipart Upload (for large files)

```http
# 1. Initiate multipart upload
POST /api/files/multipart/initiate
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "key": "optional-custom-key",
  "contentType": "image/jpeg"
}

# 2. Get presigned URL for each part
GET /api/files/multipart/sign?key=<key>&uploadId=<uploadId>&partNumber=1
Authorization: Bearer <jwt-token>

# 3. Complete multipart upload
POST /api/files/multipart/complete
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "key": "<key>",
  "uploadId": "<uploadId>",
  "parts": [
    {
      "ETag": "<etag>",
      "PartNumber": 1
    }
  ]
}
```

## 🏗️ Architecture

### Project Structure

```
src/
├── config/          # Configuration files
│   ├── db/         # Database configurations
│   ├── logger.ts   # Logging configuration
│   ├── swagger.ts  # API documentation config
│   └── index.ts    # Environment variables
├── controllers/     # Route controllers
├── middleware/      # Express middleware
├── models/         # Database models
│   └── mongo/      # MongoDB models
├── routes/         # API routes
├── schemas/        # Validation schemas
├── services/       # Business logic services
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── jobs/           # Background jobs
└── admin/          # Admin interface
```

### Database Design

#### MongoDB Collections

- **users** - User accounts and authentication
- **sessions** - User sessions (handled by connect-mongo)

#### MySQL Tables

- Custom tables as needed for your application

### Error Handling

The API uses a comprehensive error handling system with custom error types:

- `AppError` - Base application error
- `ValidationError` - Request validation errors (400)
- `AuthenticationError` - Authentication failures (401)
- `AuthorizationError` - Permission errors (403)
- `NotFoundError` - Resource not found (404)
- `ConflictError` - Resource conflicts (409)

### Security Features

1. **Helmet** - Sets various HTTP headers for security
2. **CORS** - Configurable cross-origin resource sharing
3. **Rate Limiting** - Prevents abuse and DoS attacks
4. **Input Validation** - Validates all incoming requests
5. **JWT Authentication** - Secure token-based authentication
6. **Password Hashing** - bcrypt for secure password storage
7. **Suspicious Activity Detection** - Monitors for malicious requests

### Monitoring

The API includes comprehensive monitoring capabilities:

- **Request Logging** - All requests are logged with structured data
- **Performance Monitoring** - Tracks request duration and identifies slow requests
- **Health Checks** - Database connectivity and service health
- **Metrics Collection** - Application metrics for monitoring and analytics
- **Error Tracking** - Comprehensive error logging and tracking

## 🧪 Testing

The project includes a comprehensive testing setup:

- **Jest** - Testing framework
- **Supertest** - HTTP assertion library
- **MongoDB Memory Server** - In-memory MongoDB for testing
- **Coverage Reports** - Code coverage tracking

### Running Tests

```bash
pnpm test                   # Run all tests
pnpm test:watch            # Run tests in watch mode
pnpm test:coverage         # Run tests with coverage
pnpm test:ci              # Run tests for CI/CD
```

### Test Structure

```
tests/
├── setup.ts              # Test setup and configuration
├── services/             # Service layer tests
├── middleware/           # Middleware tests
├── utils/               # Utility function tests
└── integration/         # Integration tests
```

## 🚀 Deployment

### Environment Setup

1. Set `NODE_ENV=production`
2. Configure all required environment variables
3. Set up MongoDB and MySQL databases
4. Configure AWS S3 bucket and permissions
5. Set up SSL certificates for HTTPS

### Production Considerations

- Use a process manager like PM2
- Set up reverse proxy with Nginx
- Configure log rotation
- Set up monitoring and alerting
- Use environment-specific configurations
- Enable database connection pooling
- Configure CDN for static assets

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY dist ./dist

EXPOSE 3000
CMD ["node", "dist/server.js"]
```

## 📊 Performance

### Optimization Features

- **Connection Pooling** - Database connection pooling for better performance
- **Request Compression** - Gzip compression for responses
- **Caching Headers** - Appropriate cache headers for static content
- **Request Timeout** - Prevents hanging requests
- **Memory Monitoring** - Tracks memory usage and prevents leaks

### Monitoring Endpoints

- `GET /health` - Basic health check
- `GET /api/docs/health` - Detailed health information
- `GET /api/docs/metrics` - Application metrics
- `GET /api/docs/info` - API information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation as needed
- Follow the existing code style
- Use meaningful commit messages

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- TypeScript team for type safety
- All the open-source contributors who made this possible

## 📞 Support

For support, email support@yourapp.com or create an issue in the repository.

---

**Happy coding! 🎉**
