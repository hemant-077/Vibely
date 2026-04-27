# Vibely

Vibely is a full-stack social media app with authentication, profiles, posts, likes, comments, saved posts, explore feed, user search, follow/unfollow, and direct messages.

## Features

- User signup, login, and token-based authentication
- Feed and explore views
- Create image posts with captions and location
- Like, comment, save, and delete posts
- Profile page with avatar, bio, website, followers, and following
- Search users and follow/unfollow accounts
- Direct messages with unread count
- Responsive frontend UI

## Tech Stack

- Frontend: React, React Router, React Icons, CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: JWT and bcrypt
- Uploads: Multer

## Project Structure

```text
.
├── backend-node/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── uploads/
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── package.json
└── package-lock.json
```

## Prerequisites

- Node.js
- npm
- MongoDB running locally or a MongoDB connection string

## Environment Variables

Create a `.env` file inside `backend-node/`:

```env
PORT=8080
MONGO_URI=mongodb://127.0.0.1:27017/vibely
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3001
```

Optional frontend environment variable:

```env
REACT_APP_API_URL=http://localhost:8080
```

## Installation

From the project root:

```bash
npm install
npm run install:all
```

## Run Locally

Start frontend and backend together:

```bash
npm start
```

The app runs at:

```text
Frontend: http://localhost:3001
Backend:  http://localhost:8080
```

## Build Frontend

```bash
npm run build --prefix frontend
```

## API Routes

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/posts/feed
GET    /api/posts/explore
POST   /api/posts
POST   /api/posts/:id/like
POST   /api/posts/:id/comments
POST   /api/posts/:id/save
DELETE /api/posts/:id

GET    /api/users/search
GET    /api/users/suggestions
GET    /api/users/:username
PATCH  /api/users/me/profile
POST   /api/users/:id/follow

GET    /api/messages
POST   /api/messages
GET    /api/messages/unread-count
PATCH  /api/messages/:userId/read
```

## Notes

- Default backend port is `8080`.
- Default frontend port in the root script is `3001`.
- Uploaded files are stored in `backend-node/src/uploads/`.
~