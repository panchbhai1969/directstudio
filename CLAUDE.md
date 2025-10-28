# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 application for screen recording and video editing, deployed on AWS Amplify. The application provides browser-based screen recording, video editing capabilities, and integrates with multiple cloud services for processing and storage.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint

# Sync environment variables for Amplify
npm run sync-env
```

## High-Level Architecture

### Core Stack
- **Framework**: Next.js 15 with App Router
- **UI**: React 19, Tailwind CSS, Radix UI components
- **Authentication**: Supabase Auth
- **Database**: Supabase (PostgreSQL)
- **Storage**: AWS S3
- **Video Processing**: FFmpeg (browser-based), AWS MediaConvert
- **Payments**: Razorpay integration
- **Caching**: Upstash Redis

### Project Structure

```
/app              # Next.js App Router pages and API routes
  /api            # API endpoints for video processing, AI features, payments
  /(pages)        # Application pages (editor, dashboard, login, etc.)
/components       # React components
  /ui             # Reusable UI components (shadcn/ui)
  VideoEditor.tsx # Main video editor component
  Sidebar.tsx     # Editor sidebar with tools
/lib              # Utility functions and configurations
  /supabase       # Supabase client setup
  /effects        # Video effect processing (WebGL)
  s3.ts           # AWS S3 operations
/hooks            # Custom React hooks
/public           # Static assets
/supabase         # Database migrations
```

### Key Features & APIs

1. **Video Recording & Processing**
   - Browser-based screen recording
   - Video merging/concatenation (`/api/merge`, `/api/concatenate`)
   - Subtitle burning (`/api/burn-subtitles`)
   - HLS conversion (`/api/convert-to-hls`)

2. **AI Features**
   - Transcription via Deepgram (`/api/transcribe`)
   - Translation via Google Translate (`/api/translate`)
   - Image annotation and caching (`/api/annotate_images`)
   - Audio generation (`/api/generate-audio`)
   - Caption generation (`/api/generate-caption`)

3. **Storage & CDN**
   - Accelerated uploads to S3 (`/api/accelerated-upload-url`)
   - Pre-signed URLs for secure access (`/api/get-signed-upload-urls`)
   - Temporary download links (`/api/download-url`)

4. **Authentication & Authorization**
   - Supabase-based auth with middleware protection
   - Protected routes: `/editor`, `/dashboard`, `/profile`, `/protected`
   - Auth callback handling at `/auth/callback`

### Environment Configuration

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- AWS credentials for S3 and MediaConvert
- API keys for AI services (Deepgram, Google Cloud, OpenAI)
- Razorpay keys for payments
- Upstash Redis credentials

### Important Considerations

1. **Browser Compatibility**: Application requires Chrome browser for optimal performance
2. **Mobile Support**: Currently optimized for desktop/tablet screens only
3. **Video Processing**: Heavy video operations use FFmpeg in the browser via WebAssembly
4. **Authentication Flow**: Middleware automatically redirects unauthenticated users from protected routes to `/login`
5. **TypeScript**: Strict mode enabled with path aliases configured (`@/*` maps to root)