# CodeShare – Real-Time Code Sharing Platform

CodeShare is a web-based code-sharing platform that allows developers to create, share, and collaborate on code snippets through unique shareable links.

Users can share code with others, collaborate through real-time editing, and create read-only links. Registered users can also manage their snippets through a personal dashboard.

## Features

- **Instant Code Sharing:** Create code snippets and generate unique shareable links.
- **Real-Time Collaboration:** Multiple users can edit the same BASIC snippet and see changes in real time.
- **View-Only Sharing:** Create read-only links that allow others to view and copy code without modifying it.
- **Live Updates:** View-only links receive updates when the original BASIC snippet changes.
- **User Authentication:** Secure registration and login using JWT authentication and BCrypt password hashing.
- **Personal Dashboard:** Manage your snippets from one place.
- **Snippet Management:** Search, filter, sort, open, copy, and delete snippets.
- **Code Preview:** View code previews directly from the dashboard.
- **Multiple Programming Languages:** Select the programming language for your code snippets.
- **Automatic Expiration:** Snippets automatically expire after 24 hours.

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- CodeMirror 6
- React Router
- Lucide React

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring WebSocket (STOMP)
- Spring Data MongoDB
- JWT Authentication
- Lombok
- Maven

### Database
- MongoDB

## Sharing Modes

| Mode | Description |
|---|---|
| BASIC | Anyone with the link can view and edit the shared code. |
| VIEW_ONLY | Anyone with the link can view and copy the code but cannot edit it. |

VIEW_ONLY links can only be created by authenticated users.

## Project Structure

```text
codeshareapp/
├── codeshare-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── codeshare-backend/
│   ├── src/
│   │   ├── main/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Java 21
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/suraj9599/codeshareapp.git
cd codeshareapp
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd codeshare-backend
```

Set your JWT secret before starting the application.

**Windows PowerShell:**

```powershell
$env:JWT_SECRET = "YOUR_SECURE_BASE64_SECRET"
```

Start the backend:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

Make sure MongoDB is running locally. The default database configuration uses:

```text
mongodb://localhost:27017/codeshare_db
```

### 3. Start the Frontend

Open another terminal and navigate to the frontend:

```bash
cd codeshareapp/codeshare-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get the authenticated user's details |
| POST | `/api/snippets` | Create a snippet |
| GET | `/api/snippets/{shareId}` | Retrieve a shared snippet |
| GET | `/api/snippets/mine` | Get the authenticated user's snippets |
| DELETE | `/api/snippets/{shareId}` | Delete an owned snippet |

Real-time collaboration is handled through WebSocket communication using STOMP.

## What I Learned

- Building a full-stack application using React and Spring Boot.
- Implementing JWT-based authentication and authorization.
- Integrating MongoDB with Spring Data.
- Implementing real-time communication using WebSockets and STOMP.
- Managing public and authenticated API endpoints with Spring Security.
- Building reusable frontend components and protected application features.
- Managing code through Git and GitHub.

## Author

**Suraj Singh**

GitHub: [@suraj9599](https://github.com/suraj9599)

Project Repository: [CodeShare](https://github.com/suraj9599/codeshareapp)
