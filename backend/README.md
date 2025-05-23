# Backend API

This is the backend API for the SaaS landing page project. It's built with Express.js, TypeScript, and PostgreSQL.

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL:
   - Install PostgreSQL if you haven't already
   - Create a new database named `saas_db`
   - Update the `.env` file with your database credentials

3. Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

4. Start the development server:
```bash
npm run dev
```

The server will start on http://localhost:5000

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ "name": "string", "email": "string", "password": "string" }`

- `POST /api/auth/login` - Login user
  - Body: `{ "email": "string", "password": "string" }`

- `POST /api/auth/forgot-password` - Request password reset
  - Body: `{ "email": "string" }`

- `POST /api/auth/reset-password` - Reset password
  - Body: `{ "token": "string", "password": "string" }`

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
DATABASE_URL="postgresql://username:password@localhost:5432/saas_db?schema=public"
JWT_SECRET="your-secret-key"
PORT=5000
NODE_ENV="development"
```

## Development

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server 