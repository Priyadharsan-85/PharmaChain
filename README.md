# PharmaChain Dashboard

This is the Next.js frontend for PharmaChain, a medicine authenticity verification system.

## Setup

1. Copy `.env.local.template` to `.env.local`.
2. Fill in the environment variables with your Firebase Realtime Database credentials.
3. Run the development server:

```bash
npm run dev
```

## Environment Variables

For deployment (e.g. Vercel), ensure you set the following environment variables:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_DATABASE_URL`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
