# Event-Based Routing Guide

## Overview

PlanIt now uses event-scoped routing where each event has its own unique endpoint and dedicated pages. This allows users to manage multiple events simultaneously while keeping all data organized.

## URL Structure

### Main Event Routes

```
/events                           → List all events
/events/[eventId]                 → Event dashboard (overview)
/events/[eventId]/guests          → Guest management
/events/[eventId]/tasks           → Task management
/events/[eventId]/vendors         → Vendor management
/events/[eventId]/budget          → Budget tracking
```

### Test & API Routes

```
/test-connection                  → Database connection test page
/api/events                       → GET all events
/api/events/[eventId]             → GET specific event
/api/test-db                      → Test database connection
```

## Features by Page

### 1. `/events` - Events List
**What it does:**
- Displays all events in a beautiful grid layout
- Shows event details (name, type, date, venue)
- Create new events with a dialog form

**Features:**
- ✅ Mobile responsive grid (1 col mobile → 3 col desktop)
- ✅ Empty state when no events exist
- ✅ Search functionality ready to add
- ✅ One-click navigation to event dashboard

**Database queries:**
- Fetches all events from `events` table
- Uses Server Actions for creating events

---

### 2. `/events/[eventId]` - Event Dashboard
**What it does:**
- Overview page for a specific event
- Shows event details and quick stats
- Provides quick action cards to navigate

**Features:**
- ✅ Event information header (name, date, time, venue)
- ✅ Stats cards (Guests, Tasks, Vendors, Budget)
- ✅ Quick action cards for navigation
- ✅ Event-specific sidebar with navigation

**Database queries:**
- Event details from `events` table
- Guest count and confirmed count from `guests` table
- Task count and completed count from `tasks` table

---

### 3. `/events/[eventId]/guests` - Guest Management
**What it does:**
- Manage guest list and RSVPs
- Add new guests
- Update RSVP status

**Features:**
- ✅ Stats cards (Total, Confirmed, Pending, Declined)
- ✅ Search guests by name or email
- ✅ Add guest dialog with full form
- ✅ Update RSVP status inline
- ✅ Responsive table (hides columns on mobile)

**Form fields:**
- Name, Email, Phone
- RSVP Status (pending/confirmed/declined)
- Plus One (checkbox)
- Dietary restrictions

**Database queries:**
- `getGuestsForEvent(eventId)` - Fetch all guests
- `addGuest(formData)` - Add new guest
- `updateGuestRSVP(guestId, rsvp)` - Update RSVP

---

### 4. `/events/[eventId]/tasks` - Task Management
**What it does:**
- Track to-do items for the event
- Manage task status and priorities
- Assign tasks to team members

**Features:**
- ✅ Stats cards (Total, To Do, In Progress, Completed)
- ✅ Filter by status (All, To Do, In Progress, Completed)
- ✅ Add task dialog with full form
- ✅ Update task status inline
- ✅ Card-based layout (better for mobile)

**Form fields:**
- Title, Description
- Assignee, Due Date
- Status (todo/in-progress/completed)
- Priority (low/medium/high)

**Database queries:**
- `getTasksForEvent(eventId)` - Fetch all tasks
- `addTask(formData)` - Add new task
- `updateTaskStatus(taskId, status)` - Update status

---

### 5. `/events/[eventId]/vendors` - Vendor Management
**What it does:**
- Manage vendor contacts
- Track payments and due dates
- Monitor vendor status

**Features:**
- ✅ Stats cards (Total Budget, Total Paid, Remaining)
- ✅ Add vendor dialog with full form
- ✅ Payment tracking (paid/partial/pending badges)
- ✅ Responsive table

**Form fields:**
- Name, Category
- Contact Phone, Email
- Total Cost, Amount Paid
- Due Date

**Database queries:**
- `getVendorsForEvent(eventId)` - Fetch all vendors
- `addVendor(formData)` - Add new vendor
- Auto-calculates status based on payment

---

### 6. `/events/[eventId]/budget` - Budget Tracking
**What it does:**
- Track budget by category
- Monitor spending vs. budget
- Visual progress indicators

**Features:**
- ✅ Summary cards (Total Budget, Total Spent, Remaining, % Used)
- ✅ Overall progress bar
- ✅ Per-category breakdown with progress bars
- ✅ Color-coded warnings (red if over budget)
- ✅ Add budget category dialog

**Form fields:**
- Category name
- Budgeted amount
- Amount spent

**Database queries:**
- `getBudgetLinesForEvent(eventId)` - Fetch all budget lines
- `addBudgetLine(formData)` - Add new category
- Calculates totals and percentages client-side

---

## Navigation

### EventSidebar Component
Custom sidebar for event-scoped pages:
- Shows event name at the top
- "Back to All Events" link
- Navigation to Dashboard, Guests, Tasks, Vendors, Budget
- Mobile responsive with hamburger menu

### Header Component
- Dark mode toggle
- Hamburger menu for mobile sidebar
- Consistent across all pages

---

## Database Schema

All pages interact with the Neon Postgres database:

