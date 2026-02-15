# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A single-page interactive presentation demonstrating "CreateMate" — an AI-guided onboarding concept for first-time Canva users. Built with vanilla HTML, CSS, and JavaScript. No build tools, frameworks, or dependencies.

## Development

Open `index.html` directly in a browser — no server or build step required.

```bash
open index.html
```

## Architecture

### Slide System

- **8 slides** as `<section class="slide slide-N">` elements in `index.html`
- **Desktop mode** (>768px): Slides are `position: fixed`, only `.active` is visible. Navigation via arrow keys, buttons, swipe, or `go(n)` calls.
- **Mobile mode** (≤768px): All slides are `position: relative` and scrollable. `go(n)` uses `scrollIntoView()`. Nav bar is hidden.
- `handleResize()` in `main.js` switches between modes dynamically.

### Interactive Prototype (Slide 5)

The core feature — a mock Canva editor with a 6-step AI chat walkthrough (birthday card flow).

- **Step definitions**: `onboardingSteps` array in `main.js` — each step has `messages`, `actions`, `setup()`, and `onAction()` callbacks
- **Template variants**: `templateVariants` array cycles designs when "Show more templates" is clicked
- **Visual states**: Toolbar items use `.lit`/`.highlighted` classes; template preview uses `.highlight`, `.swapped`, `.branded`, `.exported`
- **Mobile prototype**: Toolbar becomes horizontal, properties panel hidden, chat is full-width below editor. IntersectionObserver auto-initializes when scrolled into view.

### File Roles

| File | Purpose |
|------|---------|
| `index.html` | All slide markup, inline SVG logo |
| `css/styles.css` | All styling — organized in labeled sections, single breakpoint at 768px |
| `js/main.js` | Navigation, prototype logic, confetti animation |
| `images/` | Unsplash photos for template preview (balloons, cake, confetti, party) |
| `me copy.jpg` | Presenter photo for closing slide |

### Key CSS Patterns

- **CSS variables** in `:root`: `--purple`, `--blue`, `--teal`, `--bg-dark`, `--bg-card`
- **Staggered animations**: Classes `d1`–`d5` add incremental `animation-delay` for cascade reveals
- **State classes**: `.active`, `.lit`, `.highlighted`, `.branded`, `.swapped`, `.exported`, `.done`
- Slides use `align-items: flex-start` with `margin: auto 0` on `.slide-content` to center short slides while allowing tall slides to scroll

### Key JS Patterns

- `go(n)` is the single navigation function — handles both desktop (class toggle) and mobile (scroll)
- `isMobile()` checks `window.innerWidth <= 768`
- Prototype chat uses `setTimeout` chains for natural typing delays
- `scrollChat()` auto-scrolls chat body and on mobile scrolls the chat element into view
