# nConnect – Event Management and Registration Portal

Next.js (App Router) frontend + Node/Express/MongoDB backend.

## Run it locally
Needs Node 18+ and MongoDB running locally (or an Atlas URI).

```bash
# 1. Backend
cd backend
cp .env.example .env        # set MONGO_URI and a long random JWT_SECRET
npm install
npm run seed                # creates the admin user + 3 placeholder events
npm run dev                 # API on http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev                 # site on http://localhost:3000
```

Admin login: http://localhost:3000/admin/login (email/password from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in backend/.env). Change the admin password before deploying.

## How the flow works
1. Visitor opens `/` – the landing page IS the registration form (student: degree + graduation year; professional: role + company + years of experience).
2. Submitting creates their account and a *pending* registration, then asks for payment.
3. Razorpay checkout opens. The backend verifies the signature, marks the payment paid and confirms the registration.
4. The entry pass (with QR of `registrationId|eventId`) is shown, and is always available under Dashboard > My registrations.
5. On event day the admin checks people in (Admin > Attendance, by ID or scanned QR value).
6. After check-in the admin generates certificates; users download the PDF from Dashboard > Certificates.
7. Registered users submit feedback (one per event). Admin sees ratings, averages and comments.

## Payments
- With empty `RAZORPAY_KEY_ID/SECRET` the backend runs in MOCK mode: nobody is charged and payments are marked `(mock)`. Development only.
- For real payments, put your Razorpay keys in backend/.env. Mock mode switches off automatically, and the server verifies the HMAC signature. The fee always comes from the Events collection, never from the browser.

## Before going live
- Replace the placeholder events/fees (Admin > Events) and fill in Contact page details.
- Set a strong `JWT_SECRET`, change the admin password, serve over HTTPS, set `CLIENT_URL` to your site.
- Add rate limiting (e.g. express-rate-limit) to /api/auth, and a Razorpay webhook for payments completed after the browser closes.
- Emailing event updates is not built yet: users' opt-in is stored in `User.emailUpdates`, ready for a mail service.

## Notes on the folder structure
Follows your doc. Differences: Next.js uses `src/app` for routes, and `src/views` holds the page components (a folder named `pages` would clash with Next's Pages Router).
# nconnect
