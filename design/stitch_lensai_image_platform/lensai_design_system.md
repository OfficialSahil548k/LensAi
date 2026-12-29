---
name: "LensAI"
description: "A precision-crafted, minimal SaaS design system for AI-powered image editing and optimization, inspired by Linear, Raycast, and Framer."
---

## Overview

LensAI is an intelligent, web-based image editing and optimization workspace built for content creators, social media managers, freelancers, e-commerce sellers, and small businesses. The interface embodies **Functional Minimalism**—combining generous negative space, crisp 1px structural borders, and high-contrast typographic hierarchy so the user's imagery remains the undisputed focal point.

Every surface is calm, deliberate, and free of decorative noise. We avoid heavy glassmorphism, loud multi-stop gradients, and crowded dashboard chrome in favor of razor-sharp alignment, subtle elevation, and immediate tactile feedback.

## Colors

The palette anchors on a restrained, trustworthy light-mode canvas (`#F8F9FC`) and pure white work surfaces (`#FFFFFF`), punctuated by a focused **Deep Indigo** (`#6655E8`) primary action color and **Soft Lavender** (`#EEEAFE`) active highlights.

- **Primary (`#6655E8`):** Reserved for primary CTAs, active tool indicators, and AI-powered actions. Clears WCAG AA (5.21:1) with pure white foreground text.
- **Secondary (`#EEEAFE`):** Soft Lavender used for active navigation pills, selected tool states, and subtle badge containers paired with deep indigo/charcoal text.
- **Surfaces & Neutrals:** Near-white (`#F8F9FC`) app background, crisp white (`#FFFFFF`) elevated cards and panels, `#E7E9F0` 1px hairline borders, `#171923` dark charcoal primary text, and `#777C8B` muted gray secondary text (with `#595E6C` for small accessible labels).
- **Status Colors:** Green (`#00885D`) for completed processing and credit confirmations; Soft Red (`#E11D48`) for destructive actions and error states.

```yaml
colors:
  primary: "#6655E8"
  on-primary: "#FFFFFF"
  primary-hover: "#5745D9"
  primary-active: "#3F26C1"
  secondary: "#EEEAFE"
  on-secondary: "#2800A0"
  background: "#F8F9FC"
  on-background: "#171923"
  surface: "#FFFFFF"
  on-surface: "#171923"
  surface-subtle: "#F3F4F8"
  surface-muted: "#EDF0FF"
  on-surface-variant: "#595E6C"
  muted-gray: "#777C8B"
  border: "#E7E9F0"
  border-strong: "#C1C6D7"
  canvas-checker-light: "#FFFFFF"
  canvas-checker-dark: "#EEF0F6"
  success: "#00885D"
  on-success: "#060606"
  success-container: "#BEFFDB"
  on-success-container: "#002113"
  error: "#E11D48"
  on-error: "#FFFFFF"
  error-container: "#FFEDEC"
  on-error-container: "#68001A"
  warning: "#B65F0E"
  warning-container: "#FFEDE4"
  on-warning-container: "#301400"
```

## Typography

LensAI uses **Inter** across all display, headline, title, body, and label roles for its clean geometric proportions, tall x-height, and exceptional legibility at small UI sizes. **Geist Mono** serves as the monospace companion for image dimensions, zoom percentages, file sizes, credit counts, and keyboard shortcuts (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.96px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.64px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.56px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.33px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.18px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Fixed-Sidebar + Fluid Workspace** architecture on desktop (`>=1024px`), transitioning to a collapsible rail on tablet (`768px–1023px`) and a slide-out navigation drawer on mobile (`<768px`).

Inside the **Image Editor Workspace**, the layout prioritizes maximum canvas real estate: a compact `56px` top toolbar, a `260px` left editing tools rail, a fluid center checkerboard canvas, and a `288px` right tool-settings inspector. All spacing adheres strictly to a **4px / 8px base rhythm**.

```yaml
spacing:
  gutter-2xs: 4px
  gutter-xs: 8px
  gutter-sm: 12px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is communicated primarily through **1px crisp hairline borders** (`#E7E9F0`) and subtle tonal contrast between the `#F8F9FC` canvas and `#FFFFFF` work panels. Shadows are kept ultra-light and diffused (`0 1px 2px rgba(23, 25, 35, 0.04)` for cards and toolbars; `0 12px 32px rgba(23, 25, 35, 0.08)` for floating modals, dropdowns, and the centered image preview frame). Never combine heavy drop shadows with thick borders.

## Shapes

Corner radii are crisp, modern, and consistent across all interactive and containment elements. Inner elements step down cleanly from their parent container radius.

```yaml
rounded:
  xs: 4px
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is immediate, crisp, and restrained. Micro-interactions (button hovers, slider thumbs, toggle switches, tool selection) resolve within `120ms`. Panel drawers and modals enter with a smooth deceleration curve (`200ms`) and exit slightly faster (`140ms`). Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Crisp, helpful, and confident—like a senior creative tool. Direct instructions without fluff or hype.
- **Capitalisation:** Sentence case for headings, labels, tooltips, and descriptions; concise Title Case or verb-first phrases for primary actions (`Remove Background`, `Download Image`, `Upload Image`, `Apply Changes`).
- **Terminology:** Always use `credits` (not "tokens" or "coins"), `Image Editor` (not "studio"), `My Images` (not "gallery"), and `Editing History` (not "audit log").
- **Numbers & units:** Format dimensions as `1920 × 1080 px`, file sizes as `1.4 MB` or `420 KB`, zoom as `100%`, and credit costs explicitly (`5 credits`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
