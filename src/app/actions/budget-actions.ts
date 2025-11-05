"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Server Action to add a new budget line
export async function addBudgetLine(formData: FormData) {
  try {
    const category = formData.get("category") as string;
    const budgeted = parseFloat(formData.get("budgeted") as string);
    const spent = parseFloat(formData.get("spent") as string) || 0;
    const eventId = formData.get("eventId") as string;

    if (!category || isNaN(budgeted) || !eventId) {
      return { error: "Category, budgeted amount, and event ID are required" };
    }

    const budgetLine = await db.createBudgetLine({
      category,
      budgeted,
      spent,
      eventId,
    });

    revalidatePath(`/events/${eventId}/budget`);
    return { success: true, budgetLine };
  } catch (error) {
    console.error("Error adding budget line:", error);
    return { error: "Failed to add budget line" };
  }
}

// Server Action to update budget line spent amount
export async function updateBudgetLineSpent(budgetLineId: string, spent: number, eventId: string) {
  try {
    if (!budgetLineId || isNaN(spent)) {
      return { error: "Budget line ID and spent amount are required" };
    }

    const budgetLine = await db.updateBudgetLineSpent(budgetLineId, spent);
    
    revalidatePath(`/events/${eventId}/budget`);
    return { success: true, budgetLine };
  } catch (error) {
    console.error("Error updating budget line:", error);
    return { error: "Failed to update budget line" };
  }
}

// Server Action to get budget lines for an event
export async function getBudgetLinesForEvent(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const budgetLines = await db.getBudgetLinesByEvent(eventId);
    return { success: true, budgetLines };
  } catch (error) {
    console.error("Error fetching budget lines:", error);
    return { error: "Failed to fetch budget lines" };
  }
}

// Server Action to update a budget line
export async function updateBudgetLine(budgetLineId: string, data: { category?: string; budgeted?: number; spent?: number }, eventId: string) {
  try {
    if (!budgetLineId) {
      return { error: "Budget line ID is required" };
    }

    const budgetLine = await db.updateBudgetLine(budgetLineId, data);
    
    revalidatePath(`/events/${eventId}/budget`);
    return { success: true, budgetLine };
  } catch (error) {
    console.error("Error updating budget line:", error);
    return { error: "Failed to update budget line" };
  }
}

// Server Action to delete a budget line
export async function deleteBudgetLine(budgetLineId: string, eventId: string) {
  try {
    if (!budgetLineId) {
      return { error: "Budget line ID is required" };
    }

    const budgetLine = await db.deleteBudgetLine(budgetLineId);
    
    revalidatePath(`/events/${eventId}/budget`);
    return { success: true, budgetLine };
  } catch (error) {
    console.error("Error deleting budget line:", error);
    return { error: "Failed to delete budget line" };
  }
}

