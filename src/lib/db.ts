import { neon } from '@neondatabase/serverless';

// Initialize Neon database connection
// This uses the DATABASE_URL environment variable
export const sql = neon(process.env.DATABASE_URL!);

// Type-safe query helpers for your application
export const db = {
  // Events
  async getEvents() {
    return await sql`SELECT * FROM events ORDER BY date DESC`;
  },
  
  async getEventById(id: string) {
    const result = await sql`SELECT * FROM events WHERE id = ${id}`;
    return result[0];
  },
  
  async createEvent(data: {
    name: string;
    type: string;
    date: string;
    time?: string;
    venue?: string;
    description?: string;
    totalBudget?: number;
  }) {
    const result = await sql`
      INSERT INTO events (name, type, date, time, venue, description, total_budget)
      VALUES (${data.name}, ${data.type}, ${data.date}, ${data.time || null}, ${data.venue || null}, ${data.description || null}, ${data.totalBudget || 0})
      RETURNING *
    `;
    return result[0];
  },
  
  async updateEventTotalBudget(id: string, totalBudget: number) {
    const result = await sql`
      UPDATE events 
      SET total_budget = ${totalBudget}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async updateEvent(id: string, data: {
    name?: string;
    type?: string;
    date?: string;
    time?: string;
    venue?: string;
    description?: string;
    totalBudget?: number;
  }) {
    const result = await sql`
      UPDATE events 
      SET 
        name = COALESCE(${data.name}, name),
        type = COALESCE(${data.type}, type),
        date = COALESCE(${data.date}, date),
        time = ${data.time !== undefined ? data.time || null : sql`time`},
        venue = ${data.venue !== undefined ? data.venue || null : sql`venue`},
        description = ${data.description !== undefined ? data.description || null : sql`description`},
        total_budget = ${data.totalBudget !== undefined ? data.totalBudget : sql`total_budget`},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async deleteEvent(id: string) {
    const result = await sql`
      DELETE FROM events 
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  // Guests
  async getGuestsByEvent(eventId: string) {
    return await sql`SELECT * FROM guests WHERE event_id = ${eventId} ORDER BY name`;
  },
  
  async createGuest(data: {
    name: string;
    email?: string;
    phone?: string;
    rsvp: string;
    plusOne?: boolean;
    dietary?: string;
    eventId: string;
  }) {
    const result = await sql`
      INSERT INTO guests (name, email, phone, rsvp, plus_one, dietary, event_id)
      VALUES (${data.name}, ${data.email || null}, ${data.phone || null}, ${data.rsvp}, ${data.plusOne || false}, ${data.dietary || null}, ${data.eventId})
      RETURNING *
    `;
    return result[0];
  },
  
  async updateGuest(id: string, data: {
    name?: string;
    email?: string;
    phone?: string;
    rsvp?: string;
    plusOne?: boolean;
    dietary?: string;
  }) {
    const result = await sql`
      UPDATE guests 
      SET 
        name = COALESCE(${data.name}, name),
        email = ${data.email !== undefined ? data.email || null : sql`email`},
        phone = ${data.phone !== undefined ? data.phone || null : sql`phone`},
        rsvp = COALESCE(${data.rsvp}, rsvp),
        plus_one = ${data.plusOne !== undefined ? data.plusOne : sql`plus_one`},
        dietary = ${data.dietary !== undefined ? data.dietary || null : sql`dietary`},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async deleteGuest(id: string) {
    const result = await sql`
      DELETE FROM guests 
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  // Tasks
  async getTasksByEvent(eventId: string) {
    return await sql`SELECT * FROM tasks WHERE event_id = ${eventId} ORDER BY due_date`;
  },
  
  async createTask(data: {
    title: string;
    description?: string;
    assignee?: string;
    dueDate?: string;
    status: string;
    priority: string;
    eventId: string;
  }) {
    const result = await sql`
      INSERT INTO tasks (title, description, assignee, due_date, status, priority, event_id)
      VALUES (${data.title}, ${data.description || null}, ${data.assignee || null}, ${data.dueDate || null}, ${data.status}, ${data.priority}, ${data.eventId})
      RETURNING *
    `;
    return result[0];
  },
  
  async updateTaskStatus(id: string, status: string) {
    const result = await sql`
      UPDATE tasks 
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async updateTask(id: string, data: {
    title?: string;
    description?: string;
    assignee?: string;
    dueDate?: string;
    status?: string;
    priority?: string;
  }) {
    const result = await sql`
      UPDATE tasks 
      SET 
        title = COALESCE(${data.title}, title),
        description = ${data.description !== undefined ? data.description || null : sql`description`},
        assignee = ${data.assignee !== undefined ? data.assignee || null : sql`assignee`},
        due_date = ${data.dueDate !== undefined ? data.dueDate || null : sql`due_date`},
        status = COALESCE(${data.status}, status),
        priority = COALESCE(${data.priority}, priority),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async deleteTask(id: string) {
    const result = await sql`
      DELETE FROM tasks 
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  // Vendors
  async getVendorsByEvent(eventId: string) {
    return await sql`SELECT * FROM vendors WHERE event_id = ${eventId} ORDER BY name`;
  },
  
  async createVendor(data: {
    name: string;
    category: string;
    contact?: string;
    email?: string;
    total: number;
    paid?: number;
    dueDate?: string;
    status: string;
    eventId: string;
    notes?: string;
  }) {
    const result = await sql`
      INSERT INTO vendors (name, category, contact, email, total, paid, due_date, status, event_id, notes)
      VALUES (${data.name}, ${data.category}, ${data.contact || null}, ${data.email || null}, ${data.total}, ${data.paid || 0}, ${data.dueDate || null}, ${data.status}, ${data.eventId}, ${data.notes || null})
      RETURNING *
    `;
    return result[0];
  },
  
  async updateVendorPayment(id: string, paid: number) {
    const result = await sql`
      UPDATE vendors 
      SET paid = ${paid}, 
          status = CASE 
            WHEN paid >= total THEN 'paid'
            WHEN paid > 0 THEN 'partial'
            ELSE 'pending'
          END,
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async updateVendor(id: string, data: {
    name?: string;
    category?: string;
    contact?: string;
    email?: string;
    total?: number;
    paid?: number;
    dueDate?: string;
    notes?: string;
  }) {
    const result = await sql`
      UPDATE vendors 
      SET 
        name = COALESCE(${data.name}, name),
        category = COALESCE(${data.category}, category),
        contact = ${data.contact !== undefined ? data.contact || null : sql`contact`},
        email = ${data.email !== undefined ? data.email || null : sql`email`},
        total = COALESCE(${data.total}, total),
        paid = COALESCE(${data.paid}, paid),
        due_date = ${data.dueDate !== undefined ? data.dueDate || null : sql`due_date`},
        notes = ${data.notes !== undefined ? data.notes || null : sql`notes`},
        status = CASE 
          WHEN COALESCE(${data.paid}, paid) >= COALESCE(${data.total}, total) THEN 'paid'
          WHEN COALESCE(${data.paid}, paid) > 0 THEN 'partial'
          ELSE 'pending'
        END,
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async deleteVendor(id: string) {
    const result = await sql`
      DELETE FROM vendors 
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  // Budget Lines
  async getBudgetLinesByEvent(eventId: string) {
    return await sql`SELECT * FROM budget_lines WHERE event_id = ${eventId} ORDER BY category`;
  },
  
  async createBudgetLine(data: {
    category: string;
    budgeted: number;
    spent?: number;
    eventId: string;
  }) {
    const result = await sql`
      INSERT INTO budget_lines (category, budgeted, spent, event_id)
      VALUES (${data.category}, ${data.budgeted}, ${data.spent || 0}, ${data.eventId})
      RETURNING *
    `;
    return result[0];
  },
  
  async updateBudgetLineSpent(id: string, spent: number) {
    const result = await sql`
      UPDATE budget_lines 
      SET spent = ${spent}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async updateBudgetLine(id: string, data: { category?: string; budgeted?: number; spent?: number }) {
    const result = await sql`
      UPDATE budget_lines 
      SET 
        category = COALESCE(${data.category || null}, category),
        budgeted = COALESCE(${data.budgeted !== undefined ? data.budgeted : null}, budgeted),
        spent = COALESCE(${data.spent !== undefined ? data.spent : null}, spent),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
  
  async deleteBudgetLine(id: string) {
    const result = await sql`
      DELETE FROM budget_lines 
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  },
};

