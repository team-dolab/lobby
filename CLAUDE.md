# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Doneon (DO:LAB) is a Next.js web application for a NFC-based game check-in/check-out kiosk system. It runs on Android tablets via Chrome browser with Web NFC API support.

## Tech Stack

- Next.js 14 (App Router)
- React 18.3
- TypeScript 5.7+
- Tailwind CSS 3.4
- Zustand (state management)
- Framer Motion (animations)
- Supabase (database)
- Web NFC API
- IndexedDB (offline support)

## Common Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Project Structure

```
doneon/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main intro page
│   ├── globals.css        # Global styles
│   ├── checkin/           # Check-in flow pages
│   ├── checkout/          # Check-out flow pages
│   └── admin/             # Admin page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components
│   └── screens/          # Screen-specific components
├── lib/                   # Utility libraries
│   ├── supabase.ts       # Supabase client & API
│   ├── nfc.ts            # Web NFC wrapper
│   └── offline.ts        # IndexedDB offline support
├── store/                 # Zustand store
├── types/                 # TypeScript types
└── constants/             # App constants
```

## Environment Variables

Create `.env.local` with:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Key Features

- NFC card-based player identification (Web NFC API)
- Check-in flow: player type selection → code/name input → password → NFC tag
- Check-out flow: NFC tag → terminal animation → results → survey
- Offline support with IndexedDB sync queue
- Cyberpunk-themed UI with scanline effects
