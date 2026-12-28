# Wear Floral

Online shop for unstitched fabrics and King size bedsheets from Pakistani brands, with an admin dashboard. Customers order through WhatsApp and pay by EasyPaisa, JazzCash or bank transfer.

Live site: https://wearfloral.vercel.app

## Features

**Shop**
- Home page with brand collections, bedsheets and customer reviews
- Filters by category, brand and price, plus search and sorting
- Product pages with several photos and a WhatsApp enquiry link
- Guest checkout: the order is saved, then opens in WhatsApp with the details filled in
- Optional customer accounts with order history

**Admin (`/admin`)**
- Products and bedsheets, with photo upload and mark as sold
- Orders with status updates. Moving an order to Processing marks its pieces as sold
- Reviews, customers, inventory and revenue charts

## Tech stack

Next.js 14 (App Router), Tailwind CSS, shadcn/ui, Recharts and Supabase (database, auth, image storage).

## Run it locally

1. Set up a Supabase project by following [supabase/SETUP.md](supabase/SETUP.md).
2. Copy `.env.local.example` to `.env.local` and fill in your Supabase values.
3. Install and start:

```bash
npm install
npm run dev
```

The shop runs at http://localhost:3000 and the admin at http://localhost:3000/admin.

## Checks

```bash
npm test        # unit tests: filters, pricing, orders, validation, redirects
npm run lint
npm run build
```

## Deploy

Import the repo on [Vercel](https://vercel.com) and add the variables from `.env.local.example` to the project settings.

If the live site shows "We couldn't load our pieces", check that the Supabase project is running. Free projects are paused after a period without activity.
