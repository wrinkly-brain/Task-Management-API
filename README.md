
# Task Management API

This backend API project is built with Node.js and Express. It uses Prisma to integrate a PostgreSQL database, Redis for caching GET requests, and Swagger for documentation. Additionally, it uses JWT for authentication and authorization. Finally, it uses various middleware for logging, security, rate-limiting, and error handling.


## Features

- Integrates a PostgreSQL database via Prisma
- Uses JWT tokens for authentication and authorization for protected routes
- Caches GET requests with Redis
- Logs all requests and errors with Winston and Morgan
- Secures routes with custom middleware and centralized error handling
## Tech Stack

- Node.js & Express - Core server and routing framework
- TypeScript - Type-safe development
- Prisma ORM - Database modeling and query abstraction
- PostgreSQL - Relational database for persistent storage
- Redis - Caching GET requests
- JWT (JSON Web Tokens) - Stateless authentication for protected routes
- Swagger - API documentation
- Helmet - Security middleware for HTTP headers
- Express Rate Limit - Request throttling to prevent abuse
- Winston & Morgan - Logging and request tracing
- Jest - Unit testing framework

## Usage

This API is not publicly available as the database is configured locally and relies on GitHub secrets. This repo primarily serves to showcase my ability to build a backend API while keeping security, logging, and smooth error handling in mind.

Feel free to set up your own PostgreSQL database and adapt the code!
## API Endpoints

| Method | Endpoint | Description |
| :----- | :------- | :---------- |
| `POST` | `/api/auth/register` | Creates a new user. |
| `POST` | `/api/auth/login` | Returns JWT token if credentials are valid. |
| `GET` | `/api/tasks/{id}` | Retrieves a task by id. |
| `POST` | `/api/tasks` | Creates a new task. |
| `PUT` | `/api/tasks/{id}` | Updates a task by id. |
| `DELETE` | `/api/tasks/{id}` | Deletes a task by id. |
| `GET` | `/api/users/{id}` | Retrieves a user by id. |
| `PUT` | `/api/users/{id}` | Updates a user by id. |
| `DELETE` | `/api/users/{id}` | Deletes a user by id. |

## How It Works

- Users are registered via `/api/auth/register`. To register an ADMIN user, include the JWT secret in the request.
- Logging in via `/api/auth/login` returns a JWT token, which grants access to every other route.
- BASIC users can manage their own tasks and account, but can't modify others' tasks or accounts.
- ADMIN users have the same permissions as BASIC users except ADMIN users can delete any task or user.
- Redis caches GET requests.
- All requests and errors are logged via Winston and Morgan.

## Author

Created by Jonas Mast