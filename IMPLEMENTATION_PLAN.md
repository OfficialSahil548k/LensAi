# Implementation Plan: LensAI

**Version:** 1.1 (Architecturally Revised)  
**Status:** Ready for Approval  
**Primary References:** [PRD.md](file:///c:/Users/acer/Projects/LensAi/PRD.md) | [DESIGN_ANALYSIS.md](file:///c:/Users/acer/Projects/LensAi/DESIGN_ANALYSIS.md) | `design/stitch_lensai_image_platform/`  

---

## A. Project Overview

### A.1 Description & Core Functionality
**LensAI** is an AI-powered image editing and optimization SaaS platform. Users sign in with Google, upload images (JPEG/PNG/WebP up to 10 MB and 6000 × 6000 px), perform non-destructive edits (resize, compress, filters, format conversion) for free, run AI background removal for 5 credits per successful operation, and purchase credit packs via Razorpay (Test Mode).

### A.2 Technology Stack (Locked)
- **Frontend:** React.js (Vite), Tailwind CSS, Axios, React Router, React Context API
- **Backend:** Node.js, Express.js (MVC + Services layer)
- **Database:** MongoDB Atlas + Mongoose ODM
- **Authentication:** Google OAuth 2.0 + JWT in `HttpOnly` cookies
- **Media & AI:** Cloudinary (storage, URL transformations, native AI background removal behind `backgroundRemovalService.js`)
- **Payments:** Razorpay (Test Mode) with raw-body webhook verification & server-side signature verification
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (DB), Cloudinary (Media)

---

## B. Requirements and Design Mapping

| PRD Feature | Stitch Reference | Frontend Route / Component | Backend Endpoint(s) (All `/api/v1/...`) |
|---|---|---|---|
| Landing Page | `landing_page/` | `/` (`LandingPage.jsx`) | Public |
| Google OAuth Login | `authentication/` | `/login` (`LoginPage.jsx`) | `POST /api/v1/auth/google`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` |
| User Dashboard | `user_dashboard/` | `/dashboard` (`DashboardPage.jsx`) | `GET /api/v1/images`, `GET /api/v1/credits/balance` |
| Image Upload & Library | `my_images/` | `/images` (`MyImagesPage.jsx`, `UploadDropzone.jsx`) | `POST /api/v1/images/upload`, `GET /api/v1/images`, `DELETE /api/v1/images/:id` |
| Image Editor Workspace | `image_editor_workspace/` | `/editor/:imageId` (`EditorPage.jsx`, `EditorCanvas.jsx`) | `GET /api/v1/images/:id` |
| Resize, Compress, Filters, Convert | `image_editor_workspace/` | `ToolsSidebar.jsx`, `InspectorPanel.jsx` | `POST /api/v1/editor/resize`, `/api/v1/editor/compress`, `/api/v1/editor/filter`, `/api/v1/editor/convert` |
| AI Background Removal | `image_editor_workspace/` | `InspectorPanel.jsx` (5 credits CTA) | `POST /api/v1/editor/remove-background` |
| Editing History | `editing_history/` | `/history` (`EditingHistoryPage.jsx`) | `GET /api/v1/editor/history` |
| Pricing & Credit Purchase | `pricing_buy_credits/` | `/pricing` (`PricingPage.jsx`) | `GET /api/v1/payments/packages`, `POST /api/v1/payments/create-order`, `POST /api/v1/payments/verify`, `POST /api/v1/payments/webhook` |
| Transaction History | *Missing in Stitch* (use `editing_history` table) | `/transactions` (`TransactionsPage.jsx`) | `GET /api/v1/payments/history`, `GET /api/v1/credits/history` |
| Account Settings | `account_settings/` | `/settings` (`SettingsPage.jsx`) | `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` |

### Key Separation: Editing History vs. Transaction History
- **Editing History (`/history`, `EditingHistoryPage.jsx`):** Tracks image operations (`resize`, `compress`, `filter`, `convert`, `remove-background`). Displays image thumbnail, filename, operation summary, date, status, `Reopen in Editor`, and `Download`.
- **Transaction History (`/transactions`, `TransactionsPage.jsx`):** Tracks financial & credit ledger events (`purchase`, `deduction`, `bonus`). Displays date, type, INR amount, credit delta (`+150`, `-5`), Razorpay Order/Payment ID, and status (`completed`, `pending`, `failed`).

---

## C. Development Phases (With Progressive Security & Testing)

### Phase 1: Project Initialization & Security Baseline (Milestone M1)
- **Objective:** Scaffold `client/` and `server/` with baseline security headers, CORS, and health check.
- **Frontend:** Vite + React + Tailwind CSS with `lensai_design_system.md` tokens (`Inter`, `Geist Mono`, `#6655E8`, `#F8F9FC`, `#E7E9F0`).
- **Backend:** Express MVC structure, `helmet()`, `cors({ origin: CLIENT_URL, credentials: true })`, `express-rate-limit` global limiter, and `GET /api/v1/health`.
- **Failure Handling & Testing:** Global `errorMiddleware.js`; verify `GET /api/v1/health` returns `200 OK` and CORS headers match `CLIENT_URL`.

### Phase 2: Database Connection & MongoDB Models (Milestone M1)
- **Objective:** Connect MongoDB Atlas and define all 4 Mongoose schemas with strict constraints.
- **Database:** `User.js`, `Image.js`, `Transaction.js`, `EditingHistory.js` (indexes on `email`, `googleId`, `publicId`, `razorpayOrderId`, `razorpayPaymentId`, and `{ userId: 1, createdAt: -1 }`).
- **Failure Handling & Testing:** Handle DB connection failures with retry/exit; integration test verifying unique constraints reject duplicates.

### Phase 3: Google OAuth & JWT Cookie Authentication (Milestone M2)
- **Objective:** Implement Google OAuth 2.0 login, `HttpOnly` JWT cookies, and protected routes.
- **Frontend:** `AuthContext.jsx`, `ProtectedRoute.jsx`, `LoginPage.jsx` (`authentication/screen.png`).
- **Backend:** `POST /api/v1/auth/google` (rate-limited, verifies Google ID token via `google-auth-library`, upserts user with 20 free credits + `bonus` transaction), `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, `protect` middleware.
- **Failure Handling & Testing:** Invalid/expired Google tokens return `401`; unauthenticated requests to `/api/v1/auth/me` return `401`; verify `HttpOnly` cookie is set.

### Phase 4: App Shell, Landing Page & Account Settings (Milestone M2)
- **Objective:** Build public Landing Page and authenticated App Shell.
- **Frontend:** `LandingPage.jsx` (update Step 1 copy to JPEG/PNG/WebP uploads), `AppShell.jsx` (`Sidebar.jsx`, `TopBar.jsx`, `CreditBadge.jsx`), `SettingsPage.jsx`.
- **Testing:** Verify responsive sidebar drawer (`<1024px`) and logout clearing the session cookie.

### Phase 5: Cloudinary Upload & Image Management (Milestone M3)
- **Objective:** Enable validated, non-destructive image uploads and ownership-enforced CRUD.
- **Frontend:** `UploadDropzone.jsx`, `DashboardPage.jsx`, `MyImagesPage.jsx`.
- **Backend:** `POST /api/v1/images/upload` (Multer memory storage, 10 MB limit, JPEG/PNG/WebP MIME check, Cloudinary dimension check ≤ 6000 × 6000 px), `GET /api/v1/images`, `GET /api/v1/images/:id`, `DELETE /api/v1/images/:id` (enforces `image.userId.equals(req.user.id)`).
- **Failure Handling & Testing:** Reject >10 MB or non-image MIME types with `400`; return `403`/`404` for non-owned images; verify Cloudinary + MongoDB deletion.

### Phase 6: Image Editor Workspace & Non-Destructive State (Milestone M4)
- **Objective:** Build 3-pane editor workspace that never mutates original images.
- **Frontend:** `EditorPage.jsx`, `EditorToolbar.jsx`, `ToolsSidebar.jsx`, `EditorCanvas.jsx` (checkerboard, zoom, Before/After), `InspectorPanel.jsx`, `EditorContext.jsx` (undo/redo/reset stack).
- **Non-Destructive Rule:** Original `Image.publicId` and `Image.secureUrl` are immutable. All edits build transformation parameters applied to the original `publicId`.
- **Testing:** Verify undo, redo, reset, and Before/After toggle without altering the source asset.

### Phase 7: Image Transformations & Editing History Storage (Milestone M4)
- **Objective:** Implement Resize, Compress, Filters, Format Conversion, and reusable `EditingHistory`.
- **Backend:** `POST /api/v1/editor/resize`, `/api/v1/editor/compress`, `/api/v1/editor/filter`, `/api/v1/editor/convert`, and `GET /api/v1/editor/history`.
- **Transformation Storage & Reuse:** Each `EditingHistory` document stores `imageId`, `operation`, `transformation` (e.g., `{ width, height, crop, quality, format, filters }`), and `outputUrl`. Clicking `Reopen in Editor` on `/history` navigates to `/editor/:imageId?historyId=...` and hydrates `EditorContext` with the saved `transformation` config on top of the original image.
- **Testing:** Verify all 4 social presets, 8 filters, compression presets, and format conversions return valid URLs and persist `EditingHistory`.

### Phase 8: AI Background Removal & Reliable Credit Lifecycle (Milestone M5)
- **Objective:** Implement modular AI background removal with an atomic reserve-and-refund credit lifecycle.
- **Credit Lifecycle (Concurrency-Safe):**
  1. **Reserve:** Atomically execute `User.findOneAndUpdate({ _id: userId, credits: { $gte: 5 } }, { $inc: { credits: -5 } }, { new: true })`. If `null`, return `402` (insufficient credits).
  2. **Process:** Call `backgroundRemovalService.removeBackground(image.publicId)` with a configured timeout.
  3. **Commit:** On success, log `Transaction` (`type: "deduction"`, `credits: -5`, `status: "completed"`) and `EditingHistory` (`status: "completed"`). Return `outputUrl` and `remainingCredits`.
  4. **Failure / Timeout Refund:** On provider error or timeout, atomically refund `User.findOneAndUpdate({ _id: userId }, { $inc: { credits: 5 } })`, log `EditingHistory` (`status: "failed"`), and return `502`/`504`.
- **Provider Abstraction:** `backgroundRemovalService.js` wraps Cloudinary AI so Photoroom/remove.bg can be swapped without changing controllers. *(Requires validation: confirm Cloudinary plan includes AI background removal and whether sync/async polling is needed.)*
- **Testing:** Simulate concurrent requests to verify no negative balance; simulate provider failure/timeout to verify automatic 5-credit refund.

### Phase 9: Razorpay Payment Integration & Webhook Architecture (Milestone M6)
- **Objective:** Implement Test Mode credit purchases with raw-body webhook verification and idempotency.
- **Backend Architecture:**
  - `GET /api/v1/payments/packages` — returns Starter (50/₹49), Pro (150/₹99), Premium (400/₹199).
  - `POST /api/v1/payments/create-order` — validates `packageId`, creates Razorpay order, inserts `Transaction` (`status: "pending"`, `userId`, `razorpayOrderId`, `credits`, `amount`).
  - `POST /api/v1/payments/verify` — verifies `HMAC-SHA256(orderId + "|" + paymentId, RAZORPAY_KEY_SECRET)`, then atomically updates `Transaction.findOneAndUpdate({ razorpayOrderId, status: "pending" }, { $set: { status: "completed", razorpayPaymentId } })`. Only if matched, increment `User.credits`.
  - `POST /api/v1/payments/webhook` — **must** use `express.raw({ type: "application/json" })` *before* `express.json()` to verify `X-Razorpay-Signature` against the raw body. Looks up `Transaction` by `razorpayOrderId` (mapping payment → order → user). If already `completed`, return `200 OK` immediately (idempotent). Otherwise atomically mark `completed` and increment `User.credits`.
  - `GET /api/v1/payments/history` & `GET /api/v1/credits/history` — paginated ledger for `TransactionsPage.jsx`.
- **Testing:** Complete Test Mode checkout; replay `/verify` and `/webhook` with the same `razorpayOrderId` to confirm credits are added **only once**.

### Phase 10: Editing History UI & End-to-End QA (Milestone M7)
- **Objective:** Complete `EditingHistoryPage.jsx` (`/history`) and run full integration & responsive QA.
- **Testing:** Verify all `/api/v1/*` endpoints, ownership checks, rate limits, and mobile/tablet/desktop layouts.

### Phase 11: Production Deployment & Verification (Milestone M7)
- **Objective:** Deploy Backend to Render, Frontend to Vercel, and verify live production flows.
- **Config:** Set `app.set("trust proxy", 1)` on Express; configure `SameSite=None; Secure` cookies in production; set `VITE_*` and backend env vars; configure Razorpay Test webhook URL.
- **Testing:** End-to-end smoke test on live URLs.

---

## D. Milestones Summary (Aligned with Phases 1–11)

| Milestone | Phases | Completion Criteria |
|---|---|---|
| **M1: Project Foundation** | 1–2 | `client/` & `server/` running; `/api/v1/health` `200 OK`; MongoDB connected with 4 models. |
| **M2: Authentication & Shell** | 3–4 | Google OAuth sets `HttpOnly` JWT cookie; 20-credit signup bonus; App Shell & Landing Page live. |
| **M3: Image Upload & Management** | 5 | Validated uploads to Cloudinary; Dashboard & My Images display, filter, and delete assets. |
| **M4: Core Image Editor** | 6–7 | Non-destructive 3-pane editor with undo/redo, all 4 free transformations, and `EditingHistory` reuse. |
| **M5: AI Background Removal** | 8 | Modular provider; atomic reserve-and-refund credit lifecycle; 0 credits lost on failure/timeout. |
| **M6: Credit & Payment System** | 9 | Razorpay Test Mode orders, raw-body webhook verification, idempotency, and `TransactionsPage`. |
| **M7: QA & Deployment** | 10–11 | Security & responsive QA passed; Vercel + Render deployed and verified end-to-end. |

---

## E. Risks, Dependencies, and Open Questions

1. **Cloudinary AI Background Removal (Requires Validation):** Verify account tier eligibility, pricing, and whether the API responds synchronously or requires async webhook/polling.
2. **AVIF Support (Requires Validation):** Confirm AVIF encoding availability on the chosen Cloudinary plan.
3. **Cross-Origin Cookies (`vercel.app` ↔ `onrender.com`):** Strict browsers may block third-party `SameSite=None` cookies; a custom domain (e.g., `app.lensai.com` + `api.lensai.com`) is recommended for production.
4. **Editor BG Removal Options:** Confirm whether `White` / `Soft Gray` fills and `Edge Feathering` from `image_editor_workspace/screen.png` are MVP or v2 (defaulting to `Transparent` PNG per PRD).
