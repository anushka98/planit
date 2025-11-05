"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Helper function to extract guest data from FormData
function extractGuestData(formData: FormData) {
  return {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    phone: formData.get("phone") as string,
    rsvp: (formData.get("rsvp") as string) || "pending",
    plusOne: formData.get("plusOne") === "true",
    dietary: formData.get("dietary") as string,
  };
}

// Server Action to add a new guest
export async function addGuest(formData: FormData) {
  try {
    const eventId = formData.get("eventId") as string;
    const guestData = extractGuestData(formData);

    if (!guestData.name || !eventId) {
      return { error: "Name and event ID are required" };
    }

    const guest = await db.createGuest({ ...guestData, eventId });

    revalidatePath("/guests");
    return { success: true, guest };
  } catch (error) {
    console.error("Error adding guest:", error);
    return { error: "Failed to add guest" };
  }
}

// Server Action to update guest RSVP (kept for backwards compatibility)
export async function updateGuestRSVP(guestId: string, rsvp: string) {
  try {
    if (!guestId || !rsvp) {
      return { error: "Guest ID and RSVP status are required" };
    }

    const guest = await db.updateGuest(guestId, { rsvp });
    
    revalidatePath("/guests");
    return { success: true, guest };
  } catch (error) {
    console.error("Error updating guest RSVP:", error);
    return { error: "Failed to update RSVP" };
  }
}

// Server Action to get guests for an event
export async function getGuestsForEvent(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const guests = await db.getGuestsByEvent(eventId);
    return { success: true, guests };
  } catch (error) {
    console.error("Error fetching guests:", error);
    return { error: "Failed to fetch guests" };
  }
}

// Server Action to update a guest
export async function updateGuest(guestId: string, formData: FormData) {
  try {
    const guestData = extractGuestData(formData);

    if (!guestId || !guestData.name) {
      return { error: "Guest ID and name are required" };
    }

    const guest = await db.updateGuest(guestId, guestData);

    revalidatePath("/guests");
    return { success: true, guest };
  } catch (error) {
    console.error("Error updating guest:", error);
    return { error: "Failed to update guest" };
  }
}

// Server Action to delete a guest
export async function deleteGuest(guestId: string) {
  try {
    if (!guestId) {
      return { error: "Guest ID is required" };
    }

    await db.deleteGuest(guestId);
    
    revalidatePath("/guests");
    return { success: true };
  } catch (error) {
    console.error("Error deleting guest:", error);
    return { error: "Failed to delete guest" };
  }
}

