# Debt Manager

A full-stack web application for supermarket owners to manage customer credit (debt). 

## Architecture Overview

This project uses a Modular Monolith architecture, where features are isolated into separate modules. The application is divided into two main parts:

- **Frontend:** React 19 + Vite + TailwindCSS + React Router + React Query
- **Backend:** Node.js + Express.js + Prisma ORM + PostgreSQL

## Folder Structure

```
debt-manager/
├── backend/          # Node.js/Express API server
│   ├── src/          # Source code
│   │   ├── config/   # Environment and global configuration
│   │   ├── common/   # Shared utilities, responses, errors
│   │   ├── modules/  # Feature modules (auth, customer, etc.)
│   │   └── ...
│   ├── prisma/       # Prisma schema and migrations
│   └── package.json
└── frontend/         # React application
    ├── src/
    │   ├── components/ # Reusable UI components
    │   ├── features/   # Feature-based folders
    │   ├── pages/      # Route pages
    │   └── ...
    └── package.json
```

## How to Run

### Backend
1. Navigate to the `backend` directory.
2. Install dependencies: `npm install`
3. Setup environment variables (copy `.env.example` to `.env`).
4. Initialize the database: `npm run prisma:generate` & `npm run prisma:migrate`
5. Start the development server: `npm run dev`

### Frontend
1. Navigate to the `frontend` directory.
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

## Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/debtmanager?schema=public"
JWT_SECRET="your_jwt_secret"
JWT_EXPIRES_IN="7d"
PAYPAL_CLIENT_ID="your_paypal_client_id"
PAYPAL_SECRET="your_paypal_secret"
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="user"
SMTP_PASS="pass"
TWILIO_ACCOUNT_SID="your_twilio_sid"
TWILIO_AUTH_TOKEN="your_twilio_token"
```

## Coding Conventions
- **Backend:** ES Modules, Async/Await exclusively. Keep controllers thin; business logic resides in services. No SQL outside Prisma. Standardized API responses across all endpoints.
- **Frontend:** Component-driven architecture using React 19.

## Future Modules
The foundation is prepared for: Auth, Customer, Trust Level, Credit, Ledger, Payment, Notification, Reminder, Dashboard, Reports, and Audit modules.
