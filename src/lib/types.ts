// Event types
export interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time?: string;
  venue?: string;
  description?: string;
  total_budget?: number;
}

// Guest types
export type RSVPStatus = "confirmed" | "pending" | "declined";

export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  rsvp: RSVPStatus;
  plusOne?: boolean;
  dietary?: string;
}

// Task types
export type TaskStatus = "todo" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  status: TaskStatus;
  priority: TaskPriority;
}

// Vendor types
export type VendorStatus = "paid" | "partial" | "pending";

export interface Vendor {
  id: string;
  name: string;
  category: string;
  contact?: string;
  email?: string;
  total: number;
  paid: number;
  dueDate?: string;
  status: VendorStatus;
  notes?: string;
}

// Budget types
export interface BudgetLine {
  category: string;
  budgeted: number;
  spent: number;
}

export interface BudgetData {
  name: string;
  value: number;
  color: string;
}

