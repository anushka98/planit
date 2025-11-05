# Vendor & Budget Synchronization

## Overview

Vendors and Budget are now fully synchronized in PlanIt. Vendor payments automatically update budget spending, and vendor categories are pulled directly from your budget categories.

## Features

### 1. **Enforced Category Dropdown with "Others"**
When adding a vendor, you **must**:
- **Select from existing budget categories** via dropdown
- **"Others" category is always available** for miscellaneous/uncategorized expenses
- Categories cannot be added from the vendor form
- Budget categories should be created on the Budget page for best organization
- "Others" is a normal category - not auto-calculated

### 2. **Automatic Budget Sync**
When you add or update a vendor:
- ✅ Vendor payments automatically update the budget's "Spent" amount for that category
- ✅ All vendors in the same category contribute to the total spent
- ✅ Budget dashboard updates in real-time

### 3. **Smart Aggregation**
- Multiple vendors can share the same category (e.g., multiple photographers)
- Their combined payments sum up to show total spending per category
- Budget charts and progress bars reflect all vendor payments

## How It Works

### Adding a Vendor

**Prerequisites:**
- Optional: Create budget categories for better organization
- If no categories exist, "Others" is always available

**Steps:**
1. Click "Add Vendor" on the Vendors page
2. Enter vendor name
3. **Select category from dropdown**:
   - Choose from your budget categories, OR
   - Select "Others" for miscellaneous/uncategorized expenses
4. Enter contact info, total cost, and amount paid
5. Save

**What Happens:**
- Vendor is created with selected category
- Budget's "Spent" amount for that category is automatically updated
- If the selected category doesn't exist in budget, it's created automatically
- All payments aggregate by category

**Note:** "Others" is always available as a fallback category and works just like any other category.

### Example Workflow

#### Scenario: Planning a Wedding

**Step 1: Set Up Budget**
```
Category: Catering - Budgeted: $12,000
Category: Photography - Budgeted: $4,000
Category: Venue - Budgeted: $15,000
```

**Step 2: Add Vendors**
```
Vendor: "Elegant Catering Co."
- Category: Catering (selected from dropdown)
- Total Cost: $12,000
- Paid: $6,000

Vendor: "Perfect Moments Photography"
- Category: Photography (selected from dropdown)
- Total Cost: $3,500
- Paid: $1,000
```

**Step 3: Check Budget**
```
Catering: $12,000 budgeted / $6,000 spent (50%)
Photography: $4,000 budgeted / $1,000 spent (25%)
Venue: $15,000 budgeted / $0 spent (0%)
```

**Step 4: Add Another Vendor in Same Category**
```
Vendor: "Catering Extras"
- Category: Catering (same category)
- Total Cost: $500
- Paid: $500
```

**Updated Budget:**
```
Catering: $12,000 budgeted / $6,500 spent (54.2%)
  ↑ Combined from both catering vendors
```

## Benefits

### ✅ **No Duplicate Entry**
- Enter vendor info once
- Budget updates automatically
- No need to manually update budget when you pay vendors

### ✅ **Consistency**
- Vendor categories always match budget categories
- No typos or inconsistencies
- Easy to track all vendors per category

### ✅ **Real-Time Updates**
- Dashboard reflects vendor payments immediately
- Budget charts update automatically
- Event overview shows current spending

### ✅ **Flexibility**
- Can add multiple vendors per category
- Can create new categories on the fly
- Categories shared between budget and vendors

## Technical Details

### Database Structure

**Vendors Table:**
```sql
vendors (
  id UUID,
  name VARCHAR,
  category VARCHAR,  -- Links to budget_lines.category
  contact VARCHAR,
  email VARCHAR,
  total DECIMAL,
  paid DECIMAL,      -- Syncs to budget_lines.spent
  due_date VARCHAR,
  status VARCHAR,
  event_id UUID
)
```

