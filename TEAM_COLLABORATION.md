# Sea Breeze Resort — GitHub Team Collaboration Guide

## Folder Responsibilities
- `src/components/layout/` (**Shared Header & Footer**): `SiteHeader.jsx`, `SiteFooter.jsx` — keep shared navigation/footer changes here to avoid merge conflicts.
- `src/components/common/` (**Shared UI**): `LuxuryDatePicker.jsx`, `LuxuryReceiptVoucher.jsx`, `NotificationBellMenu.jsx`, `LanguageAndThemeBar.jsx`, `UIPrimitives.jsx`.
- `src/pages/guest/` (**Guest Website**): `GuestHome.jsx`, `GuestSuites.jsx`, `GuestBookingFlow.jsx`, etc.
- `src/pages/admin/` (**Front Desk / Admin Role**): `AdminDesk.jsx`.
- `src/pages/owner/` (**Owner Role**): `OwnerSuite.jsx` — includes animated Revenue vs. Operating Expenses graph on Overview entry.
- `src/services/api.js` & `database/schema.sql` (**Backend Engineer**): API client layer and MySQL schema.

## Suggested Branches
- `main` — stable integrated code
- `feat/guest-ui` — Guest pages & cards
- `feat/frontdesk-owner` — `AdminDesk.jsx` & `OwnerSuite.jsx`
- `feat/backend-api` — `api.js`, auth endpoints & `database/schema.sql`
