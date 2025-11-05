# Neon Database Setup Guide

This guide will help you connect your PlanIt application to Neon Postgres using the Neon serverless driver.

## Prerequisites

- A Neon account (sign up at https://neon.tech)
- Vercel account (optional, for deployment)
- Node.js and npm installed

## Step 1: Get Your Neon Connection String

### Option A: From Neon Console

1. Log in to your Neon dashboard at https://console.neon.tech
2. Select or create a project
3. Go to the **Dashboard** and find **Connection Details**
4. Copy your connection string (it looks like):
   ```
   postgresql://username:password@ep-cool-darkness-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Option B: Via Vercel Integration (Recommended)

1. In your Vercel project dashboard, go to the **Storage** tab
2. Click **Create Database** → **Postgres** → **Connect Neon**
3. Follow the prompts to connect your Neon account
4. The environment variables will be automatically added to your Vercel project

## Step 2: Set Up Local Environment Variables

If you're using Vercel integration, pull the environment variables locally:

```bash
vercel env pull .env.development.local
```

Or create `.env.development.local` manually:

```bash
DATABASE_URL="postgresql://username:password@ep-cool-darkness-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

**Important:** Replace with your actual Neon connection string!

## Step 3: Create Database Tables

1. Open the **Neon SQL Editor** in your Neon Console
   - Or access it from Vercel: Storage tab → Open in Neon Console

2. Copy and run the entire contents of `database-schema.sql` file

3. This will create all the tables:
   - `events` - Event information
   - `guests` - Guest list with RSVP tracking
   - `tasks` - To-do items
   - `vendors` - Vendor contacts and payments
   - `budget_lines` - Budget categories and spending

## Step 4: Verify the Connection

Run your application locally:

```bash
npm run dev
```

Navigate to http://localhost:3000

## Project Structure

### Database Files

- `database-schema.sql` - Complete database schema (run this in Neon SQL Editor)
- `src/lib/db.ts` - Database connection and query helpers using Neon serverless driver
- `src/app/actions/` - Server Actions for CRUD operations

### Usage Example

The database utility in `src/lib/db.ts` provides type-safe query methods:

```typescript
import { db } from '@/lib/db';

// Get all guests for an event
const guests = await db.getGuestsByEvent(eventId);

// Create a new guest
const guest = await db.createGuest({
  name: "John Doe",
  email: "john@example.com",
  rsvp: "pending",
  eventId: eventId
});

// Update RSVP status
await db.updateGuestRSVP(guestId, "confirmed");
```

## Server Actions

Server Actions are available in the `src/app/actions/` directory:

### Guest Actions (`guest-actions.ts`)
- `addGuest(formData)` - Add a new guest
- `updateGuestRSVP(guestId, rsvp)` - Update RSVP status
- `getGuestsForEvent(eventId)` - Get all guests for an event

### Task Actions (`task-actions.ts`)
- `addTask(formData)` - Add a new task
- `updateTaskStatus(taskId, status)` - Update task status
- `getTasksForEvent(eventId)` - Get all tasks for an event

### Using Server Actions in Components

```tsx
"use client";

import { addGuest } from "@/app/actions/guest-actions";

export default function GuestForm({ eventId }: { eventId: string }) {
  return (
    <form action={addGuest}>
      <input type="hidden" name="eventId" value={eventId} />
      <input type="text" name="name" placeholder="Guest name" required />
      <input type="email" name="email" placeholder="Email" required />
      <select name="rsvp">
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="declined">Declined</option>
      </select>
      <button type="submit">Add Guest</button>
    </form>
  );
}
```

## Inserting Sample Data

After running the schema, the SQL file will insert one sample event. To add sample guests, tasks, vendors, and budget lines:

1. Query for the event ID:
   ```sql
   SELECT id FROM events LIMIT 1;
   ```

2. Copy the UUID returned

3. Uncomment the sample data section in `database-schema.sql`

4. Replace `<event_id>` with your actual event UUID

5. Run the INSERT statements in Neon SQL Editor

## Database Schema Overview

### Events Table
- Primary entity - all other tables reference an event
- Fields: name, type, date, time, venue, description

### Guests Table
- Guest information with RSVP tracking
- Foreign key: `event_id` references `events(id)`
- RSVP values: 'confirmed', 'pending', 'declined'

### Tasks Table
- Task management with status and priority
- Foreign key: `event_id` references `events(id)`
- Status: 'todo', 'in-progress', 'completed'
- Priority: 'low', 'medium', 'high'

### Vendors Table
- Vendor contact and payment tracking
- Foreign key: `event_id` references `events(id)`
- Status: 'paid', 'partial', 'pending'

### Budget Lines Table
- Budget categories with budgeted vs. spent amounts
- Foreign key: `event_id` references `events(id)`

## Advantages of Neon Serverless Driver

✅ **Serverless-optimized** - Works great with Vercel, Netlify, etc.
✅ **Connection pooling** - Automatically handled
✅ **Low latency** - Optimized for edge functions
✅ **HTTP-based** - Works in edge runtimes
✅ **Auto-scaling** - Scales with your traffic

## Troubleshooting

### Connection Issues

If you get connection errors:
1. Verify your `DATABASE_URL` is correct
2. Check that your Neon project is not paused
3. Ensure `?sslmode=require` is in your connection string
4. Try running `vercel env pull` again

### SQL Syntax Errors

- Make sure you're running PostgreSQL-compatible SQL
- UUID extension must be enabled: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`
- Check that all foreign key references are valid

### Type Errors

The database utility uses TypeScript for type safety. If you see type errors:
- Check that the types match your database schema
- Update the type definitions in `src/lib/types.ts` if needed

## Next Steps

1. **Create API Routes** - Convert existing components to use database
2. **Add Authentication** - Integrate user auth (Clerk, NextAuth, etc.)
3. **Multi-event Support** - Update UI to support multiple events per user
4. **Real-time Updates** - Consider adding real-time subscriptions
5. **Deploy to Vercel** - Push your changes and deploy!

## Useful Commands

```bash
# Run development server
npm run dev

# Deploy to Vercel (if using Vercel)
vercel

# Pull latest env vars from Vercel
vercel env pull .env.development.local
```

## Security Best Practices

- ✅ Never commit `.env` or `.env.development.local` files
- ✅ Use environment variables in production
- ✅ Always use parameterized queries (Neon driver does this automatically)
- ✅ Enable Row Level Security (RLS) in Neon for multi-tenant apps
- ✅ Use connection pooling (built-in with Neon)

## Additional Resources

- [Neon Documentation](https://neon.tech/docs)
- [Neon Serverless Driver](https://neon.tech/docs/serverless/serverless-driver)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [Vercel Postgres Guide](https://vercel.com/docs/storage/vercel-postgres)

