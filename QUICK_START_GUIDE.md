# Quick Start Guide - Getting PlanIt Running

## The Issue: Dashboard Shows Nothing

Your dashboard is blank because the app needs to connect to a database to show your events. Here's how to fix it:

## Step-by-Step Setup

### ✅ Step 1: Create Database Connection File

Create a file named `.env.local` in your project root directory:

```bash
cd /Users/anushkajain/MyRepos/PlanIt/planit
touch .env.local
```

### ✅ Step 2: Add Your Database URL

Open the `.env.local` file in any text editor and add:

```
DATABASE_URL="your-neon-database-connection-string-here"
```

**Where to get this URL:**
1. Go to https://console.neon.tech/
2. Sign in (or create a free account)
3. Create a new project (if you don't have one)
4. Click on your project
5. Go to "Connection Details" or "Dashboard"
6. Copy the connection string (it looks like: `postgresql://username:password@host/database?sslmode=require`)

### ✅ Step 3: Set Up Your Database Tables

1. Go to your Neon SQL Editor (in the Neon console)
2. Copy the entire contents of `database-schema.sql`
3. Paste it into the SQL Editor
4. Click "Run" or press Cmd+Enter

This will create all the tables you need:
- `events` - Your events
- `guests` - Guest lists
- `tasks` - Tasks and todos
- `vendors` - Vendor management
- `budget_lines` - Budget tracking

### ✅ Step 4: Restart Your Development Server

Stop your current server (Ctrl+C in terminal) and restart:

```bash
npm run dev
```

### ✅ Step 5: Test the Connection

Visit: `http://localhost:3000/test-connection`

This will tell you if your database is properly connected.

### ✅ Step 6: Create Your First Event

1. Go to `http://localhost:3000`
2. Click "Create Event" button
3. Or navigate to the Events page from the sidebar
4. Fill in your event details
5. Save!

Now your dashboard will show your events! 🎉

---

## Troubleshooting

### Problem: "Cannot connect to database"

**Solution:**
- Check your `DATABASE_URL` is correct in `.env.local`
- Make sure there are no extra spaces or quotes around the URL
- Verify your Neon project is active (not paused)

### Problem: "Table does not exist"

**Solution:**
- Run the `database-schema.sql` file in Neon SQL Editor
- Make sure all tables were created successfully

### Problem: Dashboard still blank after setup

**Solution:**
- Hard refresh your browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
- Check browser console for errors (F12 → Console tab)
- Verify you created at least one event

### Problem: "Budget features not working"

**Solution:**
- Run the `database-migration-total-budget.sql` if you had an older database
- This adds the `total_budget` column to events table

---

## Verify Everything is Working

### ✅ Checklist:

- [ ] `.env.local` file exists with `DATABASE_URL`
- [ ] Database tables created (ran `database-schema.sql`)
- [ ] Dev server restarted
- [ ] Test connection page shows "Success"
- [ ] At least one event created
- [ ] Dashboard shows your events

---

## Quick Commands Reference

```bash
# Check if .env.local exists
ls -la | grep .env

# Start dev server
npm run dev

# Stop dev server
# Press Ctrl+C in terminal

# Open project in browser
open http://localhost:3000
```

---

## Example .env.local File

```
# Example - replace with your actual Neon URL
DATABASE_URL="postgresql://myuser:mypassword@ep-cool-name-12345.us-east-2.aws.neon.tech/mydb?sslmode=require"
```

⚠️ **Important:** Never commit `.env.local` to git! It's already in `.gitignore`.

---

## Need More Help?

1. Check `NEON_SETUP.md` for detailed Neon database setup
2. Check `TROUBLESHOOTING_BUDGET.md` for budget-specific issues
3. Look at browser console for error messages
4. Check terminal where `npm run dev` is running for backend errors

