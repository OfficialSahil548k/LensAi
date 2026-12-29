# Product Requirements Document (PRD): LensAI

**Version:** 1.0  
**Status:** Draft — Implementation-Ready  
**Last Updated:** December 29, 2026  
**Target Release:** MVP v1.0  

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [System Architecture & Technology Stack](#2-system-architecture--technology-stack)
3. [Core Functional Requirements](#3-core-functional-requirements)
4. [UI/UX Design & Page Specifications](#4-uiux-design--page-specifications)
5. [Backend Architecture](#5-backend-architecture)
6. [Database Design](#6-database-design)
7. [REST API Documentation](#7-rest-api-documentation)
8. [Security Requirements](#8-security-requirements)
9. [Deployment & Environment Configuration](#9-deployment--environment-configuration)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Development Roadmap](#11-development-roadmap)
12. [MVP vs. Future Scope](#12-mvp-vs-future-scope)
13. [Acceptance Criteria](#13-acceptance-criteria)
14. [Assumptions & Unresolved Decisions](#14-assumptions--unresolved-decisions)

---

## 1. Product Overview

### 1.1 Product Summary
**LensAI** is a web-based, AI-powered image editing and optimization SaaS platform. It enables users to upload, edit, optimize, and transform images through an intuitive browser-based workspace combining traditional image-processing operations with AI-powered capabilities.

### 1.2 Core Capabilities (MVP)
- **AI Background Removal:** One-click transparent background generation.
- **Image Resizing:** Custom dimensions, aspect-ratio locking, and social media presets.
- **Image Compression:** Preset quality levels with automatic optimization and file-size reduction metrics.
- **Image Filters & Adjustments:** Grayscale, sepia, brightness, contrast, saturation, blur, sharpen, and vignette.
- **Format Conversion:** Export to JPEG, PNG, WebP, and AVIF (where supported).
- **Non-Destructive Editor Workspace:** Original-asset-based transformations with undo, redo, reset, and before/after comparison.
- **Cloud Storage & History:** Persistent image library and editing history backed by Cloudinary and MongoDB.
- **Authentication:** Google OAuth 2.0 with HTTP-only JWT cookie sessions.
- **Credit System & Payments:** Configurable credit-based usage for AI operations with Razorpay Test Mode top-ups.

### 1.3 Target Audience
- Content creators and influencers
- Social media managers
- Freelancers and independent designers
- E-commerce sellers (product photo preparation)
- Small business owners
- General users needing fast, browser-based image optimization

---

## 2. System Architecture & Technology Stack

### 2.1 High-Level System Architecture

```mermaid
flowchart LR
    User["User Browser (React + Tailwind)"] -->|HTTPS / Cookies| Vercel["Frontend Hosting (Vercel)"]
    User -->|REST API + HTTP-only JWT| Render["Backend API (Node.js + Express on Render)"]
    User -->|Direct / Signed Checkout| Razorpay["Razorpay Checkout (Test Mode)"]
    Render -->|Mongoose ODM| Atlas["MongoDB Atlas"]
    Render -->|Upload / Transform / AI BG Removal| Cloudinary["Cloudinary"]
    Render -->|Verify ID Token| Google["Google OAuth 2.0"]
    Render -->|Create Order / Verify Signature| Razorpay
    Razorpay -->|Webhook Events| Render
```

### 2.2 Technology Stack

| Layer | Technology | Rationale / Notes |
|---|---|---|
| **Frontend Framework** | React.js (Vite) | Fast builds, component reusability, strong ecosystem. |
| **Styling** | Tailwind CSS | Utility-first styling for consistent SaaS UI and responsive layouts. |
| **HTTP Client** | Axios | Interceptors for `withCredentials: true` and centralized error handling. |
| **Routing** | React Router | Client-side routing with protected route wrappers. |
| **State Management** | React Context API | Recommended over Redux Toolkit for MVP: simpler boilerplate for Auth, Credits, and Editor state. |
| **Backend Runtime** | Node.js | Unified JavaScript stack, non-blocking I/O for API orchestration. |
| **Backend Framework** | Express.js | Lightweight REST API framework with modular middleware support. |
| **Architecture Pattern** | MVC + Services Layer | Separates HTTP handling from business logic and third-party SDKs. |
| **Database** | MongoDB Atlas + Mongoose | Flexible schema for transformation configs and transaction logs. |
| **Authentication** | Google OAuth 2.0 + JWT | Passwordless login; JWT stored in `HttpOnly`, `Secure` cookies. |
| **Media & AI** | Cloudinary | Storage, CDN delivery, URL-based transformations, and native AI background removal (modularized for future swap to Photoroom/remove.bg). |
| **Payments** | Razorpay (Test Mode) | Order creation, HMAC-SHA256 signature verification, and webhook reconciliation. |
| **Deployment** | Vercel (FE), Render (BE) | Managed PaaS with HTTPS, environment variable management, and CI/CD. |

---

## 3. Core Functional Requirements

### 3.1 Authentication and User Management
- **Google OAuth 2.0 Login/Registration:** Users sign in via Google Identity Services on the frontend, which sends the Google ID token to `POST /api/v1/auth/google`.
- **Backend Token Verification:** The backend verifies the Google ID token using Google's official auth library (`google-auth-library`), extracts `sub` (Google ID), `email`, `name`, and `picture`, and upserts the user in MongoDB.
- **Session Management:** On successful verification, the backend issues a signed JWT stored in an `HttpOnly` cookie.
- **Protected Routes:** Frontend route guards check `GET /api/v1/auth/me` on app load; backend middleware (`protect`) validates the JWT cookie on every protected endpoint.
- **Logout:** `POST /api/v1/auth/logout` clears the authentication cookie.
- **New User Onboarding:** Newly created accounts automatically receive **20 free credits** (configurable).

### 3.2 Image Upload and Management
- **Upload Methods:** Drag-and-drop zone and local file browser.
- **Client & Server Validation:**
  - Allowed MIME types / formats: `image/jpeg`, `image/png`, `image/webp`.
  - Maximum file size: **10 MB**.
  - Maximum dimensions: **6000 × 6000 pixels**.
  - Backend must re-validate MIME type (magic bytes/headers), file size, and dimensions before/during Cloudinary ingestion.
- **Storage & Metadata:** Images are uploaded to Cloudinary; `publicId`, `secureUrl`, `format`, `width`, `height`, `fileSize`, and `originalName` are saved in MongoDB.
- **Dashboard Management:** Users can view uploaded images, inspect metadata, open any image in the editor, or delete images (which removes the asset from Cloudinary and marks/deletes the record in MongoDB).

### 3.3 AI Background Removal
- **Provider:** Cloudinary native AI background removal (`background_removal: "cloudinary_ai"` or transformation `e_background_removal`) as the initial provider, encapsulated in `services/backgroundRemovalService.js` so alternative providers (e.g., remove.bg, Photoroom) can be swapped without touching controllers.
- **Workflow:**
  1. User selects an uploaded image and triggers background removal.
  2. Backend checks user credit balance (`>= 5` credits) and atomically reserves/deducts credits only upon successful processing (see Section 3.7).
  3. Frontend displays a loading/processing state.
  4. Backend invokes the background removal service and returns the transparent PNG `outputUrl`.
  5. Frontend displays original vs. processed comparison and enables PNG download.
  6. Failed operations **must not** deduct credits.

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant BE as Express Backend
    participant DB as MongoDB Atlas
    participant CLD as Cloudinary AI

    User->>FE: Click "Remove Background"
    FE->>BE: POST /api/v1/editor/remove-background { imageId }
    BE->>DB: Verify image ownership & check credits >= 5
    alt Insufficient Credits
        BE-->>FE: 402 Payment Required / 400 Insufficient Credits
    else Sufficient Credits
        BE->>CLD: Request AI Background Removal
        alt Processing Fails
            CLD-->>BE: Error
            BE-->>FE: 502 Bad Gateway (No credits deducted)
        else Processing Succeeds
            CLD-->>BE: Transparent PNG URL
            BE->>DB: Atomic $inc credits: -5 (with $gte: 5 guard) + Log EditingHistory & Transaction
            BE-->>FE: 200 OK { outputUrl, remainingCredits }
        end
    end
```

### 3.4 Image Editing Features (Cloudinary Transformations)
All non-AI transformations are free and generated from the **original** Cloudinary `publicId`:

1. **Image Resizing:**
   - Custom `width` and `height` inputs.
   - Maintain aspect ratio toggle.
   - Presets:
     - Instagram Post: `1080 × 1080`
     - Instagram Story: `1080 × 1920`
     - YouTube Thumbnail: `1280 × 720`
     - LinkedIn Post: `1200 × 627`
2. **Image Compression:**
   - Presets: Low, Medium, High, plus Automatic Quality Optimization (`q_auto`).
   - Display original file size, compressed file size, and percentage reduction.
3. **Image Filters & Adjustments:**
   - Grayscale, Sepia, Brightness, Contrast, Saturation, Blur, Sharpen, Vignette.
   - Live preview before saving/downloading.
4. **Image Format Conversion:**
   - Supported output formats: `JPEG`, `PNG`, `WebP`, and `AVIF` (where supported by Cloudinary/browser).

### 3.5 Image Editor Workspace
- **Non-Destructive Architecture:** Transformations are stored as a structured configuration object and applied to the original `publicId` via Cloudinary URL parameters. Repeatedly transforming an already-transformed URL is prohibited.
- **Workspace Controls:**
  - Main image preview canvas.
  - Editing tools sidebar (Resize, Compress, Filters, Convert, AI Background Removal).
  - Original vs. Edited split/toggle comparison.
  - Undo / Redo stack (client-side state history of transformation configs).
  - Reset to original.
  - Save editing configuration to `EditingHistory`.
  - Download button for the rendered output.

### 3.6 User Dashboard
- Welcome banner with user name and avatar.
- Current credit balance widget with quick "Buy Credits" CTA.
- Upload image button / dropzone.
- Recent images grid (thumbnail, name, upload date, dimensions/status, quick actions: Edit, Delete).
- Recent editing history list.
- Navigation to Credit Purchase, Transaction History, and Account Settings.

### 3.7 Credit Management
- **Configurable Initial Rules:**
  - New user signup bonus: **20 credits**
  - Image upload, resize, compress, filters, format conversion: **0 credits (Free)**
  - AI Background Removal: **5 credits** per successful operation
- **Concurrency & Integrity:**
  - Credit checks and deductions must happen exclusively on the backend.
  - Use atomic MongoDB conditional updates (`findOneAndUpdate({ _id: userId, credits: { $gte: cost } }, { $inc: { credits: -cost } })`) to prevent negative balances and race conditions from concurrent requests.
  - Every credit addition or deduction must be recorded in `Transactions`.

### 3.8 Razorpay Payment Integration (Test Mode)
- **Initial Credit Packages (Configurable):**

| Package ID | Name | Credits | Price (INR) |
|---|---|---:|---:|
| `starter` | Starter | 50 | ₹49 |
| `pro` | Pro | 150 | ₹99 |
| `premium` | Premium | 400 | ₹199 |

- **Payment & Fulfillment Flow:**
  1. User selects a package on the Pricing page.
  2. Frontend calls `POST /api/v1/payments/create-order` with `packageId`.
  3. Backend validates `packageId`, creates a Razorpay order in Test Mode, and creates a `pending` Transaction record.
  4. Frontend opens Razorpay Checkout modal using `VITE_RAZORPAY_KEY_ID` and `orderId`.
  5. User completes test payment; frontend sends `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to `POST /api/v1/payments/verify`.
  6. Backend verifies the HMAC-SHA256 signature using `RAZORPAY_KEY_SECRET`.
  7. Backend atomically marks the transaction `completed` (only if currently `pending`) and credits the user's account.
  8. **Webhook Reconciliation:** `POST /api/v1/payments/webhook` listens for `payment.captured` / `order.paid`, verifies `X-Razorpay-Signature` with `RAZORPAY_WEBHOOK_SECRET`, and fulfills credits idempotently if not already completed.

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant BE as Express Backend
    participant RZP as Razorpay (Test Mode)
    participant DB as MongoDB Atlas

    User->>FE: Select Package (e.g., Pro - ₹99)
    FE->>BE: POST /api/v1/payments/create-order { packageId }
    BE->>RZP: Create Order (amount: 9900 paise)
    RZP-->>BE: { id: order_123 }
    BE->>DB: Insert Transaction (status: pending, razorpayOrderId: order_123)
    BE-->>FE: { orderId: order_123, amount: 9900, currency: "INR" }
    FE->>RZP: Open Checkout Modal
    User->>RZP: Complete Test Payment
    RZP-->>FE: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
    FE->>BE: POST /api/v1/payments/verify
    BE->>BE: Verify HMAC-SHA256 Signature
    BE->>DB: Atomic update Transaction (pending -> completed) & $inc User.credits (+150)
    BE-->>FE: 200 OK { creditsAdded: 150, newBalance }
```

---

## 4. UI/UX Design & Page Specifications

### 4.1 Design Direction
- **Aesthetic:** Clean, minimal, modern SaaS dashboard with rounded cards (`rounded-xl`), subtle shadows, consistent spacing, and smooth transitions.
- **Responsiveness:** Desktop-first layout for the Image Editor Workspace; simplified, touch-friendly editing controls on mobile/tablet viewports.

### 4.2 Required Pages

| Page | Route | Access | Key Elements |
|---|---|---|---|
| **Landing Page** | `/` | Public | Hero section, product intro, feature highlights, how it works, pricing table, FAQs, CTAs. |
| **Login Page** | `/login` | Public | Google OAuth 2.0 Sign-In button, value proposition, redirect to `/dashboard` if authenticated. |
| **User Dashboard** | `/dashboard` | Protected | Welcome header, credit balance, upload dropzone, recent images grid, editing history. |
| **Image Editor** | `/editor/:imageId` | Protected | Preview canvas, tools sidebar, before/after slider, undo/redo/reset, save & download. |
| **Pricing / Credits** | `/pricing` | Public / Protected | Starter, Pro, Premium cards; Razorpay Checkout trigger for logged-in users. |
| **Transaction History** | `/transactions` | Protected | Paginated table of credit purchases and AI credit deductions with status badges. |
| **Account Settings** | `/settings` | Protected | Profile details (read-only Google info), current credit balance, logout action. |

---

## 5. Backend Architecture

### 5.1 Directory Structure
```text
server/
├── config/
│   ├── db.js                 # MongoDB Atlas connection
│   ├── cloudinary.js         # Cloudinary SDK configuration
│   ├── googleAuth.js         # Google OAuth2Client setup
│   ├── razorpay.js           # Razorpay instance configuration
│   └── credits.js            # Configurable credit rules & packages
├── controllers/
│   ├── authController.js
│   ├── imageController.js
│   ├── editorController.js
│   ├── creditController.js
│   └── paymentController.js
├── middleware/
│   ├── authMiddleware.js     # JWT cookie verification
│   ├── uploadMiddleware.js   # Multer memory/temp storage + MIME/size checks
│   ├── validateMiddleware.js # Request body/param validation
│   ├── rateLimitMiddleware.js
│   └── errorMiddleware.js    # Centralized error handler
├── models/
│   ├── User.js
│   ├── Image.js
│   ├── Transaction.js
│   └── EditingHistory.js
├── routes/
│   ├── authRoutes.js
│   ├── imageRoutes.js
│   ├── editorRoutes.js
│   ├── creditRoutes.js
│   └── paymentRoutes.js
├── services/
│   ├── authService.js
│   ├── cloudinaryService.js
│   ├── backgroundRemovalService.js  # Modular AI BG removal interface
│   ├── creditService.js
│   └── paymentService.js
├── utils/
│   ├── ApiError.js
│   ├── asyncHandler.js
│   └── generateToken.js
├── app.js
└── server.js
```

### 5.2 Layer Responsibilities
- **Routes:** Map HTTP endpoints to middleware and controllers.
- **Controllers:** Parse validated requests, invoke services, and format standardized JSON responses.
- **Services:** Encapsulate business logic, atomic DB operations, and third-party APIs (Cloudinary, AI Background Removal, Razorpay).
- **Models:** Define Mongoose schemas, indexes, and schema-level validations.
- **Middleware:** Handle authentication, rate limiting, file upload parsing, input validation, and global error formatting.

---

## 6. Database Design

### 6.1 `Users` Collection
| Field | Type | Required | Default | Constraints / Indexes |
|---|---|---|---|---|
| `name` | String | Yes | — | Trimmed |
| `email` | String | Yes | — | Unique index, lowercase |
| `googleId` | String | Yes | — | Unique index |
| `profilePicture` | String | No | `""` | Valid URL |
| `credits` | Number | Yes | `20` | `min: 0` |
| `createdAt` / `updatedAt` | Date | Auto | `now` | `timestamps: true` |

### 6.2 `Images` Collection
| Field | Type | Required | Default | Constraints / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `User`, indexed |
| `originalName` | String | Yes | — | Max 255 chars |
| `publicId` | String | Yes | — | Unique index (Cloudinary ID) |
| `secureUrl` | String | Yes | — | Valid HTTPS URL |
| `format` | String | Yes | — | Enum: `["jpeg", "jpg", "png", "webp"]` |
| `width` | Number | Yes | — | `min: 1, max: 6000` |
| `height` | Number | Yes | — | `min: 1, max: 6000` |
| `fileSize` | Number | Yes | — | Bytes, `max: 10485760` (10 MB) |
| `status` | String | Yes | `"uploaded"` | Enum: `["uploaded", "processing", "ready", "failed"]` |
| `createdAt` / `updatedAt` | Date | Auto | `now` | Compound index `{ userId: 1, createdAt: -1 }` |

### 6.3 `Transactions` Collection
| Field | Type | Required | Default | Constraints / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `User`, indexed |
| `type` | String | Yes | — | Enum: `["purchase", "deduction", "bonus"]` |
| `amount` | Number | Yes | `0` | INR amount in paise or rupees (`min: 0`) |
| `credits` | Number | Yes | — | Positive for purchase/bonus, negative or magnitude with type for deduction |
| `razorpayOrderId` | String | No | `null` | Unique sparse index |
| `razorpayPaymentId` | String | No | `null` | Unique sparse index |
| `status` | String | Yes | `"pending"` | Enum: `["pending", "completed", "failed"]` |
| `createdAt` / `updatedAt` | Date | Auto | `now` | Compound index `{ userId: 1, createdAt: -1 }` |

### 6.4 `EditingHistory` Collection
| Field | Type | Required | Default | Constraints / Indexes |
|---|---|---|---|---|
| `userId` | ObjectId | Yes | — | Ref: `User`, indexed |
| `imageId` | ObjectId | Yes | — | Ref: `Image`, indexed |
| `operation` | String | Yes | — | Enum: `["remove-background", "resize", "compress", "filter", "convert", "composite"]` |
| `transformation` | Mixed / Object | Yes | `{}` | Stores transformation parameters |
| `outputUrl` | String | Yes | — | Generated Cloudinary URL |
| `status` | String | Yes | `"completed"` | Enum: `["processing", "completed", "failed"]` |
| `createdAt` / `updatedAt` | Date | Auto | `now` | Compound index `{ userId: 1, createdAt: -1 }` |

---

## 7. REST API Documentation

**Base URL:** `/api/v1`  
**Standard Error Format:**
```json
{
  "success": false,
  "message": "Human-readable error description",
  "code": "ERROR_CODE"
}
```

### 7.1 Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/google` | Public | Verify Google ID token, upsert user, set `HttpOnly` JWT cookie. |
| `GET` | `/auth/me` | Protected | Return current authenticated user profile and credit balance. |
| `POST` | `/auth/logout` | Protected | Clear authentication cookie. |

**Example `POST /api/v1/auth/google`:**
```json
// Request
{ "credential": "<google_id_token>" }

// Response (200 OK)
{
  "success": true,
  "user": {
    "id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "profilePicture": "https://lh3.googleusercontent.com/...",
    "credits": 20
  }
}
```

### 7.2 Images
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/images/upload` | Protected | `multipart/form-data` (`image` field). Validates & uploads to Cloudinary. |
| `GET` | `/images` | Protected | Paginated list of user's images (`?page=1&limit=12`). |
| `GET` | `/images/:id` | Protected | Get single image metadata (enforces ownership). |
| `DELETE` | `/images/:id` | Protected | Delete image from Cloudinary and MongoDB (enforces ownership). |

### 7.3 Image Editor
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/editor/remove-background` | Protected | Deducts 5 credits on success; returns transparent PNG URL. |
| `POST` | `/editor/resize` | Protected | Free. Body: `{ imageId, width, height, maintainAspectRatio }`. |
| `POST` | `/editor/compress` | Protected | Free. Body: `{ imageId, qualityPreset: "low" | "medium" | "high" | "auto" }`. |
| `POST` | `/editor/filter` | Protected | Free. Body: `{ imageId, filters: { grayscale, sepia, brightness, contrast, saturation, blur, sharpen, vignette } }`. |
| `POST` | `/editor/convert` | Protected | Free. Body: `{ imageId, targetFormat: "jpeg" | "png" | "webp" | "avif" }`. |
| `GET` | `/editor/history` | Protected | Paginated editing history (`?page=1&limit=20`). |

### 7.4 Credits
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/credits/balance` | Protected | Returns `{ credits: number }`. |
| `GET` | `/credits/history` | Protected | Paginated credit transaction history. |

### 7.5 Payments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/payments/packages` | Public | Returns available credit packages. |
| `POST` | `/payments/create-order` | Protected | Body: `{ packageId }`. Creates Razorpay order & pending transaction. |
| `POST` | `/payments/verify` | Protected | Verifies Razorpay signature & fulfills credits idempotently. |
| `POST` | `/payments/webhook` | Public (Signed) | Razorpay webhook handler with `X-Razorpay-Signature` verification. |
| `GET` | `/payments/history` | Protected | Paginated payment history for the authenticated user. |

---

## 8. Security Requirements

1. **JWT & Cookie Security:**
   - Store JWTs in `HttpOnly` cookies (inaccessible to `document.cookie` / XSS).
   - In production (cross-origin Vercel ↔ Render): set `Secure: true`, `SameSite: "None"`.
   - In local development: `Secure: false`, `SameSite: "Lax"`.
2. **CORS Configuration:** Restrict `Access-Control-Allow-Origin` to `CLIENT_URL` with `credentials: true`.
3. **Google OAuth Verification:** Always verify ID tokens server-side against `GOOGLE_CLIENT_ID`; never trust raw email/profile payloads from the client.
4. **Upload & Input Validation:** Validate MIME type, file size (≤ 10 MB), and dimensions (≤ 6000 × 6000) on the backend. Sanitize all request bodies and URL parameters.
5. **Ownership Authorization:** Every `GET /images/:id`, `DELETE /images/:id`, and `/editor/*` request must verify `image.userId.equals(req.user.id)`.
6. **Rate Limiting:** Apply `express-rate-limit` globally and stricter limits on `/auth/google`, `/images/upload`, `/editor/remove-background`, and `/payments/*`.
7. **Payment & Credit Integrity:**
   - Never expose `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CLOUDINARY_API_SECRET`, or `JWT_SECRET` to the frontend.
   - Verify Razorpay signatures server-side using `crypto.createHmac("sha256", secret)`.
   - Enforce idempotency on `razorpayOrderId` / `razorpayPaymentId` so neither `/verify` nor `/webhook` can credit the same payment twice.
   - Use atomic `$inc` with `$gte` balance checks for credit deductions.

---

## 9. Deployment & Environment Configuration

### 9.1 Hosting Topology
- **Frontend:** Vercel
- **Backend:** Render (Web Service)
- **Database:** MongoDB Atlas
- **Media:** Cloudinary

### 9.2 Environment Variables

**Frontend (`.env` / Vercel):**
- `VITE_API_URL` — Backend base URL (e.g., `https://lensai-api.onrender.com/api/v1`)
- `VITE_GOOGLE_CLIENT_ID` — Google OAuth Client ID
- `VITE_RAZORPAY_KEY_ID` — Razorpay Test Key ID

**Backend (`.env` / Render):**
- `PORT` — Server port (e.g., `5000`)
- `NODE_ENV` — `development` or `production`
- `CLIENT_URL` — Frontend origin for CORS (e.g., `https://lensai.vercel.app`)
- `MONGODB_URI` — MongoDB Atlas connection string
- `GOOGLE_CLIENT_ID` — Google OAuth Client ID
- `JWT_SECRET` — Strong random secret for signing JWTs
- `JWT_EXPIRES_IN` — Token lifetime (e.g., `7d`)
- `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name
- `CLOUDINARY_API_KEY` — Cloudinary API key
- `CLOUDINARY_API_SECRET` — Cloudinary API secret
- `RAZORPAY_KEY_ID` — Razorpay Test Key ID
- `RAZORPAY_KEY_SECRET` — Razorpay Test Key Secret
- `RAZORPAY_WEBHOOK_SECRET` — Razorpay Webhook Secret

### 9.3 Cross-Origin Cookie Considerations
Because Vercel and Render are on different domains, Express must configure `app.set("trust proxy", 1)` so `Secure` cookies work behind Render's reverse proxy, and CORS must explicitly allow credentials from `CLIENT_URL`.

---

## 10. Non-Functional Requirements

- **Performance:** Standard REST API responses (excluding media upload/AI processing) should complete in `< 300 ms` (p95).
- **Scalability:** Stateless Express backend allows horizontal scaling; heavy image processing is offloaded to Cloudinary's CDN and transformation pipeline.
- **Reliability & Error Handling:** Graceful degradation when Cloudinary or Razorpay APIs fail; clear user-facing error states and zero credit loss on failed AI operations.
- **Database Performance:** Indexed queries on `userId`, `publicId`, `razorpayOrderId`, and `createdAt` to keep dashboard and history queries fast.
- **Responsiveness:** Full-featured desktop editor; usable, simplified mobile layout for quick uploads, presets, and downloads.

---

## 11. Development Roadmap

| Milestone | Scope & Key Tasks | Dependencies | Deliverables & Completion Criteria |
|---|---|---|---|
| **M1: Project Setup** | Initialize React (Vite + Tailwind) and Express repos; configure ESLint, folder structure, MongoDB Atlas, Cloudinary, and health-check endpoint. | None | Running FE/BE skeletons connected to MongoDB Atlas. |
| **M2: Authentication** | Implement Google OAuth 2.0 verification, JWT `HttpOnly` cookies, `protect` middleware, `/auth/me`, `/auth/logout`, and 20-credit signup bonus. | M1 | Users can sign in with Google, persist sessions, and log out. |
| **M3: Dashboard & Upload** | Build upload dropzone, backend MIME/size/dimension validation, Cloudinary upload service, and dashboard image grid with delete. | M2 | Users can upload, view, and delete images (≤10 MB, ≤6000×6000). |
| **M4: Editor Workspace** | Build editor canvas, tools sidebar, before/after comparison, undo/redo/reset stack, and download button. | M3 | Non-destructive editor UI loads original assets and tracks state. |
| **M5: Transformations** | Implement Resize (custom + presets), Compress (with size reduction %), Filters, Format Conversion, and `EditingHistory` logging. | M4 | All 4 transformation categories render previews and download accurately. |
| **M6: AI Background Removal** | Implement modular `backgroundRemovalService.js`, credit check, loading state, transparent PNG output, and failure handling. | M2, M5 | Background removal outputs transparent PNG and deducts 5 credits only on success. |
| **M7: Credit Management** | Implement atomic credit deduction, `/credits/balance`, `/credits/history`, and configurable credit rules. | M2, M6 | Concurrent requests cannot cause negative balances or double-spending. |
| **M8: Razorpay Integration** | Implement `/payments/packages`, `/create-order`, `/verify`, `/webhook`, and Pricing/Transaction History pages. | M7 | Test Mode payments verify server-side, add credits once, and handle webhooks. |
| **M9: Testing & Security** | Audit CORS, cookies, rate limiting, ownership checks, payment idempotency, and end-to-end user flows. | M1–M8 | All security checks and acceptance criteria pass. |
| **M10: Deployment & Docs** | Deploy FE to Vercel, BE to Render, configure production env vars, verify cross-origin cookies, and finalize README. | M9 | Live production URLs working end-to-end. |

---

## 12. MVP vs. Future Scope

| Feature Area | MVP (v1.0) | Future Scope (v2.0+) |
|---|---|---|
| **AI Tools** | AI Background Removal (Cloudinary) | AI Image Enhancement/Upscaling, AI Background Generation, Background Replacement |
| **Editing Tools** | Resize, Compress, 8 Filters, Format Conversion | Advanced Cropping, Text & Stickers, Watermarking, Social Media Templates |
| **Workflow** | Single-image editing | Batch image processing |
| **Monetization** | Pay-as-you-go Credit Packages (Razorpay Test Mode) | Live Payments, Monthly/Annual Subscriptions |
| **Collaboration & Admin** | Single-user accounts | Team Workspaces, Admin Analytics & User Management Dashboard |

---

## 13. Acceptance Criteria

The MVP is complete when **all** of the following are verified:
1. **Authentication:** Google OAuth login creates/retrieves a user, awards 20 credits to new users, and sets an `HttpOnly` JWT cookie; protected routes reject unauthenticated requests with `401`.
2. **Image Upload:** JPEG, PNG, and WebP files ≤ 10 MB and ≤ 6000 × 6000 px upload to Cloudinary and appear on the dashboard; invalid files are rejected by the backend.
3. **Image Transformations:** Resizing (including all 4 presets), compression (displaying size reduction %), all 8 filters, and format conversion (JPEG, PNG, WebP, AVIF where supported) work non-destructively from the original asset.
4. **AI Background Removal:** Generates a downloadable transparent PNG, deducts exactly 5 credits on success, and deducts 0 credits on failure.
5. **Credit Integrity:** Concurrent requests cannot drive credit balances below `0`.
6. **Razorpay Payments:** Test Mode checkout creates an order, verifies the signature server-side, adds the exact package credits, and ignores duplicate `/verify` or `/webhook` events for the same payment.
7. **History & Deletion:** Users can view their editing and transaction histories and delete their own images.
8. **Deployment:** Frontend (Vercel) and Backend (Render) communicate over HTTPS with working cross-origin `HttpOnly` cookies.

---

## 14. Assumptions & Unresolved Decisions

### 14.1 Assumptions
- Credit costs (20 signup bonus, 5 per AI background removal) and Razorpay package pricing (₹49 / ₹99 / ₹199) are initial configurable defaults stored in `server/config/credits.js`.
- Cloudinary's native AI background removal add-on is enabled and within account quota/tier limits.
- Razorpay operates strictly in Test Mode for MVP; switching to Live Mode requires KYC approval and updated keys.

### 14.2 Unresolved Decisions / Items Requiring Verification
1. **Cloudinary AI Add-on Eligibility:** Verify whether the target Cloudinary account tier includes native AI background removal or requires enabling a paid add-on.
2. **AVIF Browser & Cloudinary Support:** Confirm AVIF encoding availability on the chosen Cloudinary plan and fallback behavior for older browsers.
3. **Custom Domain vs. Cross-Origin Cookies:** Using `SameSite=None; Secure` works across `vercel.app` and `onrender.com`, though some privacy-focused browsers block third-party cookies; a custom subdomain (e.g., `app.lensai.com` and `api.lensai.com`) is recommended for production.
