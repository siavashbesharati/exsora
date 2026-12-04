# Local development without Docker (Windows)

You already have **PostgreSQL 18** installed as a Windows service (`postgresql-x64-18`).

## 1. Create database and user (one time)

Open **pgAdmin** or PowerShell (replace `YOUR_POSTGRES_PASSWORD` with the password you set when installing Postgres):

```powershell
$env:PGPASSWORD = "YOUR_POSTGRES_PASSWORD"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -c "CREATE USER commerce WITH PASSWORD 'commerce';"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -c "CREATE DATABASE iranexpedia_commerce OWNER commerce;"
```

If the user or database already exists, you can skip the failing command.

**Simpler option:** use only the default `postgres` superuser in `.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@127.0.0.1:5432/iranexpedia_commerce
```

Create the database once:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -c "CREATE DATABASE iranexpedia_commerce;"
```

## 2. Configure `.env`

```powershell
cd D:\projects\mine\VPS\iranexpedia\AI-Powered-Commerce-Platform
copy .env.example .env
```

Edit `.env`:

| Variable | Local value |
|----------|-------------|
| `DATABASE_URL` | `postgresql://commerce:commerce@127.0.0.1:5432/iranexpedia_commerce` (or your postgres URL) |
| `APP_URL` | `http://localhost:3100` |
| `AUTH_SECRET` | any long random string |
| `SMS_IR_DEV_FALLBACK` | `true` (OTP prints in terminal) |
| `ZIBAL_MERCHANT` | `zibal` (sandbox) |
| `BOXAPI_DATA_TOKEN` | your BoxAPI Data API token (required for Instagram import) |

Default Postgres port is **5432**, not 5433 (5433 was only for Docker Compose).

## 3. Apply schema and run

```powershell
npm install
npm run db:push
npm run dev
```

Open [http://localhost:3100](http://localhost:3100).

Onboarding draft data (tenant, products, wizard step) is kept **30 days** in Postgres. The `ie_onboarding` cookie in the same browser resumes the last wizard step.

## 4. OTP in dev

With `SMS_IR_DEV_FALLBACK=true`, after **ارسال کد** on the phone step, the 6-digit code appears in the **terminal** where `npm run dev` is running (not in the browser).

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` on db:push | Service **postgresql-x64-18** must be **Running** (services.msc). |
| `password authentication failed` | Wrong password in `DATABASE_URL`. |
| `database does not exist` | Run `CREATE DATABASE iranexpedia_commerce;` as above. |
| Instagram step fails | Set `BOXAPI_DATA_TOKEN` in `.env`. |

Docker Compose is optional; you do not need it for local work.