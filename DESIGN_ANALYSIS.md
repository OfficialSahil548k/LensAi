# LensAI — Design Analysis

**Source:** `design/stitch_lensai_image_platform/`  
**Reference:** [PRD.md](file:///c:/Users/acer/Projects/LensAi/PRD.md)  
**Status:** Complete — Ready for Review  

---

## 1. Available Screens

The `design/stitch_lensai_image_platform/` directory contains **8 exported screens** (each with `code.html`, `screen.png`, and `images/image_*.png`) plus `lensai_design_system.md`:

| # | Folder | Screen Name | Route (Planned) | Layout Type |
|---|---|---|---|---|
| 1 | `landing_page` | Landing Page | `/` | Public marketing page (top nav + sections + footer) |
| 2 | `authentication` | Authentication (Login) | `/login` | Split-screen (left auth form, right product preview) |
| 3 | `user_dashboard` | User Dashboard | `/dashboard` | App Shell (fixed sidebar + top bar + main content) |
| 4 | `my_images` | My Images | `/images` | App Shell (sidebar + search/filter bar + image grid) |
| 5 | `image_editor_workspace` | Image Editor Workspace | `/editor/:imageId` | Dedicated 3-pane editor (top toolbar + left tools rail + center canvas + right inspector) |
| 6 | `editing_history` | Editing History | `/history` | App Shell (sidebar + top bar + history table) |
| 7 | `pricing_buy_credits` | Pricing / Buy Credits | `/pricing` | App Shell (sidebar + credit balance banner + 3 pricing cards + info card) |
| 8 | `account_settings` | Account Settings | `/settings` | App Shell (sidebar + profile card + transactions link + sign out) |

---

## 2. Design System Specifications

From `lensai_design_system.md` and the rendered screens, LensAI follows **Functional Minimalism** (inspired by Linear, Raycast, and Framer):
- **Hierarchy:** Achieved via `1px` hairline borders (`#E7E9F0`) and subtle tonal contrast between `#F8F9FC` (app background) and `#FFFFFF` (cards/panels), rather than heavy shadows or gradients.
- **Spacing Rhythm:** Strict `4px / 8px` base grid (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`).
- **Corner Radii:** `4px` (`xs`), `6px` (`sm`), `8px` (`DEFAULT`), `10px` (`md`), `12px` (`lg`), `16px` (`xl`), `9999px` (`full` for pills/avatars).
- **Elevation:**
  - Cards & toolbars: `0 1px 2px rgba(23, 25, 35, 0.04)`
  - Modals, dropdowns, & editor preview frame: `0 12px 32px rgba(23, 25, 35, 0.08)`
- **Motion:** `120ms ease-out` for micro-interactions; `200ms cubic-bezier(0.2, 0, 0, 1)` for surface enter; `140ms` for exit.

---

## 3. Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#6655E8` | Primary CTAs, active tool indicators, AI actions |
| `primary-hover` | `#5745D9` | Hover state for primary buttons |
| `primary-active` | `#3F26C1` | Pressed state for primary buttons |
| `secondary` | `#EEEAFE` | Active sidebar nav pills, selected tool states, credit badges |
| `on-secondary` | `#2800A0` | Text inside secondary/lavender containers |
| `background` | `#F8F9FC` | Main app canvas background |
| `surface` | `#FFFFFF` | Elevated cards, sidebar, top bar, inspector panels |
| `surface-subtle` | `#F3F4F8` | Subtle input/card backgrounds |
| `border` | `#E7E9F0` | 1px hairline borders |
| `border-strong` | `#C1C6D7` | Emphasized borders / dividers |
| `on-background` / `on-surface` | `#171923` | Primary charcoal text |
| `on-surface-variant` | `#595E6C` | Accessible small labels |
| `muted-gray` | `#777C8B` | Secondary/helper text |
| `success` / `success-container` | `#00885D` / `#BEFFDB` | Completed status badges, credit confirmations |
| `error` / `error-container` | `#E11D48` / `#FFEDEC` | Failed badges, delete icon buttons, Log out button |
| `warning` / `warning-container` | `#B65F0E` / `#FFEDE4` | Warning states |
| `canvas-checker-light` / `dark` | `#FFFFFF` / `#EEF0F6` | Transparency checkerboard in editor & previews |

---

## 4. Typography

- **Primary Font:** `Inter` (display, headings, body, labels)
- **Monospace Font:** `Geist Mono` (`tabular-nums` for dimensions, file sizes, zoom %, credit counts, account IDs)

| Role | Size / Line Height | Weight | Tracking |
|---|---|---|---|
| `display-lg` (Desktop / Mobile) | `48px / 56px` (`32px / 38px`) | `700` | `-0.96px` (`-0.64px`) |
| `headline-lg` | `28px / 36px` | `600` | `-0.56px` |
| `headline-md` | `22px / 28px` | `600` | `-0.33px` |
| `title-lg` | `18px / 24px` | `600` | `-0.18px` |
| `title-md` | `15px / 22px` | `600` | `-0.1px` |
| `body-lg` / `body-md` / `body-sm` | `16px/24px`, `14px/20px`, `13px/18px` | `400` | `0px` |
| `label-lg` / `label-md` / `label-sm` | `14px/20px`, `12px/16px`, `12px/14px` | `500` | `0` to `0.2px` |
| `mono-md` / `mono-sm` | `13px/18px`, `12px/16px` | `500` | `0px` |

---

## 5. Reusable Components

Across the 8 screens, the following reusable UI components are evident:
1. **AppShell:** Fixed left sidebar (`Dashboard`, `Image Editor`, `My Images`, `Editing History`, `Pricing / Buy Credits`, `Settings` + bottom user profile) + top header bar (sidebar toggle, page title, `145 credits` pill, notification bell, user avatar).
2. **BrandLogo:** Rounded-square indigo icon + `LensAI` wordmark.
3. **CreditBadge:** Soft lavender pill (`⚡ 145 credits`) used in the top bar, editor toolbar, and dashboard welcome card.
4. **StatusBadge:** Pill badges for `Completed` (green), `Processing` (lavender), `Failed` (red), `Transparent PNG` (green), `Recommended` (lavender), and format tags (`PNG`, `JPEG`, `WebP`).
5. **Button Variants:**
   - Primary (`#6655E8` fill, white text, e.g., `Upload Image`, `Download`, `Buy with Razorpay`)
   - Secondary / Outline (`#FFFFFF` fill, `1px` `#E7E9F0` border, e.g., `Edit`, `Reopen in Editor`)
   - Destructive / Soft Error (`#FFEDEC` fill, `#E11D48` text/icon, e.g., `Log out`, trash icon button)
   - Icon Button (`32px`/`36px` square with hairline border)
6. **ImageCard:** Thumbnail preview + filename + metadata (`date • dimensions` or `dimensions • date`) + format/status badge + action row (`Delete` icon, `Edit`, `Download`).
7. **PricingCard:** Tier name, optional `Recommended` badge, INR price + credit count, description, and `Choose <Tier>` / `Buy with Razorpay` CTA.
8. **StatCard:** Label + icon + large bold metric (`42`, `38`, `24`, `145`).
9. **Search & Filter Bar:** Search input with leading magnifying glass, format dropdown, sort dropdown, and grid/list view toggle.
10. **CheckerboardCanvas:** Transparent PNG preview frame used in Landing Page, Authentication, and Image Editor Workspace.

---

## 6. Layout Structure

1. **Public Marketing Layout (`landing_page`):** Sticky/top navbar (`LensAI`, `Features`, `How It Works`, `Pricing`, `Login`, `Get Started`), centered max-width container (`~1200px`) with Hero split, 3-column Features grid, 3-step How It Works, 3-column Pricing, Accordion FAQs, and minimal Footer.
2. **Split Auth Layout (`authentication`):** 50/50 split on desktop — left centered Google OAuth card, right `#F8F9FC` showcase with checkerboard watch preview and 2 mini transformation cards.
3. **Standard App Shell (`user_dashboard`, `my_images`, `editing_history`, `pricing_buy_credits`, `account_settings`):**
   - Left Sidebar: `~240px` fixed on desktop, collapsible via top-bar toggle button.
   - Top Bar: `56px`–`64px` height, page title on left, credit pill + bell + avatar on right.
   - Main Content: `#F8F9FC` background with `24px`–`32px` padding.
4. **Editor Workspace (`image_editor_workspace`):**
   - Top Toolbar (`56px`): `← Back to Dashboard`, `LensAI`, filename + dimensions pill, Undo/Redo/Reset group, Credit pill, `Download` CTA, avatar.
   - Left Tools Rail (`260px`): Grouped sections (`AI TOOLS`, `ADJUSTMENTS`, `RESIZE`, `COMPRESSION`, `FILTERS`, `CONVERT`).
   - Center Canvas: Fluid `#F8F9FC` area with centered image preview and bottom floating bar (format/size/dimensions, zoom `- 100% + Fit`, `Before / After` toggle).
   - Right Inspector (`288px`): Active tool settings (e.g., Output Background, Edge Feathering) + pinned bottom actions (`Remove Background (5 credits)`, `Reset Settings`).

---

## 7. Navigation Flow

```mermaid
flowchart LR
    Landing["/ (Landing Page)"] -->|Login / Get Started| Auth["/login (Authentication)"]
    Auth -->|Google OAuth Success| Dash["/dashboard (User Dashboard)"]
    Dash <-->|Sidebar| Images["/images (My Images)"]
    Dash <-->|Sidebar| History["/history (Editing History)"]
    Dash <-->|Sidebar| Pricing["/pricing (Pricing / Buy Credits)"]
    Dash <-->|Sidebar| Settings["/settings (Account Settings)"]
    Dash -->|Edit / Upload| Editor["/editor/:imageId (Image Editor)"]
    Images -->|Edit| Editor
    History -->|Reopen in Editor| Editor
    Editor -->|Back to Dashboard| Dash
    Settings -->|View Transactions| Transactions["/transactions (Missing in Stitch)"]
```

---

## 8. Responsive Design Observations

- **Desktop (`>=1024px`):** Fixed sidebar + fluid workspace; 3-column grids on Dashboard, My Images, and Pricing; 3-pane Image Editor.
- **Tablet (`768px–1023px`):** Sidebar collapses to a rail or drawer (triggered by the top-bar sidebar toggle icon); grids step down to 2 columns.
- **Mobile (`<768px`):** Slide-out navigation drawer; single-column cards; Landing Page hero stacks vertically (`display-lg-mobile` `32px`); Image Editor should stack or use bottom-sheet tool drawers to preserve canvas space.

---

## 9. Assets and Their Purposes

All `images/image_*.png` files inside the screen folders are **sample/placeholder product and user assets** used to populate the Stitch mockups:
- White/blue sneaker (`sneaker-studio-01.png`) — Hero, Dashboard, My Images, Editor, History
- Black chronograph watch (`chronograph-watch.jpg`) — Auth showcase, Dashboard, My Images, History
- Serum dropper bottle (`serum-dropper-02.webp`) — Auth showcase, Dashboard, My Images, History
- Creator portrait (`creator-portrait.jpg`) & user avatar — Sidebar profile, top bar avatar, My Images, History
- Slate ceramic mug (`ceramic-mug-slate.png`) — Auth showcase, My Images

For production, these should be replaced with lightweight static demo assets for the Landing/Auth pages, while Dashboard/Editor/History will load real user images from Cloudinary.

---

## 10. Recommended React Component Hierarchy

```text
src/
├── components/
│   ├── layout/
│   │   ├── AppShell.jsx          # Sidebar + TopBar + Outlet
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   └── PublicNavbar.jsx
│   ├── common/
│   │   ├── BrandLogo.jsx
│   │   ├── Button.jsx
│   │   ├── CreditBadge.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── StatCard.jsx
│   │   └── EmptyState.jsx
│   ├── images/
│   │   ├── UploadDropzone.jsx
│   │   ├── ImageCard.jsx
│   │   └── ImageFilterBar.jsx
│   └── editor/
│       ├── EditorToolbar.jsx
│       ├── ToolsSidebar.jsx
│       ├── EditorCanvas.jsx
│       ├── CanvasControls.jsx    # Zoom + Before/After
│       └── InspectorPanel.jsx
├── pages/
│   ├── LandingPage.jsx
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── MyImagesPage.jsx
│   ├── EditorPage.jsx
│   ├── EditingHistoryPage.jsx
│   ├── PricingPage.jsx
│   ├── TransactionsPage.jsx      # To be built matching EditingHistory table style
│   └── SettingsPage.jsx
├── context/
│   ├── AuthContext.jsx
│   └── EditorContext.jsx
└── services/
    └── api.js                    # Axios instance with withCredentials: true
```

---

## 11. Missing Screens & Design Inconsistencies vs. `PRD.md`

1. **Missing Screen — Transaction History Page (`/transactions`):**
   - `PRD.md` (Section 4.2) specifies a dedicated **Transaction History Page**, and `account_settings/screen.png` includes a `"View Transactions →"` button. However, there is no `transaction_history/` folder in `design/`.
   - **Recommendation:** Build `TransactionsPage.jsx` using the exact table layout, status badges (`Completed`, `Pending`, `Failed`), and AppShell from `editing_history/screen.png`.
2. **Extra Screen — `my_images` (`/images`):**
   - `design/` includes a dedicated `My Images` page with search, format filter, sort, and grid/list toggle, which is not listed as a separate page in `PRD.md` Section 4.2 (where it was grouped under Dashboard).
   - **Recommendation:** Keep `/images` (`MyImagesPage.jsx`) as designed—it cleanly separates full library management from Dashboard's "Recent Images".
3. **Editor AI Background Removal Options:**
   - `image_editor_workspace/screen.png` shows `Output Background` (`Transparent`, `White`, `Soft Gray`) and `Edge Feathering` (`2 px`) in the right inspector, whereas `PRD.md` Section 3.3 specifies transparent PNG output.
   - **Recommendation:** Support `Transparent` as the primary default (matching `PRD.md`), and either implement `White`/`Soft Gray` background fill via Cloudinary transformations or disable/mark them as coming soon if not supported in MVP.
4. **Landing Page AVIF Mention:**
   - `landing_page/screen.png` mentions `AVIF` in Step 1 ("Drag and drop any PNG, JPEG, WebP, or AVIF file"), whereas `PRD.md` Section 3.2 restricts **uploads** to JPEG, PNG, and WebP (with AVIF as an **export/output** format).
   - **Recommendation:** Update the Landing Page copy to match `PRD.md` (upload: JPEG, PNG, WebP; export: JPEG, PNG, WebP, AVIF).

---

*End of Design Analysis. Awaiting approval before starting frontend implementation.*
