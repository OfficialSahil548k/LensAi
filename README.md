# LensAI

LensAI is a full-stack cloud image management and non-destructive editing platform built with React, Express, MongoDB, and Cloudinary.

## Features

- **Authentication**: Google OAuth sign-in with HTTP-only JWT cookies, CSRF origin/referer protection, and protected routes.
- **Cloud Image Library**: Drag-and-drop and file-picker uploads (JPEG, PNG, WebP up to 10 MB, max 6000×6000 px) stored in Cloudinary with paginated gallery and ownership-verified deletion.
- **Non-Destructive Editor Workspace**: Responsive editor (`/editor/:imageId`) with zoom/fit-to-screen controls, undo/redo history, reset, original vs. transformed preview toggle, and download.
- **Image Transformations**: Server-validated Cloudinary transformations for:
  - **Resize** (width, height, aspect-ratio lock, crop modes)
  - **Compression** (quality presets & custom quality)
  - **Filters** (grayscale, sepia, brightness, contrast, blur, sharpen)
  - **Format Conversion** (JPEG, PNG, WebP)
- **Editing History**: Paginated, user-scoped history (`/history`) tracking operation status, parameters, timestamps, and output URLs with idempotency support.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide React
- **Backend**: Node.js, Express 5, Mongoose (MongoDB), Cloudinary SDK, Multer, Helmet, Express Rate Limit

## Project Structure

```text
LensAi/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Layout, auth, upload, and editor components
│       ├── context/        # AuthContext
│       ├── hooks/          # useEditorState (non-destructive undo/redo)
│       ├── pages/          # Landing, Login, Dashboard, MyImages, Editor, EditingHistory, Settings
│       └── services/       # Axios API client
└── server/                 # Express + MongoDB backend
    ├── config/             # DB, Cloudinary, Google Auth
    ├── controllers/        # Auth, Image, History controllers
    ├── middleware/         # Auth, CSRF, Error, Upload (Multer)
    ├── models/             # User, Image, EditingHistory, Transaction
    ├── routes/             # /api/v1/auth, /api/v1/images, /api/v1/history
    ├── services/           # Auth & Cloudinary services
    └── utils/              # ApiError, asyncHandler, generateToken
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB database
- Cloudinary account
- Google OAuth Client ID

### 1. Backend Setup

```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend dev server:

```bash
npm run dev
```

### Production Build

```bash
cd client
npm run build
```

## API Endpoints

- `GET /api/v1/health` — Service health check
- `POST /api/v1/auth/google` — Google OAuth login
- `POST /api/v1/auth/logout` — Logout
- `GET /api/v1/auth/me` — Current authenticated user
- `POST /api/v1/images/upload` — Upload image (multipart/form-data)
- `GET /api/v1/images` — List user images (paginated)
- `GET /api/v1/images/:id` — Get image metadata
- `POST /api/v1/images/:id/transform` — Apply transformation & record history
- `DELETE /api/v1/images/:id` — Delete image from Cloudinary & MongoDB
- `GET /api/v1/history` — List user editing history (paginated)
- `GET /api/v1/history/:operationId` — Get single history record
