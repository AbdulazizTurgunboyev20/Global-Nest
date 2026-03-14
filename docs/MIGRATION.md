# Migration: SQLite → PostgreSQL & New Features

This guide covers migrating from the original SQLite setup to the improved PostgreSQL schema and new features.

## 1. Database: SQLite → PostgreSQL

The schema is now **PostgreSQL-only** (enums, indexes, `mode: "insensitive"`).

### Steps

1. **Install PostgreSQL** (local or use a hosted service e.g. Neon, Supabase, Railway).

2. **Create a database** and set the connection URL:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   ```

3. **Remove old SQLite file** (optional backup first):
   ```bash
   # Backup
   cp prisma/dev.db prisma/dev.db.backup
   ```

4. **Generate Prisma Client and run migrations**:
   ```bash
   npx prisma generate
   npx prisma db push
   # Or use migrations for production:
   npx prisma migrate dev --name init_postgres
   ```

5. **Seed data**:
   ```bash
   npm run db:seed
   ```

### Schema changes summary

- **Provider**: `sqlite` → `postgresql`
- **Enums**: `Category`, `ReportStatus`, `NotificationType` (native PostgreSQL enums)
- **New models**: `ListingImage`, `Conversation`, `ConversationParticipant`, `Message`, `Report`, `Notification`
- **User**: added `bannedAt`
- **Listing**: `category` is now enum `Category`; legacy `images` (JSON string) kept; prefer `ListingImage` for new data
- **Indexes**: added on `User`, `Session`, `Listing`, `Favorite`, `Message`, `Report`, `Notification`

## 2. Environment variables

Add to `.env`:

```env
# Required
DATABASE_URL="postgresql://..."

# Optional: Cloud image upload (Cloudinary)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Existing
SESSION_SECRET=...
NEXTAUTH_URL=...
```

If Cloudinary is not set, uploads fall back to `public/uploads/`.

## 3. New dependencies

```bash
npm install zod
npm install cloudinary   # optional, for cloud upload
```

## 4. API and app changes

- **Listings GET**: `page` and `limit` (default 20); response includes `totalPages`, `total`
- **Listings POST**: category must be enum value (e.g. `HomeAppliances` not "Home Appliances"); validated with Zod
- **Auth**: Zod validation + rate limiting (in-memory) on login/register
- **New routes**: `/api/conversations`, `/api/conversations/[id]`, `/api/messages`, `/api/reports`, `/api/admin/reports`, `/api/admin/users`
- **Upload**: Uses `lib/upload.ts` (Cloudinary or local)

## 5. Frontend category handling

- **Display**: Use `ENUM_TO_CATEGORY_LABEL[category]` (e.g. `HomeAppliances` → "Home Appliances")
- **Forms**: Use `CATEGORY_TO_ENUM[label]` for submit (e.g. "Home Appliances" → `HomeAppliances`)

## 6. Data migration (optional)

If you have existing SQLite data to move:

1. Export listings (and users if needed) from SQLite (script or Prisma Studio).
2. After switching to PostgreSQL and running migrations, run a script that:
   - Creates users (with hashed passwords).
   - Creates listings with `category` set to the enum value (map "Home Appliances" → `HomeAppliances`).
   - Creates `ListingImage` records from existing `images` JSON if you want to normalize.

No automatic SQLite → PostgreSQL data migration script is included; implement as needed for your data size.
