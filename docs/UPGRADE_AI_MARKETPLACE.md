# Upgrade: AI-Powered Global Marketplace

This document describes the extension from the base GlobalNest app to the scalable AI-powered marketplace (100k+ users).

---

## 1. Database schema changes

**New / updated models:**

- **Listing**: added `latitude`, `longitude`, `tags` (JSON).
- **ListingTranslation**: `listingId`, `language`, `title`, `description` (one row per language).
- **ListingAnalytics**: `listingId`, `viewCount`, `contactClicks` (one row per listing).
- **Subscription**: `userId`, `plan` (FEATURED | BOOSTED | PREMIUM), `startsAt`, `endsAt`.
- **Payment**: `userId`, `amount`, `currency`, `status`, `stripePaymentId`, `metadata`.
- **Promotion**: `listingId`, `plan`, `startsAt`, `endsAt` (boosts a listing for a period).

**New enums:** `PlanType`, `PaymentStatus`.  
**NotificationType:** added `ListingApproval`, `AdminAction`.

**Migration steps:**

```bash
npx prisma generate
npx prisma migrate dev --name ai_marketplace
# Or in production:
npx prisma migrate deploy
```

---

## 2. New API routes

| Method | Route | Description |
|--------|--------|-------------|
| POST | /api/ai/generate-listing | Body: `{ shortDescription }`. Returns title, description, category, suggestedPrice, tags. |
| POST | /api/ai/translate-listing | Body: `{ listingId, languages? }`. Creates/updates ListingTranslation for each language. |
| GET | /api/listings/map | Query: minLat, maxLat, minLng, maxLng. Returns listings with coordinates. |
| POST | /api/listings/[id]/contact-click | Increments contactClicks for listing analytics. |
| GET | /api/notifications | Query: unreadOnly, limit. Returns notifications + unreadCount. |
| PATCH | /api/notifications | Body: `{ id? }`. Mark one or all as read. |
| GET | /api/subscriptions | Current user's subscriptions. |
| POST | /api/subscriptions | Body: `{ plan }`. Create subscription (FEATURED | BOOSTED | PREMIUM). |
| POST | /api/promotions | Body: `{ listingId, plan }`. Promote a listing. |

**Updated:**

- **GET /api/listings**: added query params `keyword`, `language`. When `language` is set, response includes translated title/description for that language. Keyword filters by title or description (case-insensitive).
- **POST /api/listings**: accepts `latitude`, `longitude`, `tags`; triggers background translation generation for all supported languages.
- **GET /api/listings/[id]**: records a view (ListingAnalytics) and returns `viewCount`, `contactClicks`.

---

## 3. New pages and UI

- **/map** – Map view of listings (Leaflet + OpenStreetMap). Listings must have `latitude` and `longitude` to appear.
- **/rent/[city]** – SEO page for “rent” in a city (metadata + JSON-LD).
- **/buy/[city]** – SEO page for “buy” in a city.
- **/jobs/[city]** – SEO page for “jobs/opportunities” in a city.
- **Nav**: “Map” link and **NotificationDropdown** (bell icon with unread count).

---

## 4. New lib modules

- **lib/ai.ts** – `generateListingFromPrompt(shortDescription)`, `translateText(title, description, targetLanguage)`. Uses OpenAI when `OPENAI_API_KEY` is set; otherwise mock fallback.
- **lib/languages.ts** – `SUPPORTED_LANGUAGES`, `LANGUAGE_CODES` (en, uz, ru, tr, ar, es, de, fr).
- **lib/translate-on-create.ts** – `generateTranslationsForListing(listingId)` (fire-and-forget after listing create).
- **lib/analytics.ts** – `recordListingView(listingId)`, `recordContactClick(listingId)`.
- **lib/notifications.ts** – `createNotification(userId, type, title, options?)`.

---

## 5. Performance and caching

- **Listings GET**: existing pagination (`page`, `limit`). Optional: add `Cache-Control` or use `unstable_cache` for public listing list.
- **Home page**: already uses `next: { revalidate: 60 }` for featured/latest.
- **Images**: Next.js Image with `remotePatterns` for Cloudinary; optimize and lazy load as before.
- **Database**: indexes on Listing (latitude, longitude), ListingTranslation (listingId, language), ListingAnalytics (listingId).

---

## 6. Optional: contact-click tracking

Call **POST /api/listings/[id]/contact-click** when the user clicks “Email seller” or “Message seller” so analytics reflect contact clicks. Wire this in the listing detail page for those buttons.

---

## 7. File structure (new/updated)

```
app/
  api/
    ai/
      generate-listing/route.ts   # NEW
      translate-listing/route.ts  # NEW
    listings/
      map/route.ts                # NEW
      [id]/
        contact-click/route.ts    # NEW
    notifications/route.ts        # NEW
    subscriptions/route.ts        # NEW
    promotions/route.ts           # NEW
  map/page.tsx                    # NEW
  rent/[city]/page.tsx            # NEW
  buy/[city]/page.tsx             # NEW
  jobs/[city]/page.tsx            # NEW
components/
  NotificationDropdown.tsx       # NEW
lib/
  ai.ts                           # NEW
  languages.ts                    # NEW
  translate-on-create.ts          # NEW
  analytics.ts                    # NEW
  notifications.ts                # NEW
docs/
  DEPLOYMENT.md                   # NEW
  UPGRADE_AI_MARKETPLACE.md       # NEW (this file)
Dockerfile                        # NEW
.env.example                      # UPDATED
next.config.js                    # UPDATED (output: 'standalone')
prisma/schema.prisma              # UPDATED
```

---

## 8. Environment variables (new)

- **OPENAI_API_KEY** (optional): Enables AI listing generation and auto-translation. If unset, generate-listing returns a simple mock; translations are not auto-created.
- See `.env.example` for Stripe placeholders (for future payment integration).

---

## 9. Dependencies added

- **leaflet**, **@types/leaflet** – Map page.
- **openai** (optional) – AI features when `OPENAI_API_KEY` is set.

Run `npm install` after pulling these changes.
