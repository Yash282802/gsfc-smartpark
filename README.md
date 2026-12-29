# GSFC SmartPark

Smart campus parking management demo for GSFC University (PRD-based prototype).

## Stack
- Next.js (App Router) + TypeScript
- Local JSON store (`smart-park/data/db.json`, gitignored) for demo persistence

## Features
- Role-based demo auth (Student/Staff/Security/Admin)
- 5 campus locations with Reserved Parking + Quick Parking pools
- Interactive campus map + BookMyShow-style slot selection
- Reserve Parking (date/time/slot) and Quick Parking (auto-allocation)
- QR parking pass + security verify/check-in/check-out
- Admin slot block/unblock and activity overview
- Vehicles, bookings, notifications

## Run locally
```bash
cd smart-park
npm install
npm run dev
```
Open http://localhost:3000

## Demo accounts
Password for all: `demo123`
- Student: `aarav@gsfcuniversity.ac.in`
- Staff: `mehta@gsfcuniversity.ac.in`
- Security: `security@gsfcuniversity.ac.in`
- Admin: `admin@gsfcuniversity.ac.in`

## Live on Render
https://gsfc-smartpark.onrender.com

## Deploy on Render (single Next.js service = frontend + API backend)
This project is one Next.js app (UI + API routes). Deploy as **one Render Web Service**.

- Root Directory: `smart-park`
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Environment: Node

`render.yaml` is included for Blueprint deploy.

> Note: demo data uses a local JSON file (`/tmp` on Render). It resets on redeploy/restart. Use a real DB for production.