### Tables
- `events` - Event information
- `guests` - Guest list (linked to events)
- `tasks` - To-do items (linked to events)
- `vendors` - Vendor contacts (linked to events)
- `budget_lines` - Budget categories (linked to events)

### Relationships
- All tables have `event_id` foreign key
- Cascade delete (deleting event deletes all related data)
- Indexed for performance

---

## Server Actions

All CRUD operations use Next.js Server Actions:

### Event Actions (`src/app/actions/event-actions.ts`)
- `createEvent(formData)`
- `getEvents()`
- `getEventById(eventId)`

### Guest Actions (`src/app/actions/guest-actions.ts`)
- `addGuest(formData)`
- `updateGuestRSVP(guestId, rsvp)`
- `getGuestsForEvent(eventId)`

### Task Actions (`src/app/actions/task-actions.ts`)
- `addTask(formData)`
- `updateTaskStatus(taskId, status)`
- `getTasksForEvent(eventId)`

### Vendor Actions (`src/app/actions/vendor-actions.ts`)
- `addVendor(formData)`
- `updateVendorPayment(vendorId, paid, eventId)`
- `getVendorsForEvent(eventId)`

### Budget Actions (`src/app/actions/budget-actions.ts`)
- `addBudgetLine(formData)`
- `updateBudgetLineSpent(budgetLineId, spent, eventId)`
- `getBudgetLinesForEvent(eventId)`

---

## Mobile Responsiveness

All pages are fully responsive:

### Breakpoints
- Mobile: < 768px (single column, stacked layout)
- Tablet: 768px - 1024px (2 columns)
- Desktop: > 1024px (3-4 columns)

### Mobile Features
- ✅ Hamburger menu for sidebar
- ✅ Responsive tables (hide non-essential columns)
- ✅ Touch-friendly buttons (min 44px)
- ✅ Stacked forms and cards
- ✅ Full-width dialogs on mobile

---

## How to Use

### 1. Start the development server
```bash
npm run dev
```

### 2. Test database connection
Visit: `http://localhost:3000/test-connection`

### 3. Go to events page
Visit: `http://localhost:3000/events`

### 4. Create your first event
- Click "Create New Event"
- Fill in event details
- Click "Create Event"

### 5. Manage your event
You'll be automatically redirected to the event dashboard where you can:
- View overview and stats
- Click quick actions to manage guests, tasks, vendors, budget
- Use the sidebar to navigate between sections

---

## Next Steps

### Potential Enhancements
1. **Edit/Delete functionality** - Add ability to edit and delete items
2. **User Authentication** - Add Clerk or NextAuth for user management
3. **File Uploads** - Allow uploading documents and images
4. **Calendar Integration** - Sync with Google Calendar
5. **Email Notifications** - Send RSVP reminders
6. **Real-time Updates** - Use Websockets for live collaboration
7. **Export/Import** - CSV export for guest lists, budgets
8. **Analytics Dashboard** - Charts and insights on the main dashboard

### Performance Optimizations
- Add pagination for large guest/task lists
- Implement caching with React Query or SWR
- Add optimistic updates for better UX
- Lazy load components and images

---

## Troubleshooting

### Can't see events?
- Make sure database connection is working (`/test-connection`)
- Check that `database-schema.sql` was run in Neon SQL Editor
- Verify `DATABASE_URL` in `.env.development.local`

### Forms not working?
- Check browser console for errors
- Verify Server Actions are properly imported
- Check network tab for API responses

### Styling issues?
- Clear browser cache
- Restart dev server
- Check Tailwind CSS is compiling

---

## File Structure

```
src/
├── app/
│   ├── actions/
│   │   ├── event-actions.ts
│   │   ├── guest-actions.ts
│   │   ├── task-actions.ts
│   │   ├── vendor-actions.ts
│   │   └── budget-actions.ts
│   ├── api/
│   │   ├── events/
│   │   │   ├── route.ts
│   │   │   └── [eventId]/route.ts
│   │   └── test-db/route.ts
│   ├── events/
│   │   ├── page.tsx                    # Events list
│   │   └── [eventId]/
│   │       ├── page.tsx                # Event dashboard
│   │       ├── guests/page.tsx         # Guests page
│   │       ├── tasks/page.tsx          # Tasks page
│   │       ├── vendors/page.tsx        # Vendors page
│   │       └── budget/page.tsx         # Budget page
│   └── test-connection/page.tsx
├── components/
│   ├── EventSidebar.tsx               # Event-scoped sidebar
│   ├── Header.tsx
│   └── ui/                            # shadcn/ui components
└── lib/
    ├── db.ts                          # Database utilities
    └── types.ts                       # TypeScript types
```

---

## Summary

✅ **Complete event-scoped routing system**
✅ **6 fully functional pages**
✅ **Full CRUD operations with Neon Postgres**
✅ **Mobile-first responsive design**
✅ **Server Actions for data mutations**
✅ **Beautiful UI with shadcn/ui components**
✅ **Dark mode support**
✅ **Type-safe with TypeScript**

Your PlanIt app is now ready to manage multiple events with a clean, scalable architecture! 🎉

