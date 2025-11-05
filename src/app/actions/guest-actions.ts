"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Server Action to add a new guest
export async function addGuest(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const rsvp = (formData.get("rsvp") as string) || "pending";
    const plusOne = formData.get("plusOne") === "true";
    const dietary = formData.get("dietary") as string;
    const eventId = formData.get("eventId") as string;

    if (!name || !email || !eventId) {
      return { error: "Name, email, and event ID are required" };
    }

    const guest = await db.createGuest({
      name,
      email,
      phone,
      rsvp,
      plusOne,
      dietary,
      eventId,
    });

    revalidatePath("/guests");
    return { success: true, guest };
  } catch (error) {
    console.error("Error adding guest:", error);
    return { error: "Failed to add guest" };
  }
}

// Server Action to update guest RSVP
export async function updateGuestRSVP(guestId: string, rsvp: string) {
  try {
    if (!guestId || !rsvp) {
      return { error: "Guest ID and RSVP status are required" };
    }

    const guest = await db.updateGuestRSVP(guestId, rsvp);
    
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

