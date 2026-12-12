# ShopSphere – Full-Stack Online Marketplace

ShopSphere is a full-stack online marketplace project designed to provide a platform for browsing and purchasing products through a modern web interface.

The project is being developed using React, Node.js, Express, and MySQL.

## Project Overview

ShopSphere aims to provide a user-friendly marketplace experience with a responsive frontend and a backend API connected to a MySQL database.

## Technologies Used

### Frontend
- React 19
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MySQL 8
- MySQL2
- dotenv
- CORS

### Development Tools
- Visual Studio Code
- Git and GitHub
- npm

## Project Structure

```text
ShopSphere/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── services/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── database/
│
├── docs/
│
├── .gitignore
└── README.md
```

## Prerequisites

Before running the project, install:

- Node.js and npm
- MySQL Server 8 or a compatible MySQL installation
- Git
- Visual Studio Code (recommended)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/frankmaina321/ShopSphere.git
cd ShopSphere
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` directory using `.env.example` as a template.

Configure the following environment variables:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=shopsphere_app
DB_PASSWORD=your_mysql_password
DB_NAME=shopsphere_db
```

Replace the password placeholder with your own local MySQL application-account password. Never commit your real `.env` file.

### 3. Set Up the MySQL Database

Open MySQL and create the project database:

```sql
CREATE DATABASE shopsphere_db;
```

Configure a dedicated MySQL application account with the necessary database permissions.

The database schema and tables will be documented and added to the `database/` directory as development progresses.

### 4. Start the Backend Server

From the `backend` directory, run:

```bash
npm run dev
```

The backend server runs on:

```text
http://localhost:5000
```

### 5. Verify the Backend

Check the API health endpoint:

```text
http://localhost:5000/api/health
```

Check the MySQL connection endpoint:

```text
http://localhost:5000/api/health/db
```

### 6. Set Up the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd ShopSphere/frontend
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend address in the terminal, normally:

```text
http://localhost:5173
```

Open that address in your browser.

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start backend with Nodemon |
| `npm start` | Start backend normally |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build the frontend for production |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build |

## Environment Variables and Security

- Keep credentials in local `.env` files.
- Never upload database passwords or other secrets to GitHub.
- Use a dedicated database account rather than the MySQL root account.
- The `.env.example` file provides a template without exposing private credentials.

## Development Status

ShopSphere is actively under development.

The initial project structure, frontend tooling, Express backend, MySQL connection, and API health checks have been established.

Additional marketplace functionality will be developed and documented as the project progresses.

## Repository

GitHub: https://github.com/frankmaina321/ShopSphere

## License

No license has been added yet.
