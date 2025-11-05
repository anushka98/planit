# PlanIt! - Plan every event, beautifully

PlanIt! is an elegant event planning application built with Next.js, TypeScript, and Tailwind CSS. It helps you manage any event (weddings, birthdays, corporate events, etc.) with a beautiful dashboard for guests, tasks, vendors, budget tracking, and settings.

## Features

- **Dashboard**: Countdown to your event, key metrics, budget overview, and today's tasks
- **Guests**: Manage your guest list with RSVP tracking, dietary requirements, and plus-one management
- **Tasks**: Track tasks with priorities, assignees, due dates, and status updates
- **Vendors**: Manage vendor contracts, payments, and contact information
- **Budget**: Visualize budget allocation and spending across categories
- **Settings**: Configure event details, contact information, and preferences
- **Dark Mode**: Toggle between light and dark themes with persistent preferences

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design tokens
- **UI Components**: Radix UI primitives with custom styling
- **Charts**: Recharts (with dynamic imports for SSR compatibility)
- **Icons**: Lucide React
- **Fonts**: Playfair Display (headings) + Inter (body)
- **Animations**: Framer Motion

## Design System

The app features a sleek, minimal design with a white-first aesthetic and elegant accent colors:

- **Sage Green** (#9CAF88): Primary accent for buttons and active states
- **Blush Pink** (#E8B4B8): For warnings and financial data
- **Muted Gold** (#D4AF7A): For medium-priority items and highlights
- **Soft borders**, rounded corners (>=1rem), and subtle shadows
- **Responsive grid layouts** that adapt to all screen sizes
- **Mobile-first responsive design** - works seamlessly on mobile, tablet, and desktop

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd planit
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

\`\`\`bash
npm run build
npm run start
\`\`\`

## Project Structure

\`\`\`
planit/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── layout.tsx          # Root layout with fonts and theme provider
│   │   ├── page.tsx            # Dashboard page
│   │   ├── guests/page.tsx     # Guests management page
│   │   ├── tasks/page.tsx      # Tasks management page
│   │   ├── vendors/page.tsx    # Vendors management page
│   │   ├── budget/page.tsx     # Budget tracking page
│   │   ├── settings/page.tsx   # Settings page
│   │   └── globals.css         # Global styles and design tokens
│   ├── components/             # React components
│   │   ├── Dashboard.tsx
│   │   ├── Guests.tsx
│   │   ├── Tasks.tsx
│   │   ├── Vendors.tsx
│   │   ├── Budget.tsx
│   │   ├── Settings.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── ui/                 # Reusable UI components (shadcn/ui)
│   ├── lib/                    # Utilities and helpers
│   │   ├── types.ts            # TypeScript type definitions
│   │   ├── sample-data.ts      # Seed data for demo
│   │   └── utils.ts            # Helper functions
│   ├── providers/              # React context providers
│   │   └── theme-provider.tsx  # Dark mode theme provider
│   └── figma/                  # Original Figma export (reference)
│       └── planit-standalone.html
├── public/                     # Static assets
├── next.config.js              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies and scripts
\`\`\`

## Features in Detail

### Dashboard
- Live countdown to your event date
- Key metrics: Total guests, confirmed RSVPs, tasks remaining, budget spent
- Interactive budget pie chart showing allocation by category
- Today's tasks list with priority indicators

### Guest Management
- Searchable guest list table
- RSVP status tracking (confirmed, pending, declined)
- Plus-one management
- Dietary restrictions tracking
- Add new guests with validation
- Export guest list

### Task Management
- Filter tasks by status (all, to-do, in-progress, completed)
- Visual task cards with priority indicators
- Assignee tracking
- Due date management
- Click to cycle through task statuses

### Vendor Management
- Summary cards showing total budget, amount paid, and remaining balance
- Detailed vendor table with contact information
- Payment status tracking (paid, partial, pending)
- Category organization

### Budget Tracking
- Summary statistics with percentage calculations
- Bar chart comparing budgeted vs. spent amounts
- Detailed category breakdown table
- Visual progress bars for budget utilization
- Color-coded indicators for spending levels

### Settings
- Event details configuration
- Contact information management
- Preferences:
  - Dark mode toggle
  - Email notifications
  - Task reminders
  - Auto-save

## Data Model

The application uses TypeScript interfaces for type safety:

- **Event**: Event details including name, type, date, venue
- **Guest**: Guest information with RSVP status and dietary requirements
- **Task**: Task details with status, priority, and assignee
- **Vendor**: Vendor contracts with payment tracking
- **BudgetLine**: Budget categories with allocated and spent amounts

## Documentation

Comprehensive guides for specific features:

- **[BUDGET_ALLOCATION_GUIDE.md](./BUDGET_ALLOCATION_GUIDE.md)** - Understanding budget allocation, "Others" category, and unallocated budget
- **[VENDOR_BUDGET_SYNC.md](./VENDOR_BUDGET_SYNC.md)** - How vendors sync with budget categories
- **[NEON_SETUP.md](./NEON_SETUP.md)** - Setting up Neon PostgreSQL database
- **[EVENT_ROUTING_GUIDE.md](./EVENT_ROUTING_GUIDE.md)** - Event-specific routing and navigation

## Theme and Styling

The app uses CSS variables for theming, making it easy to customize:

\`\`\`css
:root {
  --sage-green: #9CAF88;
  --blush-pink: #E8B4B8;
  --muted-gold: #D4AF7A;
  --font-serif: 'Playfair Display', serif;
  --font-sans: 'Inter', sans-serif;
  /* ... more variables */
}
\`\`\`

Dark mode automatically switches all color variables for a consistent experience.

## Future Enhancements

- Backend API integration for data persistence
- User authentication and multi-user support
- Event templates for different event types
- Email invitations and reminders
- Calendar integration
- Document uploads (contracts, receipts)
- ~~Mobile app version~~ ✓ Mobile-responsive web app (completed)
- Collaborative features (shared access, comments)
- Export/import functionality (CSV, PDF)
- Budget forecasting and recommendations

## Development Guidelines

### 🎯 Mobile & Web Compatibility

**IMPORTANT**: All features must be compatible with both mobile and web platforms unless explicitly specified otherwise.

This project follows a **mobile-first responsive design** approach:
- Design for mobile screens first (< 768px)
- Progressively enhance for larger screens
- Test at breakpoints: 320px (mobile), 768px (tablet), 1024px (desktop)
- Use Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`, `xl:`)

### 📋 Cursor AI Guidelines

For AI-assisted development, this project includes:
- **`.cursorrules`** - Comprehensive development guidelines for Cursor AI
- **`src/guidelines/Guidelines.md`** - Detailed design system and coding standards

These files ensure:
- Consistent mobile-first development
- Proper responsive design patterns
- TypeScript best practices
- Accessibility requirements
- Dark mode support for all features

### ✅ Feature Checklist

Before considering any feature complete:
- [ ] Works on mobile (< 768px)
- [ ] Works on tablet (768px - 1024px)
- [ ] Works on desktop (> 1024px)
- [ ] Light mode tested
- [ ] Dark mode tested
- [ ] Keyboard accessible
- [ ] No console errors
- [ ] Proper TypeScript types

### 📱 Mobile Features

Current mobile optimizations:
- **Collapsible sidebar** with hamburger menu on mobile
- **Responsive header** with adapted content for small screens
- **Touch-friendly UI** elements (44px minimum touch targets)
- **Optimized layouts** that stack vertically on mobile
- **Smooth animations** for mobile interactions

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Design inspiration from modern event planning tools
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Charts from [Recharts](https://recharts.org/)
