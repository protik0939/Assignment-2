# Vehicle Rental System

A backend API for managing vehicle rentals. Built with Node.js, Express, and PostgreSQL.

## What it does

- User authentication with JWT
- Manage vehicles (add, update, delete, view)
- Book vehicles for specific dates
- Track bookings and returns
- Role-based access (admin and customer)

## Setup

1. Install dependencies:
```
npm install
```

2. Create a `.env` file:
```
CONNECTION_STRING=your_postgresql_connection_string
JWT_SECRET=your_secret_key
PORT=3000
```

3. Run the server:
```
npm run dev
```

The database tables will be created automatically on first run.

## API Endpoints

### Auth
- POST `/api/v1/auth/signup` - Register new user
- POST `/api/v1/auth/signin` - Login

### Vehicles
- GET `/api/v1/vehicles` - Get all vehicles
- GET `/api/v1/vehicles/:id` - Get single vehicle
- POST `/api/v1/vehicles` - Add new vehicle (admin only)
- PUT `/api/v1/vehicles/:id` - Update vehicle (admin only)
- DELETE `/api/v1/vehicles/:id` - Delete vehicle (admin only)

### Users
- GET `/api/v1/users` - Get all users (admin only)
- PUT `/api/v1/users/:id` - Update user
- DELETE `/api/v1/users/:id` - Delete user

### Bookings
- GET `/api/v1/bookings` - Get bookings
- POST `/api/v1/bookings` - Create booking
- PUT `/api/v1/bookings/:id` - Update booking status

## Tech Stack

- Node.js & TypeScript
- Express.js
- PostgreSQL
- JWT for authentication
- bcrypt for password hashing
