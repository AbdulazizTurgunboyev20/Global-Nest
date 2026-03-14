# GlobalNest – Deployment Guide

Production deployment options: **Vercel**, **Docker**, and generic Node.

---

## Environment variables

Set these in your hosting provider (Vercel, Docker, etc.):

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Random secret for session cookies (min 32 chars) |
| `NEXTAUTH_URL` | Yes | Full app URL, e.g. `https://globalnest.example.com` |
| `OPENAI_API_KEY` | No | OpenAI API key for AI listing generator and translations |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name for image uploads |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |

---

## 1. Vercel deployment

1. **Connect repo**  
   Import your Git repo in [Vercel](https://vercel.com).

2. **Database**  
   Use Vercel Postgres, Neon, or any hosted PostgreSQL. Set `DATABASE_URL` in Vercel → Project → Settings → Environment Variables.

3. **Build**  
   Framework: Next.js. Build command: `next build`. Output: default.

4. **Env vars**  
   Add `SESSION_SECRET`, `NEXTAUTH_URL`, and optionally `OPENAI_API_KEY`, Cloudinary vars.

5. **Deploy**  
   Push to main (or run deploy from dashboard). After first deploy, run migrations and seed from your machine or a one-off script:

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

   Use the same `DATABASE_URL` as in Vercel.

---

## 2. Docker deployment

### Build and run

```bash
# Build
docker build -t globalnest .

# Run (with env file)
docker run -p 3000:3000 --env-file .env globalnest
```

Or with docker-compose:

```yaml
# docker-compose.yml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env
    depends_on:
      - db
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: globalnest
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: globalnest
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```

Then:

```bash
docker compose up -d
# Run migrations once (from host or a one-off container)
docker compose exec app npx prisma migrate deploy
docker compose exec app npx prisma db seed
```

**Note:** The Dockerfile uses `output: "standalone"` in Next.js. The app runs with `node server.js` and does not run Prisma migrations automatically; run them as above.

---

## 3. Generic Node (VPS, VM)

1. **Install** Node 20+, PostgreSQL, and clone the repo.

2. **Env**  
   Copy `.env.example` to `.env` and set all required variables.

3. **Install and build**
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   ```

4. **Run**
   ```bash
   NODE_ENV=production npm run start
   ```
   Or use a process manager (PM2, systemd):

   ```bash
   pm2 start npm --name globalnest -- start
   ```

5. **Reverse proxy**  
   Put Nginx or Caddy in front of the app on port 3000 and set `NEXTAUTH_URL` to the public URL.

---

## Post-deploy checklist

- [ ] `DATABASE_URL` points to production PostgreSQL
- [ ] `NEXTAUTH_URL` is the exact public URL (no trailing slash)
- [ ] `SESSION_SECRET` is a long random string
- [ ] Migrations applied: `npx prisma migrate deploy`
- [ ] Optional: seed or create first admin user
- [ ] Optional: Configure Cloudinary and/or OpenAI for full features
