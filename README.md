# 🏨 HotelPro — Complete Hotel Booking and Management Solution

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs)
![Express](https://img.shields.io/badge/Express.js-REST_API-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![Payment](https://img.shields.io/badge/Payment-Demo_only-blue)

## Overview

HotelPro is a full-stack hotel booking and management web application developed using the MERN stack as part of SkillWallet MERN Stack Training. It provides a centralized platform for customers to search available rooms, make reservations using simulated payments, view booking history and cancel bookings. Administrators can manage room listings and monitor users and reservations.

## Live Deployment

| Component | Hosting platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source control | GitHub |

<!-- Add your actual Vercel and Render URLs here. -->

## Features

### Ordinary User
- Register and log in securely.
- Browse rooms, photographs, descriptions and nightly rates.
- Search room availability by arrival date, departure date and room type.
- View booking summary and calculated total amount.
- Confirm reservations through simulated card payment.
- View booking confirmation and booking history.
- Cancel existing reservations.

### Administrator
- Secure administrator registration and login.
- All Bookings: monitor customer reservations.
- All Rooms: view room listings.
- Add Room: create room listings with photographs, rates and capacity.
- All Users: view registered users.

### Backend and Security
- JWT authentication and role-based authorization.
- Password hashing using bcryptjs.
- Server-side booking amount calculation and date validation.
- MongoDB transactions for booking and cancellation.
- Room concurrency control and request-ID-based duplicate booking protection.
- Environment-based CORS configuration.
- Masked fictional card number storage; CVV is not stored.

## Demo Payment Details

Use the following fictional credentials or select **Fill Demo Card Details** in the payment form.

| Field | Value |
|---|---|
| Cardholder Name | Test Customer |
| Card Number | `4242 4242 4242 4242` |
| Expiry Date | `12/30` |
| CVV | `123` |

> **Demo payment only:** No real money is charged. Do not enter actual card details, UPI PINs or banking credentials. No Razorpay or other external payment gateway is required.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, HTML, CSS |
| UI | Bootstrap, React Bootstrap, Material UI, Ant Design, MDB React UI Kit, React Icons |
| Navigation and HTTP | React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Deployment | Vercel, Render, MongoDB Atlas |
| Development tools | VS Code, Git, GitHub, Postman, MongoDB Compass |

## System Architecture

```mermaid
flowchart TD
    U[Admin / Ordinary User] --> F[React Vite Frontend - Vercel]
    F -->|HTTPS REST API / JWT| B[Express Backend - Render]
    B --> C[Controllers and Authentication Middleware]
    C --> M[Mongoose Models]
    M --> D[(MongoDB Atlas)]
    D --- US[users]
    D --- RO[rooms]
    D --- BO[bookings]
```

## Project Structure

```text
HotelPro/
├── Client/
│   ├── public/images/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── user/
│   │   │   └── admin/
│   │   ├── services/api.js
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vercel.json
├── Server/
│   ├── config/db.js
│   ├── controllers/
│   ├── middlewares/fetchUser.js
│   ├── models/
│   ├── routes/
│   ├── utils/bookingUtils.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js (compatible LTS version) and npm
- Git
- MongoDB Atlas or a local MongoDB replica set (transactions require replica-set or supported sharded-cluster deployment)

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd HotelPro
```

### 2. Configure and start the backend

```bash
cd Server
npm ci
```

Create `Server/.env`:

```env
PORT=8001
MONGO_URI=mongodb://localhost:27017/hotel?replicaSet=rs0
JWT_SECRET=replace_with_strong_random_secret
ADMIN_SECRET=replace_with_private_admin_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Use the actual name of your configured local replica set, or substitute your Atlas connection URI. Never commit `.env` files or credentials.

```bash
npm run dev
```

Backend: http://localhost:8001

### 3. Configure and start the frontend

In another terminal, from the project root:

```bash
cd Client
npm ci
```

Create `Client/.env`:

```env
VITE_API_URL=http://localhost:8001
```

```bash
npm run dev
```

Frontend: http://localhost:5173

To build the frontend for production:

```bash
npm run build
```

## REST API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Backend health check |
| POST | `/SignUp` | Public | Register user; Admin requires secret |
| POST | `/Login` | Public | Authenticate user |
| GET | `/getuser` | Authenticated | Current user profile |
| GET | `/getallrooms` | Public | List rooms |
| GET | `/getroombyid/:id` | Ordinary | Room details |
| GET | `/availablerooms` | Ordinary | Search available rooms |
| POST | `/bookroom` | Ordinary | Confirm demo booking |
| GET | `/getbookingsbyuserid` | Ordinary | User booking history |
| POST | `/cancelbooking` | Ordinary | Cancel booking |
| POST | `/addroom` | Admin | Add room |
| GET | `/getallbookings` | Admin | List bookings |
| GET | `/getallusers` | Admin | List users |

Protected endpoints require `Authorization: Bearer <JWT_TOKEN>`.

## Database Design

Database: `hotel`

| Collection | Purpose |
|---|---|
| `users` | User profiles, hashed passwords and roles |
| `rooms` | Room number, type, capacity, rent, photos, description and current reservations |
| `bookings` | Customer and room references, dates, duration, amount, masked demo payment information, request ID and booking status |

Booking statuses: `booked` and `cancelled`.

## Booking Workflow

1. Register or log in as an Ordinary user.
2. Select arrival and departure dates and search available rooms.
3. Choose a room and review the booking summary.
4. Proceed to demo payment and fill the fictional card details.
5. Confirm the simulated payment.
6. View the booking confirmation and booking history.
7. Cancel the booking if required; room availability is restored.

## Production Deployment

### Render — Backend

- Root directory: `Server`
- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `ADMIN_SECRET`, `CLIENT_URL`, `NODE_ENV=production`.
- Use the Atlas URI for `MONGO_URI` and the exact Vercel origin for `CLIENT_URL`.
- Render supplies the production port.

### Vercel — Frontend

- Framework preset: Vite
- Root directory: `Client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL` set to the actual Render backend URL.
- SPA rewrites in `vercel.json` support React Router page refreshes.

### MongoDB Atlas — Database

- Configure a database user with appropriate permissions on `hotel`.
- Allow the backend's outbound network addresses.
- Store the Atlas URI only in backend environment variables.

## Testing Checklist

- [ ] User registration and login
- [ ] Admin dashboard and room creation
- [ ] Room availability search
- [ ] Demo payment and booking confirmation
- [ ] Server-side amount calculation
- [ ] Duplicate request and concurrent booking protection
- [ ] Booking history and cancellation
- [ ] JWT and role-based access restrictions
- [ ] Production API connectivity and page refresh

## Screenshots

<!-- Add actual screenshots of the homepage, admin dashboard, room search, demo payment and booking confirmation here. -->

## Developer

**Shahnawaz Akhtar**  
B.Tech — Computer Science and Engineering  
MERN Stack Training Project — SkillWallet

## Disclaimer

HotelPro is an educational demonstration project, not a commercial hotel reservation or payment processing service. Use fictional customer information and demo payment credentials only.
