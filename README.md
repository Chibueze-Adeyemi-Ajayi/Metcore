# Mini Linear Backend

The backend API for Mini Linear, a project management tool. Built with Node.js, Express, and Prisma.

## Features

- **Authentication**: JWT-based authentication for secure access.
- **RBAC (Role-Based Access Control)**: Projects support `OWNER`, `ADMIN`, and `MEMBER` roles with specific permissions.
- **Project Management**: CRUD operations for projects and members.
- **Task Management**: Create, update, and assign tasks within projects.
- **Real-time Validation**: Request validation using Zod with descriptive error messages.
- **Centralized Error Handling**: Unified error response format across the entire API.
- **API Documentation**: Interactive Swagger UI for easy testing.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Documentation**: Swagger (swagger-ui-express, swagger-jsdoc)
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL database

### Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file based on the example:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/db"
   PORT=3000
   JWT_SECRET="your_jwt_secret"
   ```

4. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Docker Setup

To run the entire backend (API + Database) using Docker:

1. Ensure you have Docker and Docker Compose installed.
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Run the following command:
   ```bash
   docker-compose up --build
   ```

This will:
- Spin up a PostgreSQL 15 database.
- Build the backend API image.
- Run database migrations automatically.
- Expose the API at `http://localhost:3000`.

## API Documentation

Once the server is running, you can access the interactive API documentation at:
`http://localhost:3000/api-docs`

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