**Budget Lines Table:**
```sql
budget_lines (
  id UUID,
  category VARCHAR,  -- Links to vendors.category
  budgeted DECIMAL,
  spent DECIMAL,     -- Auto-updated from vendors.paid
  event_id UUID
)
```

### Sync Logic

When a vendor is created or payment is updated:

1. **Find all vendors** in the same category
2. **Calculate total paid** across all those vendors
3. **Update budget line** "spent" amount with the total
4. **Create budget line** if category doesn't exist yet

```typescript
async function syncVendorPaymentToBudget(eventId, category, paid) {
  // Get all vendors in this category
  const categoryVendors = vendors.filter(v => v.category === category);
  
  // Sum up all payments
  const totalPaid = categoryVendors.reduce((sum, v) => sum + v.paid, 0);
  
  // Update budget line
  budgetLine.spent = totalPaid;
}
```

## UI Features

### Vendor Form
- **Category Dropdown**: Shows all budget categories plus "Others" (enforced)
- **Always Enabled**: "Add Vendor" button is always enabled (because "Others" is always available)
- **Helper Text**: "💡 Categories come from your budget. Add new ones on the Budget page or use 'Others' for miscellaneous."
- **No Custom Entry**: Categories cannot be created from vendor form

### Budget Page
- Shows all categories including vendor-linked ones
- "Spent" amounts reflect total vendor payments
- **New Metrics**: Total Budget, Allocated to Categories, and Unallocated Budget
- Split % shows how much each category takes from total budget
- Charts visualize vendor spending
- **Unallocated Budget**: Shows budget not yet assigned to any category

### Event Dashboard
- Budget stats include all vendor payments
- Vendor count shows how many vendors you have
- Real-time sync across all pages

## Best Practices

### 1. **Set Up Budget Categories First** (Recommended)
Create budget categories for better organization. If you haven't set up categories yet, you can still add vendors using the "Others" category, which is always available.

### 2. **Categories Are Enforced**
You can ONLY select from existing budget categories (or "Others"). This ensures perfect consistency between vendors and budget.

### 3. **Allocate Budget to "Others"**
If you plan to have miscellaneous expenses, create an "Others" budget line and allocate a reasonable amount (e.g., 5-10% of total budget).

### 4. **Descriptive Category Names**
Use clear names like "Catering", "Photography", "Decorations" instead of vague names.

### 5. **Regular Updates**
Update vendor payments as you make them to keep budget accurate.

### 6. **Review Sync**
Check the budget page after adding vendors to verify spending is tracked correctly.

### 7. **Monitor Unallocated Budget**
Keep an eye on your unallocated budget (Total Budget - Allocated) to know your remaining flexibility.

## Troubleshooting

### Issue: Category not showing in dropdown
**Solution:** Go to the Budget page and create the category there first. Categories can only be managed from the Budget page. Use "Others" for miscellaneous expenses - it's always available.

### Issue: Budget not updating after vendor payment
**Solution:** Refresh the page. The sync should happen automatically.

### Issue: Multiple vendors, wrong total
**Solution:** The system sums ALL vendors in a category. Check that all vendors are in the correct category.

### Issue: Want to change vendor category
**Solution:** Currently requires deleting and re-adding the vendor. (Edit feature coming soon!)

## Future Enhancements

Potential improvements:
- [ ] Edit vendor category after creation
- [ ] Bulk import vendors
- [ ] Vendor-to-budget reconciliation report
- [ ] Payment schedule tracking
- [ ] Vendor performance ratings
- [ ] Budget alerts when vendor costs exceed category budget

## Summary

The Vendor & Budget sync feature ensures your event spending is always accurate and up-to-date. By linking vendors to budget categories, you eliminate duplicate data entry and reduce errors. The system automatically aggregates all vendor payments per category, giving you real-time visibility into your event spending.

No more manual updates or spreadsheet juggling - just add your vendors, track payments, and watch your budget update automatically! 🎉

