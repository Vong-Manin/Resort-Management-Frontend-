# Sea Breeze Resort — Website & Resort Management System (RMS)

Modular Vite + React + Tailwind CSS project separated into clean, database-ready layers.

## Quick Start

```bash
npm install
npm run dev
```

## Folder Structure

- `src/pages/guest/` — Guest Website (`GuestHome`, `GuestSuites`, `GuestRoomDetail`, `GuestBookingFlow`, `GuestExperiences`, `GuestGallery`, `GuestAbout`, `GuestContact`, `GuestAccount`)
- `src/pages/admin/` — Front Desk Portal (`AdminDesk`)
- `src/pages/owner/` — Executive Owner Dashboard (`OwnerSuite`)
- `src/components/` — Reusable UI primitives, showcase cards, date picker, receipt voucher, and 2FA auth modal
- `src/data/` — Mock datasets and 6-language translations (`EN`, `KH`, `ZH`, `JA`, `KO`, `FR`)
- `src/services/api.js` — Central API client ready to switch from mock data to a Laravel/Node REST API
- `database/schema.sql` — Ready-to-import MySQL schema for all 14 resort tables

## Demo Accounts (2FA Code: `202688`)

- **Owner:** `owner@gmail.com` / `owner123`
- **Front Desk:** `admin@gmail.com` / `admin123`
- **Guest:** Any email + password (4+ chars)
