# Kindling: AI Learning Platform

A personalized learning platform built with MongoDB, Express, React, and Node.js. An AI tutor adapts its explanations to each learner's level, preferred learning style, and goals, and quizzes update a mastery score for every topic.

## Features

- Account registration and login with JWT authentication and bcrypt password hashing
- Learner profile: level, goals, learning style, and interests
- AI tutor chat that personalizes replies using the learner's profile and mastery history
- Generated multiple-choice quizzes that update topic mastery with a weighted average
- Dashboard showing mastery per topic and a suggested "next up" topic

## Tech stack

| Layer    | Technology                                   |
| -------- | -------------------------------------------- |
| Database | MongoDB with Mongoose                        |
| API      | Node.js, Express                             |
| Frontend | React 18, React Router, Vite                 |
| AI       | Anthropic Messages API (optional, see below) |

## Project structure

```
ai-learning-platform/
├── client/                  React + Vite frontend
│   └── src/
│       ├── api.js           fetch wrapper for the API
│       ├── context/         AuthContext (session state)
│       ├── pages/           AuthPage, Dashboard, Tutor, Profile
│       ├── App.jsx          routes and layout
│       └── main.jsx         entry point
└── server/                  Express API
    ├── config/db.js         MongoDB connection
    ├── models/              User and Progress schemas
    ├── middleware/auth.js   JWT guard
    ├── routes/              auth, tutor, progress
    ├── services/aiService.js  AI calls and tutor prompt builder
    └── index.js             app entry point
```

## Getting started

### 1. Prerequisites

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### 2. Install

```bash
npm run install:all
```

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

| Variable            | Purpose                                                         |
| ------------------- | --------------------------------------------------------------- |
| `MONGO_URI`         | MongoDB connection string                                       |
| `JWT_SECRET`        | Long random string used to sign tokens                          |
| `ANTHROPIC_API_KEY` | Enables live AI tutoring. Without it the tutor returns a notice |
| `ANTHROPIC_MODEL`   | Optional model override                                         |

### 4. Run

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api/health

## API overview

| Method | Endpoint               | Auth | Description                           |
| ------ | ---------------------- | ---- | ------------------------------------- |
| POST   | `/api/auth/register`   | No   | Create an account                     |
| POST   | `/api/auth/login`      | No   | Sign in                               |
| GET    | `/api/auth/me`         | Yes  | Current user                          |
| PUT    | `/api/auth/profile`    | Yes  | Update learning profile               |
| POST   | `/api/tutor/ask`       | Yes  | Ask the personalized AI tutor         |
| POST   | `/api/tutor/quiz`      | Yes  | Generate a quiz for a topic           |
| GET    | `/api/progress`        | Yes  | List mastery for all topics           |
| POST   | `/api/progress/result` | Yes  | Record a quiz score (0–100)           |

## Pushing to GitHub

```bash
cd ai-learning-platform
git init
git add .
git commit -m "Initial commit: AI learning platform"
git branch -M main
git remote add origin https://github.com/<your-username>/ai-learning-platform.git
git push -u origin main
```

Never commit `server/.env`. It is already listed in `.gitignore`.

## Roadmap

- Grade quizzes on the server so answers are never sent to the browser
- Spaced-repetition scheduling for topics
- Streaming tutor responses
- Teacher dashboards and shared course paths
