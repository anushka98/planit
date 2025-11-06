"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Server Action to create a new event
export async function createEvent(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const date = formData.get("date") as string;
    const time = formData.get("time") as string;
    const venue = formData.get("venue") as string;
    const description = formData.get("description") as string;

    if (!name || !type || !date) {
      return { error: "Name, type, and date are required" };
    }

    const event = await db.createEvent({
      name,
      type,
      date,
      time,
      venue,
      description,
    });

    revalidatePath("/events");
    return { success: true, event };
  } catch (error) {
    console.error("Error creating event:", error);
    return { error: "Failed to create event" };
  }
}

// Server Action to get all events
export async function getEvents() {
  try {
    const events = await db.getEvents();
    return { success: true, events };
  } catch (error) {
    console.error("Error fetching events:", error);
    return { error: "Failed to fetch events" };
  }
}

// Server Action to get a single event by ID
export async function getEventById(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const event = await db.getEventById(eventId);
    
    if (!event) {
      return { error: "Event not found" };
    }

    return { success: true, event };
  } catch (error) {
    console.error("Error fetching event:", error);
    return { error: "Failed to fetch event" };
  }
}

// Server Action to update event's total budget
export async function updateEventTotalBudget(eventId: string, totalBudget: number) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    if (isNaN(totalBudget) || totalBudget < 0) {
      return { error: "Valid budget amount is required" };
    }

    const event = await db.updateEventTotalBudget(eventId, totalBudget);
    
    revalidatePath(`/events/${eventId}/budget`);
    revalidatePath(`/events/${eventId}`);
    return { success: true, event };
  } catch (error) {
    console.error("Error updating event total budget:", error);
    return { error: "Failed to update total budget" };
  }
}

// Server Action to update an event
export async function updateEvent(eventId: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const date = formData.get("date") as string;
    const time = formData.get("time") as string;
    const venue = formData.get("venue") as string;
    const description = formData.get("description") as string;
    const totalBudget = formData.get("totalBudget") ? parseFloat(formData.get("totalBudget") as string) : undefined;

    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const event = await db.updateEvent(eventId, {
      name,
      type,
      date,
      time,
      venue,
      description,
      totalBudget,
    });

    revalidatePath("/events");
    revalidatePath(`/events/${eventId}`);
    return { success: true, event };
  } catch (error) {
    console.error("Error updating event:", error);
    return { error: "Failed to update event" };
  }
}

// Server Action to delete an event
export async function deleteEvent(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    await db.deleteEvent(eventId);
    
    revalidatePath("/events");
    return { success: true };
  } catch (error) {
    console.error("Error deleting event:", error);
    return { error: "Failed to delete event" };
  }
}

