# Ko-Fi Creator Platform

A full-stack creator monetization platform built with React Native + Expo, Node.js/Express, PostgreSQL, Redis, and RabbitMQ.

## Features

- **Cross-platform**: iOS, Android, and Web from a single codebase
- **Creator monetization**: Donations, subscriptions, products, and commissions
- **Real-time updates**: Socket.io for live dashboard statistics
- **Secure payments**: Stripe and PayPal integration
- **Content management**: Posts with visibility tiers and scheduling
- **Admin panel**: User management, content moderation, and analytics
- **Internationalization**: English, French, and Arabic with RTL support
- **PWA support**: Installable web app with offline capabilities

## Tech Stack

### Frontend
- React Native + Expo SDK 51
- Expo Router v3 (file-based routing)
- NativeWind v4 (Tailwind CSS)
- Socket.io for real-time updates
- Stripe React Native & Stripe JS

### Backend
- Node.js + Express
- PostgreSQL 16
- Redis 7
- RabbitMQ 3
- Sequelize ORM

### Infrastructure
- Docker & Docker Compose
- Nginx (reverse proxy + TLS)
- GitHub Actions (CI/CD)

## Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Expo CLI (for native development)
- Git

## Quick Start

### 1. Clone the repository
```bash
git clone <repository-url>
cd ko-fi-platform
```

### 2. Setup environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start with Docker Compose
```bash
docker-compose up -d
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- RabbitMQ (port 5672, management UI at 15672)
- Backend API (port 3000)
- Frontend Web (port 8081)
- Nginx (port 80, 443)

### 4. Access the application
- **Frontend**: http://localhost:8081
- **Backend API**: http://localhost:3000/api/v1
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)

## Local Development

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Worker
```bash
cd worker
npm install
npm run dev
```

## Database Setup

### Run migrations
```bash
cd backend
npm run migrate
npm run seed
```

### Reset database
```bash
npm run migrate:reset
```

## Testing

### Backend tests
```bash
cd backend
npm run test
npm run test:coverage
```

### Frontend tests
```bash
cd frontend
npm run test
npm run test:coverage
```

### Property-based tests
```bash
cd backend
npm run test:properties
```

## Building for Production

### Build Docker images
```bash
docker-compose build
```

### Deploy to VPS
```bash
# Push images to registry
docker tag ko-fi-backend:latest your-registry/ko-fi-backend:latest
docker push your-registry/ko-fi-backend:latest

# On VPS
docker-compose pull
docker-compose up -d
```

### Build native apps
```bash
# iOS
cd frontend
eas build --platform ios

# Android
eas build --platform android
```

## API Documentation

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `POST /api/v1/auth/logout` - Logout user

### Creator Profiles
- `GET /api/v1/creators/:slug` - Get creator profile
- `PUT /api/v1/creators/me/profile` - Update profile
- `POST /api/v1/creators/me/avatar` - Upload avatar
- `POST /api/v1/creators/me/banner` - Upload banner

### Donations
- `POST /api/v1/donations/intent` - Create payment intent
- `POST /api/v1/donations/webhook/stripe` - Stripe webhook

### Shop
- `GET /api/v1/products` - List products
- `POST /api/v1/products` - Create product
- `GET /api/v1/orders/me` - Get user orders

### Subscriptions
- `POST /api/v1/subscriptions` - Subscribe to tier
- `DELETE /api/v1/subscriptions/:id` - Cancel subscription

### Posts
- `GET /api/v1/posts` - List posts
- `POST /api/v1/posts` - Create post
- `GET /api/v1/posts/:id/content` - Get post content

### Dashboard
- `GET /api/v1/dashboard/stats` - Get dashboard statistics
- `GET /api/v1/dashboard/earnings` - Get earnings chart

### Admin
- `GET /api/v1/admin/users` - List users
- `GET /api/v1/admin/stats` - Get platform statistics
- `GET /api/v1/admin/withdrawals` - List withdrawals

## Environment Variables

See `.env.example` for all available configuration options.

### Critical Variables
- `JWT_SECRET` - Secret key for JWT signing (change in production)
- `STRIPE_SECRET_KEY` - Stripe API key
- `SENDGRID_API_KEY` - SendGrid email API key
- `AWS_S3_BUCKET` - S3 bucket for file storage
- `DATABASE_URL` - PostgreSQL connection string

## Monitoring

### Health checks
```bash
curl http://localhost/health
```

### Logs
```bash
# Backend logs
docker logs ko-fi-backend

# Frontend logs
docker logs ko-fi-frontend

# Worker logs
docker logs ko-fi-worker
```

## Troubleshooting

### Database connection issues
```bash
# Check PostgreSQL
docker exec ko-fi-postgres psql -U kofi -d kofi_db -c "SELECT 1"

# Reset database
docker-compose down -v
docker-compose up -d
```

### Redis connection issues
```bash
# Check Redis
docker exec ko-fi-redis redis-cli ping

# Clear Redis cache
docker exec ko-fi-redis redis-cli FLUSHALL
```

### RabbitMQ issues
```bash
# Check RabbitMQ
docker exec ko-fi-rabbitmq rabbitmq-diagnostics ping

# Reset RabbitMQ
docker-compose restart rabbitmq
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests
4. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
