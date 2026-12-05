# Pin Line

Pin Line is a warm card desk for short lines. An admin writes each sentence. A member may pin one line per calendar day. A second pin on the same day replaces the first and still counts as one day. The `PIN_COUNT` job files how many days this week have a pin when the `pinEnabled` flag is on.

The lines are the admin's words, stored as typed. The app does not generate a script and does not claim a mental-health result.

Website: https://imrandev.bd

## Features

- **Lines the house wrote.** An admin types each sentence. Staff may add lines. The board never drafts a replacement paragraph for you.
- **One pin each calendar day.** A member pins one line to a date. The database keeps a single row for that person and that day.
- **A second pin replaces the first.** Pinning again on the same day swaps the sentence. The day still counts once when PIN_COUNT files the week.
- **A filed count of days.** PIN_COUNT stores how many days this Monday-start week have a pin. Last week stays out of this file.
- **The pinEnabled flag.** When pinEnabled is off, the job refuses to file a number. The pins remain. Nothing is invented in their place.
- **A CSV of the board.** Download dates and lines, or the filed week counts. The file is a record, not a score.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Roles are ADMIN, STAFF, and USER. There is no Redis, email delivery, checkout, file upload, or live model.

## Setup

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Copy `.env` if you move the app. `DATABASE_URL` points at the SQLite file, and `JWT_SECRET` must be at least 32 characters.

## Jobs

Saving or replacing a pin queues `PIN_COUNT` for that member and that Monday week. The job counts the dates that have a pin. It files that whole number when `pinEnabled` is true. When the flag is false, the job stops and writes no number.

Run due jobs from the admin button, or from the server:

```bash
npm run jobs
```

Both paths use the same runner.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@pinline.test | Admin12345! |
| STAFF | staff@pinline.test | Staff12345! |
| USER | user@pinline.test | User12345! |

Staff may add lines, pin for members, and run the job. Server actions refuse staff attempts to edit roles or delete users.

The seed board has five house lines. Nora Pell has pins on three different days this week. The first of those days was pinned twice, so the second line replaced the first and the day still counts once. A pin from last week stays on the board and stays out of this file. The filed count is 3.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
