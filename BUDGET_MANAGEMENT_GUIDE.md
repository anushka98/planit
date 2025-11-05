# Budget Management Guide

## Overview

PlanIt now includes comprehensive budget management features that allow you to set a total budget for your event and manage how that budget is allocated across different categories (budget splits).

## Features

### 1. **Total Budget Setting**
- Set an overall budget for your entire event
- Edit the total budget at any time as your plans evolve
- Visual indicators show how your allocated budget compares to your total budget

### 2. **Budget Categories (Budget Lines)**
- Create multiple budget categories (e.g., Venue, Catering, Photography)
- Allocate a specific amount to each category
- Track spending within each category
- See budget splits as percentages of your total budget

### 3. **Budget Tracking**
- **Total Budget Set**: The overall amount you plan to spend
- **Total Allocated**: Sum of all category budgets
- **Total Spent**: Actual expenses across all categories
- **Unspent/Over Spent**: Remaining budget or overspending

### 4. **Budget Splits**
- Automatic calculation of what percentage each category represents of your total budget
- Visual highlighting when a single category takes more than 50% of your budget
- Warning when total allocated exceeds your set total budget

## How to Use

### Setting Your Total Budget

1. Navigate to the Budget page for your event
2. Click the **"Set Total Budget"** button in the top right
3. Enter your total event budget amount
4. Click **"Save Budget"**

You can update this at any time by clicking the same button.

### Adding Budget Categories

1. Click the **"Add Category"** button
2. Enter the category name (e.g., "Catering", "Venue", "Photography")
3. Enter the budgeted amount for this category
4. Optionally enter any amount already spent
5. Click **"Add Category"**

### Editing Budget Categories

1. Find the category in the budget breakdown table
2. Click the edit icon (pencil) in the Actions column
3. Modify the category name, budgeted amount, or spent amount
4. Click **"Save Changes"**

### Deleting Budget Categories

1. Find the category in the budget breakdown table
2. Click the delete icon (trash) in the Actions column
3. Confirm the deletion

## Understanding the Dashboard

### Summary Cards

The budget page displays 5 key metrics:

1. **Total Budget Set** (Purple) - Your overall event budget
2. **Total Allocated** - Sum of all category budgets
3. **Total Spent** (Green) - Actual expenses to date
4. **Unspent/Over Spent** (Pink/Red) - Remaining or excess
5. **Budget Used %** - Percentage of allocated budget spent

### Warning Indicators

- **Orange Warning**: Appears when your total allocated budget exceeds your set total budget
  - Shows by how much you've over-allocated
  - Suggests adjusting category budgets or increasing total budget

- **Red Text**: Indicates overspending within a category
  - Shows when spent amount exceeds budgeted amount

- **Color-Coded Progress**:
  - Green: Healthy spending (< 75% of budget)
  - Yellow: Approaching budget (75-90%)
  - Orange: Near budget limit (90-100%)
  - Red: Over budget (> 100%)

### Budget Breakdown Table

The table shows:
- **Category**: Name of the budget category
- **Budgeted**: Amount allocated to this category
- **Split %**: Percentage of total budget (only shown when total budget is set)
- **Spent**: Amount spent so far
- **Remaining**: Unspent amount in this category
- **Progress**: Visual bar showing spending progress
- **Actions**: Edit and delete buttons

## Best Practices

1. **Set Total Budget First**: Before adding categories, set your total budget to get accurate budget split percentages

2. **Realistic Allocations**: Ensure your total allocated budget doesn't exceed your total budget unless intentional

3. **Regular Updates**: Update spent amounts regularly to track your actual spending

4. **Review Splits**: Use the Split % column to ensure no single category dominates your budget unexpectedly

5. **Buffer**: Consider setting your total budget slightly higher than the sum of allocations to account for unexpected expenses

## Mobile Responsiveness

The budget management interface is fully responsive:
- **Mobile**: Cards stack vertically, tables scroll horizontally
- **Tablet**: Optimized layout with selective column hiding
- **Desktop**: Full feature display with all columns visible

Key columns are prioritized on smaller screens:
- Category, Budgeted, and Spent always visible
- Split %, Remaining, and Progress shown on larger screens

## Database Setup

### For New Installations

The `database-schema.sql` file includes the `total_budget` column. Simply run the schema file in your Neon database.

### For Existing Installations

If you already have a PlanIt database, run the migration script:

```sql
-- Run this in Neon SQL Editor
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS total_budget DECIMAL(10, 2) DEFAULT 0;
```

Or use the provided `database-migration-total-budget.sql` file.

## Technical Details

### Database Schema

```sql
-- Events table (updated)
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    date VARCHAR(50) NOT NULL,
    time VARCHAR(20),
    venue TEXT,
    description TEXT,
    total_budget DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Budget Lines table (unchanged)
CREATE TABLE budget_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category VARCHAR(100) NOT NULL,
    budgeted DECIMAL(10, 2) NOT NULL,
    spent DECIMAL(10, 2) DEFAULT 0,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### API Actions

- `updateEventTotalBudget(eventId, totalBudget)` - Set/update total budget
- `addBudgetLine(formData)` - Add a new budget category
- `updateBudgetLine(lineId, data, eventId)` - Edit a budget category
- `deleteBudgetLine(lineId, eventId)` - Remove a budget category
- `getBudgetLinesForEvent(eventId)` - Fetch all budget categories

## Support

For issues or questions about budget management, please refer to the main README or create an issue in the repository.

