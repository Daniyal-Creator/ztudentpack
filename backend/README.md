# SaaSify Backend API

Backend API untuk aplikasi SaaSify dengan fitur autentikasi lengkap.

## Fitur

- Autentikasi user (Register, Login, Logout)
- Reset password via email
- Validasi input dengan Zod
- Middleware autentikasi JWT
- User profile management
- CORS untuk frontend development
- Error handling yang komprehensif

## Tech Stack

- Node.js dengan Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT untuk autentikasi
- Zod untuk validasi input
- bcryptjs untuk password hashing

## Setup

### Prerequisites

- Node.js (v18 atau lebih tinggi)
- PostgreSQL database
- npm atau yarn

### Installation

1. Clone repository

```bash
git clone <repository-url>
cd backend
```

2. Install dependencies

```bash
npm install
```

3. Setup environment variables

```bash
cp .env.example .env
```

Edit file `.env` dengan konfigurasi Anda:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Server
PORT=5000
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:3000

# Email (untuk password reset)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
```

4. Setup database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Opsional) Seed database
npx prisma db seed
```

5. Jalankan server

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## API Endpoints

### Auth Endpoints

- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request reset password
- `POST /api/auth/reset-password` - Reset password dengan token

### User Endpoints (memerlukan autentikasi)

- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/change-password` - Ubah password

## Validasi Input

API menggunakan Zod untuk validasi input. Berikut adalah format yang diharapkan:

### Register

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "confirmPassword": "Password123!"
}
```

### Login

```json
{
  "email": "john@example.com",
  "password": "Password123!",
  "rememberMe": true
}
```

### Reset Password

```json
{
  "token": "reset-token-here",
  "password": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

## Error Response Format

```json
{
  "error": "Error message",
  "details": [
    {
      "message": "field.validation.error"
    }
  ]
}
```

## Security Features

- Password hashing dengan bcryptjs
- JWT token dengan expiration
- Input validation dengan Zod
- CORS configuration
- Rate limiting (dapat ditambahkan)
- SQL injection prevention dengan Prisma ORM

## Development

### Project Structure

```
src/
├── controllers/     # Logic untuk setiap endpoint
├── middleware/       # Custom middleware
├── routes/          # Route definitions
├── validators/       # Zod validation schemas
└── index.ts         # App entry point
```

### Environment Variables

Pastikan untuk mengubah `JWT_SECRET` di production dengan nilai yang aman.

## Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push ke branch (`git push origin feature/amazing-feature`)
5. Buka Pull Request

## License

MIT License - lihat file LICENSE untuk detail.
