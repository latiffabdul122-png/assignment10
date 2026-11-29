# Assignment 10 — Reading List Application

Full-stack Reading List application built with **Express 5**, **Mongoose**, **Vite + React**, and **MongoDB** running in **Docker Compose**.

## Setup & Run Steps

### 1. Environment Variables
Create `.env` files from `.env.example` (never commit `.env` or `node_modules`):

```bash
cp server/.env.example server/.env
docker compose up -d
cd server && npm install && npm run seed
cd ../client && npm install
# Terminal 1: Express 5 API
cd server && npm run dev

# Terminal 2: Vite React Client
cd client && npm run dev
curl -s http://localhost:5000/api/books
use reading_list
db.books.getIndexes()
db.books.find().limit(5)

Reasoning Questions (1–7)
Schema & Data Modeling: Explain how Author and Book documents/references are structured and why.

Validation & Constraints: Explain schema-level validation rules and how invalid requests are handled.

Indexing Strategy: Explain the indexes created on the collection and how they support queries/sorting.

Idempotent Seeding: Explain how running the seed script multiple times avoids duplicate records.

Express 5 Error Handling: Explain how route errors and malformed IDs/payloads are caught and returned.

Filtering, Sorting & State: Explain how client state drives query parameters or UI filtering/sorting.

Environment & Containerization: Explain how Docker Compose and .env isolate local runtime configuration.

Self-Study Notes
Key takeaways from Express 5 routing/error middleware, Mongoose schemas/indexes, and React state management.

Challenges Faced
Resolved setup, index/validation, and Git repository cleanup steps before submission.
