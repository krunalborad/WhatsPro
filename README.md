# WhatsPro: WhatsApp Business Automation Platform

B2B SaaS for salons, restaurants, coaching institutes, real-estate agents and local retailers.

**Stack:** Next.js 14 (App Router, JavaScript) · Node.js + Route Handlers · PostgreSQL + Prisma · Redis + BullMQ + Node worker

## Features
- Dashboard: live stats, 30-day chart, message types, goals, AI insights, quick actions
- Shared inbox: live polling, unread/starred tabs, search, star, call/video icons
- Automated replies: keyword rules + first-message greeting + `{{name}}` personalisation
- AI FAQ assistant (Gemini) grounded on your business knowledge base
- AI reply suggestions for agents (sparkle button in the composer)
- Human agent handover: customer says "talk to human", the AI decides, or an agent replies (bot pauses)
- Appointment booking (rule-based and AI-detected) and order tracking (`track ORD1001`)
- Broadcast campaigns with consent: only opted-in contacts, optional tag filter, live progress
- Templates, contacts (opt-in toggle), analytics (busiest hours, automation share, handover rate)
- Dark mode, ⌘K customer search, responsive layout, JWT cookie auth, Meta webhook with signature check

## Architecture
```
WhatsApp Cloud API ──webhook──► /api/webhook/whatsapp ──► Postgres (message saved)
                                        │ enqueue
                                        ▼
                         Redis / BullMQ  wa-inbound ─► worker: rules → AI → fallback
                                         wa-outbound ◄─ worker sends via Graph API
                                         wa-campaign ─► worker fans out to opted-in contacts
```
The Next.js app never calls WhatsApp or Gemini while serving a request; the worker (`worker/index.js`) does, with retries and rate limiting.

## Quick start
```bash
npm install
docker compose up -d          # Postgres + Redis
cp .env.example .env          # already included as .env, edit as needed
npm run setup                 # prisma generate + db push + seed demo data
npm run dev:all               # web (http://localhost:3000) + worker together
```
Login: `rohan@styleaura.in` / `demo1234`

Run separately if you prefer: `npm run dev` and `npm run worker`.

## Try it without WhatsApp credentials (Demo mode)
Open **Inbox → Simulate customer message** and send "What are your bridal packages?". The message goes through BullMQ, the worker matches the rule and replies, and the auto-reply appears in the chat within seconds. Outbound messages are marked delivered locally.

## Going live
1. Create a Meta app with WhatsApp Cloud API; copy the **Phone number ID** and a **permanent access token**.
2. Settings → paste them in (or set `WHATSAPP_*` in `.env`).
3. In Meta's console set callback URL `https://YOUR-DOMAIN/api/webhook/whatsapp` and verify token = `WHATSAPP_VERIFY_TOKEN`; subscribe to `messages`. Set `WHATSAPP_APP_SECRET` to enable signature checking.
4. Add `GEMINI_API_KEY` for AI replies/insights.
5. Broadcasts outside the 24-hour window need Meta-approved message templates; this starter sends plain text, so add template-message sending in `worker/index.js` (`handleOutbound`) before messaging cold contacts at scale.

## Production notes
- Change `JWT_SECRET`; use `npm run build && npm start` and run `npm run worker` under a process manager (pm2, systemd, a second container).
- Billing is a stub (plan flag); add Razorpay/Stripe. Multi-user roles per business are a natural next step (the `User` model is ready).
- The inbox uses 2-3s polling. Swap in SSE/WebSocket + Redis pub/sub later.

## Project layout
```
prisma/            schema + seed
src/app/(app)/     dashboard, inbox, contacts, automations, campaigns, analytics, templates, settings
src/app/api/       route handlers (auth, conversations, contacts, webhook, ...)
src/components/    Dashboard, ChatPanel, charts (hand-written SVG), Sidebar, Topbar
src/lib/           prisma, queue, outbound, ingest, gemini, auth
worker/index.js    BullMQ workers: inbound, outbound, campaign
```
