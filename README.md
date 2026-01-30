# Mini Linear - Project Management Tool

This is a full-stack project and task management application built with Node.js, Express, Prisma, PostgreSQL, and React.

## Features

- **Authentication**: JWT-based secure signup and login.
- **Projects**: Create projects, view projects your are a member of, add members by email.
- **Tasks**: Create tasks, assign them, update status (Todo, In Progress, Done).
- **Kanban Board**: Visual task management.

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL.
- **Frontend**: React, TypeScript, Vite, Vanilla CSS.
- **Database**: PostgreSQL (via Docker).

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Docker & Docker Compose
- npm

### 1. Environment Variables

The project uses a local `.env` file in the root directory.
Default content (already created):
```
DATABASE_URL="postgresql://user:password@localhost:5432/mini_linear?schema=public"
PORT=3000
JWT_SECRET=supersecretkey123
```

### 2. Start Database

Run the database container:
```bash
docker-compose up -d
```

### 3. Install Dependencies

Install backend dependencies:
```bash
npm install
```

Install frontend dependencies:
```bash
cd client
npm install
cd ..
```

### 4. Database Migration

Initialize the database schema:
```bash
npx prisma migrate dev --name init
```

### 5. Run the Application

**Backend (Terminal 1):**
```bash
npm run dev
```

**Frontend (Terminal 2):**
```bash
cd client
npm run dev
```

Access the app at `http://localhost:5173`.

## Architecture Decisions

- **Monorepo Structure**: Backend in root `src`, Frontend in `client` folder.
- **Prisma**: Chosen for potential type-safety and ease of migration.
- **Optimistic Updates**: enhancing UX for task status changes.
- **Security**: 
  - Passwords hashed with bcrypt.
  - JWT used for stateless authentication.
  - API protected by middleware verification.
- **CSS**: Custom vanilla CSS variables for a consistent, dark-themed design system without heavy frameworks.

## Future Improvements

- **WebSockets**: Real-time updates for task board.
- **Drag and Drop**: Using `react-beautiful-dnd` for better board interaction.
- **Email Notifications**: For task assignment.
- **Comments**: Adding storage for task comments.
