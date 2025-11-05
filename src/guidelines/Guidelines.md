# PlanIt Development Guidelines

## 🎯 Core Principle: Mobile & Web Compatibility

**ALL features must be compatible with both mobile and web platforms unless explicitly specified otherwise.**

## 📱 Mobile-First Approach

This project follows a mobile-first responsive design approach:
- Design and implement for mobile screens first (< 768px)
- Progressively enhance for larger screens using Tailwind breakpoints
- Test all features on mobile, tablet, and desktop viewports
- Use touch-friendly UI elements (44px minimum touch targets)

## 🎨 Design System

### Typography
- **Headings**: Playfair Display (serif) - elegant, refined
- **Body**: Inter (sans-serif) - clean, modern, readable
- **Base font size**: 16px on mobile, can scale on desktop

### Colors
- **Primary Accent**: Sage green (`--sage-green`)
- **Background**: Light/Dark mode support via CSS variables
- **Text**: Proper contrast ratios for accessibility

### Spacing & Layout
- Use Tailwind's spacing scale consistently
- Generous white space for elegant feel
- Responsive padding/margins (smaller on mobile, larger on desktop)

## 🛠️ Technical Guidelines

### Responsive Breakpoints (Tailwind)
- `sm:` 640px+ (mobile landscape)
- `md:` 768px+ (tablet)
- `lg:` 1024px+ (desktop) ← **Primary desktop breakpoint**
- `xl:` 1280px+ (large desktop)

### Common Responsive Patterns

**Sidebar Navigation:**
- Hidden by default on mobile (< 1024px)
- Accessible via hamburger menu button
- Slides in from left with backdrop overlay
- Always visible on desktop (≥ 1024px)

**Content Layout:**
```
Mobile: Single column, stacked
Desktop: Multi-column, side-by-side
```

**Tables/Data:**
- Card layout on mobile
- Full table on desktop
- Horizontal scroll as last resort

### Component Guidelines

1. **All components must:**
   - Work on screens as small as 320px wide
   - Support both light and dark modes
   - Use TypeScript with proper typing
   - Include proper ARIA labels for accessibility

2. **Avoid:**
   - Fixed pixel widths that break on small screens
   - Horizontal scrolling (except for intentional carousels)
   - Tiny touch targets (< 44px)
   - Desktop-only assumptions

3. **Animations:**
   - Use Framer Motion for complex animations
   - Keep micro-interactions between 150-300ms
   - Subtle and purposeful, not distracting
   - Respect `prefers-reduced-motion`

## 📁 File Organization

- Components: `src/components/`
- Pages: `src/app/` (Next.js App Router)
- Utilities: `src/lib/`
- Types: `src/lib/types.ts`
- UI Components: `src/components/ui/` (shadcn/ui)

## ✅ Feature Completion Checklist

Before marking any feature as complete, verify:
- [ ] Works on mobile (320px - 767px)
- [ ] Works on tablet (768px - 1023px)
- [ ] Works on desktop (1024px+)
- [ ] Light mode looks good
- [ ] Dark mode looks good
- [ ] Keyboard accessible
- [ ] No console errors
- [ ] TypeScript types are correct
- [ ] Follows project design aesthetic

## 🚫 When to Skip Mobile Optimization

Only skip mobile compatibility when:
1. Explicitly requested by the developer
2. Feature is inherently desktop-only (rare)
3. Admin/internal tool not meant for mobile use

**Always ask for clarification if unsure!**

## 📚 Additional Resources

For more detailed technical guidelines, see `.cursorrules` in the project root.

---

**Add your own guidelines here**
<!--

System Guidelines

Use this file to provide the AI with rules and guidelines you want it to follow.
This template outlines a few examples of things you can add. You can add your own sections and format it to suit your needs

TIP: More context isn't always better. It can confuse the LLM. Try and add the most important rules you need

# General guidelines

Any general rules you want the AI to follow.
For example:

* Only use absolute positioning when necessary. Opt for responsive and well structured layouts that use flexbox and grid by default
* Refactor code as you go to keep code clean
* Keep file sizes small and put helper functions and components in their own files.

--------------

# Design system guidelines
Rules for how the AI should make generations look like your company's design system

Additionally, if you select a design system to use in the prompt box, you can reference
your design system's components, tokens, variables and components.
For example:

* Use a base font-size of 14px
* Date formats should always be in the format “Jun 10”
* The bottom toolbar should only ever have a maximum of 4 items
* Never use the floating action button with the bottom toolbar
* Chips should always come in sets of 3 or more
* Don't use a dropdown if there are 2 or fewer options

You can also create sub sections and add more specific details
For example:


## Button
The Button component is a fundamental interactive element in our design system, designed to trigger actions or navigate
users through the application. It provides visual feedback and clear affordances to enhance user experience.

### Usage
Buttons should be used for important actions that users need to take, such as form submissions, confirming choices,
or initiating processes. They communicate interactivity and should have clear, action-oriented labels.

### Variants
* Primary Button
  * Purpose : Used for the main action in a section or page
  * Visual Style : Bold, filled with the primary brand color
  * Usage : One primary button per section to guide users toward the most important action
* Secondary Button
  * Purpose : Used for alternative or supporting actions
  * Visual Style : Outlined with the primary color, transparent background
  * Usage : Can appear alongside a primary button for less important actions
* Tertiary Button
  * Purpose : Used for the least important actions
  * Visual Style : Text-only with no border, using primary color
  * Usage : For actions that should be available but not emphasized
-->
