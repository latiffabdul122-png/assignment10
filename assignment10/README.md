# Assignment 10 — Reading List Application

Full-stack Reading List application built with **Express 5**, **Mongoose**, **Vite + React**, and **MongoDB** running in **Docker Compose**.

## Setup & Run Steps

### 1. Environment Variables
Create `.env` files from `.env.example` (never commit `.env` or `node_modules`):
cp server/.env.example server/.env

### 2. Start MongoDB with Docker Compose
docker compose up -d

### 3. Install Dependencies & Seed Data
cd server && npm install && npm run seed
cd ../client && npm install

### 4. Start Backend & Frontend
# Terminal 1: Express 5 API
cd server && npm run dev

# Terminal 2: Vite React Client
cd client && npm run dev

## File Organization
- `docker-compose.yml`: MongoDB service configuration
- `server/`: Express 5 API, Mongoose models/indexes, and seed script
- `client/`: Vite + React frontend
- `README.md`: Setup, verification outputs, reasoning answers, notes, and challenges

## Verification O## Verification O## Verification O## Veri ongosh` document/index inspection.

## Reasoning Questions (1–7)
1. Schema & data modeling
2. Validation & constraints
3. Indexing strategy
4. Idempotent seeding
5. Express 5 error handling
6. Filtering, sorting & state
7. Environment & containerization

## Self-Study Notes
- Key takeaways from Express 5, Mongoose, Vite + React, and Docker Compose MongoDB.

## Challenges Faced
- Resolved setup, index/validation, and Git history/cleanup details before submission.

## Final Verification Check
- Confirmed `node_modules` and `.env` are excluded from version control while `.env.example` is present.
- Verified Docker Compose MongoDB, seed script, Express 5 API, and Vite React client.
