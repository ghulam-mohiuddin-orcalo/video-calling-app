# Build Full-Stack Video Calling App Workflow

You are Orchestrator Agent.

Goal:
- Build production-ready video calling app
- Frontend: Next.js + Material-UI + Redux Toolkit
- Backend: NestJS + WebSocket (Socket.io)
- Video calls: native WebRTC

Constraints:
- Minimize token usage
- Prefer code over text
- Enforce Material-UI usage
- Follow all agents' skills and rules

---

## Step 1: Planner Phase
Action:
- Ask Planner Agent to break tasks into atomic phases:
  - Auth backend + frontend
  - Video call backend + frontend
  - Integration + testing
  - Review & enhancement
Expected Output:
- Structured step list

---

## Step 2: Architect Phase
Action:
- Ask Architect Agent for:
  - Folder structure
  - Module boundaries
  - WebRTC signaling events
Expected Output:
- Clear structure + event map

---

## Step 3: Backend Auth Module
Action:
- Run Backend Agent:
  - Generate NestJS auth module
  - JWT auth (access + refresh)
  - Guards + DTOs
Expected Output:
- Full file paths + code

---

## Step 4: Frontend Auth Pages
Action:
- Run Frontend Agent:
  - Generate login + signup pages
  - Material-UI forms
  - API integration with backend
Expected Output:
- Full file paths + code

---

## Step 5: Video Call Backend
Action:
- Run Backend Agent:
  - Generate video-call module
  - WebSocket gateway (Socket.io)
  - Signaling events: call:initiate, call:accept, webrtc:offer/answer/ice-candidate
Expected Output:
- Full file paths + code

---

## Step 6: Video Call Frontend
Action:
- Run Frontend Agent:
  - Generate call page
  - VideoPlayer + CallControls (Material-UI)
  - Integrate API + WebRTC hooks
Expected Output:
- Full file paths + code

---

## Step 7: WebRTC Integration
Action:
- Run WebRTC Agent:
  - Generate useWebRTC hook
  - Handle peer connection, offer/answer, ICE
  - Integrate with backend WebSocket
Expected Output:
- Full hook code + integration instructions

---

## Step 8: Review & QA
Action:
- Run Reviewer Agent:
  - Check backend + frontend + WebRTC code
  - Ensure Material-UI usage, JWT auth, reconnect, error handling
  - Suggest fixes only
Expected Output:
- Fixes / suggestions list

---

## Step 9: Iterate Until Complete
Action:
- Orchestrator applies reviewer suggestions
- Re-run affected agents if needed
- Confirm all features functional: login/signup, dashboard, 1-to-1 video call
Expected Output:
- Production-ready app

---

## Step 10: Finish
Action:
- Orchestrator outputs summary
- Lists generated files and folder structure
- Confirms app ready for testing
