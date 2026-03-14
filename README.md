# GlobalNest

A full-stack marketplace for people living abroad who want to buy and sell used household items and furniture when moving between countries.

## Tech stack

- **Next.js 14** (App Router, React, API routes)
- **PostgreSQL** with **Prisma** ORM (production-ready schema with enums and indexes)
- **Tailwind CSS** for UI
- **Token-based auth** (session cookies, bcrypt, rate limiting)
- **Zod** for request validation
- **Cloud image upload** (Cloudinary with local fallback)

## Features

- **User auth**: Register, login, profile; bcrypt hashing; rate limiting on auth routes
- **Listings**: Create with title, description, price, category (enum), country, city, photos; pagination and filters
- **Categories**: Furniture, Electronics, Kitchen, Home Appliances, Decorations, Other
- **Marketplace**: Home (featured + latest), Search with filters and pagination (page, limit)
- **Listing detail**: Image gallery, description, seller info, Message seller, Email, Report, Favorites
- **Messaging**: Conversations per listing; `/messages` and `/messages/[id]` pages
- **Reports**: Users can report listings; admin can review at `/admin/reports`
- **Favorites**: Save and view saved listings
- **Admin**: Deactivate/feature listings; view reports; ban users (`/admin`, `/admin/reports`, `/admin/users`)
- **Mobile**: Responsive layout, card-style listings, bottom navigation

## Project structure

```
├── app/
│   ├── api/
│   │   ├── auth/            # register, login, logout, me (Zod + rate limit)
│   │   ├── listings/        # list (paginated), create, [id], mine
│   │   ├── upload/          # image upload (Cloudinary or local)
│   │   ├── favorites/       # list, add, remove, check
│   │   ├── conversations/  # list, create, [id]
│   │   ├── messages/       # list by conversationId, send
│   │   ├── reports/         # create report
│   │   └── admin/           # listings, reports, users (ban)
│   ├── listing/[id]/        # Detail, message seller, report
│   ├── post/                # Post new listing
│   ├── search/              # Search, filters, pagination
│   ├── messages/            # Inbox
│   ├── messages/[id]/       # Conversation thread
│   ├── favorites/
│   ├── profile/
│   ├── admin/               # Listings moderation
│   ├── admin/reports/       # Reports queue
│   ├── admin/users/         # User list, ban
│   ├── login/, register/
│   └── ...
├── components/
│   ├── Nav.tsx
│   ├── BottomNav.tsx
│   ├── ListingCard.tsx
│   ├── ListingCardSkeleton.tsx
│   └── PlaceholderImage.tsx
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── constants.ts         # CATEGORIES, COUNTRIES, enum maps
│   ├── utils.ts
│   ├── url.ts
│   ├── validations.ts      # Zod schemas
│   ├── rate-limit.ts       # Auth rate limiting
│   └── upload.ts            # Cloudinary / local upload
├── prisma/
│   ├── schema.prisma       # PostgreSQL, enums, indexes
│   └── seed.ts             # 50 listings, 10 users
├── docs/
│   └── MIGRATION.md        # SQLite → PostgreSQL migration
└── ...
```

## Database schema (PostgreSQL)

- **User**: id, email, password, name, avatar, isAdmin, **bannedAt**, timestamps
- **Session**: id, userId, token, expiresAt
- **Listing**: id, title, description, price, **category (enum)**, country, city, images (legacy JSON), isFeatured, isActive, userId
- **ListingImage**: id, url, order, listingId (normalized images)
- **Favorite**: userId, listingId
- **Conversation**: id, listingId; **ConversationParticipant**; **Message**: body, senderId, readAt
- **Report**: listingId, reporterId, reason, details, status (enum), reviewedBy, reviewedAt
- **Notification**: userId, type, title, body, link, readAt

See `prisma/schema.prisma` for full schema and indexes.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL URL, e.g. `postgresql://user:pass@host:5432/db` |
| `SESSION_SECRET` | Yes | Secret for session/cookies |
| `NEXTAUTH_URL` | Yes | App URL, e.g. `http://localhost:3000` |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name (uploads use cloud) |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |

If Cloudinary vars are not set, images are stored in `public/uploads/`.

## API routes (summary)

| Method | Route | Description |
|--------|--------|-------------|
| POST | /api/auth/register | Register (Zod, rate limit) |
| POST | /api/auth/login | Login (Zod, rate limit) |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Current user |
| GET | /api/listings | List with ?page=1&limit=20&country&city&category&minPrice&maxPrice&featured&latest |
| POST | /api/listings | Create (Zod) |
| GET | /api/listings/mine | Current user's listings |
| GET | /api/listings/[id] | One listing (with imageUrls) |
| PATCH / DELETE | /api/listings/[id] | Update / soft-delete |
| POST | /api/upload | Upload image (Cloudinary or local) |
| GET / POST / DELETE | /api/favorites | List, add, remove |
| GET | /api/favorites/check?listingId= | Is favorited |
| GET / POST | /api/conversations | List conversations, create (body: listingId) |
| GET | /api/conversations/[id] | One conversation |
| GET | /api/messages?conversationId= | Messages in conversation |
| POST | /api/messages | Send (body: conversationId, body) |
| POST | /api/reports | Create report (body: listingId, reason, details?) |
| GET | /api/admin/listings | All listings (?includeInactive=true) |
| PATCH / DELETE | /api/admin/listings/[id] | Feature/deactivate |
| GET | /api/admin/reports | All reports |
| PATCH | /api/admin/reports/[id] | Update status (body: status) |
| GET | /api/admin/users | All users |
| PATCH | /api/admin/users/[id] | Ban/unban (body: banned: true/false) |

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set at least:

   ```
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
   SESSION_SECRET="your-secret"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Database**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Seed accounts

- **Admin**: `admin@globalnest.com` / `password123`
- **Users**: `sarah@example.com` … `emma@example.com` / `password123`

## Migration from SQLite

If you were on the previous SQLite setup, see **[docs/MIGRATION.md](docs/MIGRATION.md)** for:

- Switching to PostgreSQL
- New env vars and dependencies
- Schema and API changes

## Deployment

- Set `DATABASE_URL` to your production PostgreSQL instance.
- Set `NEXTAUTH_URL` to your production URL.
- Optionally set Cloudinary vars for production image uploads.
- Build: `npm run build`
- Start: `npm run start`
- For Replit: use a PostgreSQL add-on or external DB; set secrets and run `prisma db push` and `npm run db:seed` as needed.

## License

MIT.
