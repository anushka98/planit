"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Helper function to sync vendor payments with budget
async function syncVendorPaymentToBudget(eventId: string, category: string, paid: number) {
  try {
    // Get all budget lines for this event
    const budgetLines = await db.getBudgetLinesByEvent(eventId);
    const budgetLine = budgetLines.find((line: any) => line.category === category);
    
    // Get all vendors in this category
    const vendors = await db.getVendorsByEvent(eventId);
    const categoryVendors = vendors.filter((v: any) => v.category === category);
    
    // Calculate total paid for this category across all vendors
    const totalPaid = categoryVendors.reduce((sum: number, v: any) => sum + Number(v.paid), 0);
    
    if (budgetLine) {
      // Update existing budget line with total spent
      await db.updateBudgetLineSpent(budgetLine.id, totalPaid);
    } else {
      // Create a new budget line if it doesn't exist
      const totalBudgeted = categoryVendors.reduce((sum: number, v: any) => sum + Number(v.total), 0);
      await db.createBudgetLine({
        category,
        budgeted: totalBudgeted,
        spent: totalPaid,
        eventId
      });
    }
  } catch (error) {
    console.error("Error syncing vendor payment to budget:", error);
  }
}

// Server Action to add a new vendor
export async function addVendor(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const contact = formData.get("contact") as string;
    const email = formData.get("email") as string;
    const total = parseFloat(formData.get("total") as string);
    const paid = parseFloat(formData.get("paid") as string) || 0;
    const dueDate = formData.get("dueDate") as string;
    const notes = formData.get("notes") as string;
    const eventId = formData.get("eventId") as string;

    if (!name || !category || isNaN(total) || !eventId) {
      return { error: "Name, category, total, and event ID are required" };
    }

    // Determine status based on payment
    let status = "pending";
    if (paid >= total) {
      status = "paid";
    } else if (paid > 0) {
      status = "partial";
    }

    const vendor = await db.createVendor({
      name,
      category,
      contact,
      email,
      total,
      paid,
      dueDate,
      status,
      eventId,
      notes,
    });

    // Sync vendor payment with budget
    await syncVendorPaymentToBudget(eventId, category, paid);

    revalidatePath(`/events/${eventId}/vendors`);
    revalidatePath(`/events/${eventId}/budget`);
    revalidatePath(`/events/${eventId}`);
    return { success: true, vendor };
  } catch (error) {
    console.error("Error adding vendor:", error);
    return { error: "Failed to add vendor" };
  }
}

// Server Action to update vendor payment
export async function updateVendorPayment(vendorId: string, paid: number, eventId: string) {
  try {
    if (!vendorId || isNaN(paid)) {
      return { error: "Vendor ID and payment amount are required" };
    }

    const vendor = await db.updateVendorPayment(vendorId, paid);
    
    // Sync vendor payment with budget
    if (vendor && vendor.category) {
      await syncVendorPaymentToBudget(eventId, vendor.category, paid);
    }
    
    revalidatePath(`/events/${eventId}/vendors`);
    revalidatePath(`/events/${eventId}/budget`);
    revalidatePath(`/events/${eventId}`);
    return { success: true, vendor };
  } catch (error) {
    console.error("Error updating vendor payment:", error);
    return { error: "Failed to update payment" };
  }
}

// Server Action to update a vendor
export async function updateVendor(vendorId: string, formData: FormData, eventId: string) {
  try {
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const contact = formData.get("contact") as string;
    const email = formData.get("email") as string;
    const total = formData.get("total") ? parseFloat(formData.get("total") as string) : undefined;
    const paid = formData.get("paid") ? parseFloat(formData.get("paid") as string) : undefined;
    const dueDate = formData.get("dueDate") as string;
    const notes = formData.get("notes") as string;

    if (!vendorId || !name || !category || total === undefined) {
      return { error: "Vendor ID, name, category, and total are required" };
    }

    // Get the old vendor data to compare categories
    const vendors = await db.getVendorsByEvent(eventId);
    const oldVendor = vendors.find((v: any) => v.id === vendorId);
    const oldCategory = oldVendor?.category;

    const vendor = await db.updateVendor(vendorId, {
      name,
      category,
      contact,
      email,
      total,
      paid,
      dueDate,
      notes,
    });

    // Sync vendor payments with budget
    // If category changed, update both old and new categories
    if (oldCategory && oldCategory !== category) {
      await syncVendorPaymentToBudget(eventId, oldCategory, 0);
    }
    await syncVendorPaymentToBudget(eventId, category, paid || 0);

    revalidatePath(`/events/${eventId}/vendors`);
    revalidatePath(`/events/${eventId}/budget`);
    revalidatePath(`/events/${eventId}`);
    return { success: true, vendor };
  } catch (error) {
    console.error("Error updating vendor:", error);
    return { error: "Failed to update vendor" };
  }
}

// Server Action to get vendors for an event
export async function getVendorsForEvent(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const vendors = await db.getVendorsByEvent(eventId);
    return { success: true, vendors };
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return { error: "Failed to fetch vendors" };
  }
}

// Server Action to delete a vendor
export async function deleteVendor(vendorId: string, eventId: string) {
  try {
    if (!vendorId) {
      return { error: "Vendor ID is required" };
    }

    // Get vendor data before deletion to sync budget
    const vendors = await db.getVendorsByEvent(eventId);
    const vendor = vendors.find((v: any) => v.id === vendorId);
    
    await db.deleteVendor(vendorId);
    
    // Sync vendor payment with budget after deletion
    if (vendor && vendor.category) {
      await syncVendorPaymentToBudget(eventId, vendor.category, 0);
    }
    
    revalidatePath(`/events/${eventId}/vendors`);
    revalidatePath(`/events/${eventId}/budget`);
    revalidatePath(`/events/${eventId}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting vendor:", error);
    return { error: "Failed to delete vendor" };
  }
}

