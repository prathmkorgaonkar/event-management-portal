# Event Management Portal – Backend

A RESTful backend application for managing events, categories, users, authentication and event media.

Built using Node.js, Express.js, TypeScript, PostgreSQL and TypeORM.

## Tech Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- TypeORM
- JWT Authentication
- bcryptjs
- Multer – image uploads
- Zod – request validation
- Socket.IO – session management
- Helmet – security headers
- express-rate-limit – rate limiting
- ESLint – code quality

## Prerequisites

## Make sure the following are installed before running the project:
- Node.js: v26.8.1
- npm: v11.19.0

## Features

### Authentication and Authorization
- User login using username and password.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control (Admin and User).
- Single active session per user.
- Logout and session validation.
- Automatic invalidation of previous sessions on a new login.

### Category Management
- Create, update and delete categories.
- Support for nested categories.
- Retrieve category hierarchy as a tree.
- Prevent duplicate sibling categories.
- Prevent deletion of categories containing children or events.
- Prevent circular category relationships.

### Event Management
- Create events with title, description and category.
- Upload multiple event images.
- Schedule events using a publication date and time.
- Display only published events in public listings.
- Admin event listing with publication status filters.
- Search and pagination.
- Public and admin event detail endpoints.
- Soft delete and permanent delete functionality.
- Prevent duplicate event titles for the same user and category.
- Allow reuse of event titles across different categories and users.

### Timezone Support
- Event publication dates are stored as timezone-aware timestamps.
- Public event listings support user timezone selection.
- Event dates are formatted according to the requested timezone.

### Media Management
- Supports JPEG, PNG and WEBP images.
- Maximum 5 images per event.
- Maximum 5 MB per image.
- Uploaded files are stored locally.
- Permanent event deletion removes associated media files.

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── routes/
│   ├── entities/
│   ├── middlewares/
│   ├── validators/
│   ├── types/
│   ├── database/
│   │   └── migrations/
│   ├── sockets/
│   ├── jobs/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── test-client/
├── uploads/
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/prathmkorgaonkar/event-management-portal.git
cd event-management-portal
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend root directory using `.env.example` as a reference.

Required environment variables:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=event_management

JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=24h

FILE_LOCATION=./uploads
```

Update the database credentials and upload directory according to your environment.

### 4. Create the PostgreSQL database

Create a database named:

```sql
CREATE DATABASE event_management;
```

### 5. Run database migrations

```bash
npm run migration:run
```

### 6. Create the admin account

Configure `ADMIN_USERNAME` and `ADMIN_PASSWORD` in your local environment, then run:

```bash
npm run seed:admin
```

### 7. Start the development server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start compiled application |
| `npm run lint` | Run ESLint |
| `npm run migration:generate` | Generate a migration |
| `npm run migration:run` | Execute migrations |
| `npm run migration:revert` | Revert the latest migration |
| `npm run migration:show` | Show migration status |
| `npm run seed:admin` | Create the admin account |

## API Base URL

```text
http://localhost:5000/api
```

Detailed endpoint information is available in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## Authentication

Protected endpoints require a JWT access token in the Authorization header.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Admin-only endpoints additionally require the authenticated user's role to be `ADMIN`.

## Event Image URLs

Uploaded event images are accessible through:

```text
http://localhost:5000/uploads/events/IMAGE_FILENAME
```

## Database Migrations

Database schema changes are managed through TypeORM migrations.

Automatic schema synchronization is disabled to maintain controlled database changes.

## Repository

GitHub: https://github.com/prathmkorgaonkar/event-management-portal

