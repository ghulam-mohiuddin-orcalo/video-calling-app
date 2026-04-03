# Video Calling App

A 1-to-1 video calling application built with WebRTC, Next.js, and NestJS.

## Tech Stack

**Frontend:** Next.js 14 (App Router), TypeScript, Material-UI v5, Redux Toolkit

**Backend:** NestJS 10, TypeScript, Socket.io, JWT Authentication, TypeORM + SQLite

**Video:** Native WebRTC with Google STUN servers

## Project Structure

```
video-calling-app/
├── backend/                          # NestJS API + WebSocket server
│   └── src/
│       ├── modules/auth/             # JWT auth (access + refresh tokens)
│       ├── modules/users/            # User entity + service (SQLite)
│       ├── modules/video-call/       # Socket.io signaling gateway
│       └── common/                   # Guards, decorators
├── frontend/                         # Next.js client
│   └── src/
│       ├── app/                      # Pages (login, signup, dashboard, call)
│       ├── components/               # VideoPlayer, CallControls, IncomingCallDialog
│       ├── hooks/                    # useWebRTC, useSocket
│       ├── store/                    # Redux slices (auth, call)
│       ├── services/                 # Axios API client
│       └── theme/                    # MUI theme
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install
```

Copy the environment file:

```bash
cp backend/.env.example backend/.env
```

### Run

```bash
# Terminal 1 — Backend (port 3001)
cd backend && npm run start:dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Open two browser tabs (or different browsers)
2. Sign up with two different accounts
3. On the dashboard, see online users
4. Click the call icon to initiate a video call
5. Accept the incoming call on the other tab
6. Use controls to mute, toggle camera, or hang up

## WebRTC Signaling Flow

```
Caller                    Server                    Callee
  |--- call:initiate ------->|                         |
  |                          |--- call:incoming ------>|
  |                          |<-- call:accept ---------|
  |<-- call:accepted --------|                         |
  |--- webrtc:offer -------->|                         |
  |                          |--- webrtc:offer ------->|
  |                          |<-- webrtc:answer -------|
  |<-- webrtc:answer --------|                         |
  |<-> webrtc:ice-candidate <-> webrtc:ice-candidate <>|
```

## API Endpoints

| Method | Endpoint        | Description          | Auth     |
|--------|----------------|----------------------|----------|
| POST   | /auth/signup    | Register new user    | No       |
| POST   | /auth/login     | Login                | No       |
| POST   | /auth/refresh   | Refresh tokens       | Refresh  |
| POST   | /auth/logout    | Logout               | Access   |
| GET    | /auth/me        | Get current user     | Access   |
| GET    | /auth/users     | List all users       | Access   |

## Socket Events

| Event                  | Direction       | Description                  |
|-----------------------|-----------------|------------------------------|
| call:initiate          | Client → Server | Start a call                 |
| call:incoming          | Server → Client | Notify callee                |
| call:accept            | Client → Server | Accept incoming call         |
| call:accepted          | Server → Client | Notify caller of acceptance  |
| call:reject            | Client → Server | Reject incoming call         |
| call:end               | Client → Server | End active call              |
| webrtc:offer           | Bidirectional   | SDP offer relay              |
| webrtc:answer          | Bidirectional   | SDP answer relay             |
| webrtc:ice-candidate   | Bidirectional   | ICE candidate relay          |
| users:online           | Server → Client | Broadcast online user list   |

## Environment Variables

| Variable              | Default              | Description              |
|----------------------|----------------------|--------------------------|
| PORT                 | 3001                 | Backend server port      |
| JWT_ACCESS_SECRET    | dev-access-secret    | Access token secret      |
| JWT_REFRESH_SECRET   | dev-refresh-secret   | Refresh token secret     |
| JWT_ACCESS_EXPIRATION| 15m                  | Access token TTL         |
| JWT_REFRESH_EXPIRATION| 7d                  | Refresh token TTL        |
