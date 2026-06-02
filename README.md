# SBT Diploma Frontend

This is a React + Vite frontend for a university diploma verification system using Soulbound Tokens.

## Features

- University dashboard
- Issue diploma SBT form
- Employer diploma verifier
- Student diploma viewer
- Diploma revocation interface
- Backend REST API integration
- Clean responsive UI

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Then open:

```text
http://localhost:5173
```

## Environment

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Expected Backend Endpoints

```text
GET    /api/stats
POST   /api/diplomas/issue
GET    /api/diplomas/verify?tokenId=...
GET    /api/diplomas/verify?walletAddress=...
GET    /api/students/:walletAddress/diplomas
POST   /api/diplomas/:tokenId/revoke
```
