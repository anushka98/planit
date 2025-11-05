# Troubleshooting Budget Issues

## Can't Add Budget Categories?

If you're unable to add budget categories, here are the most common causes and solutions:

### 1. Database Not Set Up ✅

**Check if your database tables exist:**

Run this in your Neon SQL Editor to verify:
```sql
-- Check if budget_lines table exists
SELECT EXISTS (
   SELECT FROM information_schema.tables 
   WHERE table_name = 'budget_lines'
);

-- If it returns 'true', the table exists
-- If it returns 'false', you need to run the schema
```

**Solution:** Run the `database-schema.sql` file in your Neon SQL Editor to create all required tables.

### 2. Missing total_budget Column ✅

If you had an older version of the database:

```sql
-- Check if total_budget column exists
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'events' AND column_name = 'total_budget';
```

**Solution:** Run the `database-migration-total-budget.sql` file to add the missing column.

### 3. Database Connection Issues ✅

**Check your `.env.local` file has:**
```
DATABASE_URL="your-neon-database-url"
```

**Test the connection:**
- Navigate to `/test-connection` in your browser
- If it shows errors, your database URL might be incorrect

### 4. Event ID Not Valid ✅

Make sure you're on a valid event page:
- URL should look like: `/events/[some-uuid]/budget`
- If the event doesn't exist, budget operations will fail

### 5. Browser Console Errors ✅

**Open browser developer tools:**
1. Press F12 or right-click → Inspect
2. Go to the Console tab
3. Try adding a budget category
4. Check for any error messages

Common errors you might see:
- "Failed to fetch" → Database connection issue
- "eventId is required" → Navigation issue
- "Category, budgeted amount, and event ID are required" → Form validation issue

### 6. Form Validation ✅

Make sure you're filling in:
- **Category**: Required, must not be empty
- **Budgeted Amount**: Required, must be a number
- **Amount Spent**: Optional, defaults to 0

### 7. Network Tab Check ✅

In browser dev tools:
1. Go to Network tab
2. Try adding a budget
3. Look for failed requests (red color)
4. Click on the failed request to see details

## Quick Fix Steps

### Step 1: Verify Database Schema
```sql
-- Run in Neon SQL Editor
\dt
-- This lists all tables. You should see:
-- events, guests, tasks, vendors, budget_lines
```

### Step 2: Check Column Structure
```sql
-- Verify events table has total_budget
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'events';

-- Verify budget_lines table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'budget_lines';
```

### Step 3: Test Basic Insert
```sql
-- Manually test if you can insert a budget line
-- Replace <your-event-id> with an actual event ID
INSERT INTO budget_lines (category, budgeted, spent, event_id)
VALUES ('Test Category', 100.00, 0, '<your-event-id>')
RETURNING *;
```

If this works, the database is fine and the issue is in the frontend/backend connection.

### Step 4: Check Server Logs

If running locally:
```bash
# Look at the terminal where you ran npm run dev
# Any errors will show up there
```

## Still Not Working?

### Enable Debug Mode

Add this to your `src/app/events/[eventId]/budget/page.tsx` temporarily:

```typescript
// In the handleAddBudgetLine function, add:
console.log("Event ID:", eventId);
console.log("Form Data:", {
  category: formData.get("category"),
  budgeted: formData.get("budgeted"),
  spent: formData.get("spent"),
});
console.log("Result:", result);
```

This will help you see exactly what's being sent and what response you're getting.

## Error Messages and Solutions

### "Category, budgeted amount, and event ID are required"
- **Cause**: Form data not being sent properly
- **Solution**: Make sure all form fields have correct `name` attributes

### "Failed to add budget line"
- **Cause**: Database connection or SQL error
- **Solution**: Check database connection and table structure

### "Event not found"
- **Cause**: Invalid event ID in URL
- **Solution**: Navigate from events list to ensure valid event ID

### No error message, but nothing happens
- **Cause**: Silent failure, check browser console
- **Solution**: Open browser dev tools console tab and look for errors

## Contact Information

If none of these solutions work:
1. Check the browser console (F12 → Console tab)
2. Check the terminal/server logs
3. Copy any error messages
4. Verify your database URL is correct
5. Make sure you ran the database schema file

