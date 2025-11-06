"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Server Action to add a new task
export async function addTask(formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const assignee = formData.get("assignee") as string;
    const dueDate = formData.get("dueDate") as string;
    const status = (formData.get("status") as string) || "todo";
    const priority = (formData.get("priority") as string) || "medium";
    const eventId = formData.get("eventId") as string;

    if (!title || !eventId) {
      return { error: "Title and event ID are required" };
    }

    const task = await db.createTask({
      title,
      description,
      assignee,
      dueDate,
      status,
      priority,
      eventId,
    });

    revalidatePath("/tasks");
    return { success: true, task };
  } catch (error) {
    console.error("Error adding task:", error);
    return { error: "Failed to add task" };
  }
}

// Server Action to update task status
export async function updateTaskStatus(taskId: string, status: string) {
  try {
    if (!taskId || !status) {
      return { error: "Task ID and status are required" };
    }

    const task = await db.updateTaskStatus(taskId, status);
    
    revalidatePath("/tasks");
    return { success: true, task };
  } catch (error) {
    console.error("Error updating task status:", error);
    return { error: "Failed to update task status" };
  }
}

// Server Action to get tasks for an event
export async function getTasksForEvent(eventId: string) {
  try {
    if (!eventId) {
      return { error: "Event ID is required" };
    }

    const tasks = await db.getTasksByEvent(eventId);
    return { success: true, tasks };
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return { error: "Failed to fetch tasks" };
  }
}

// Server Action to update a task
export async function updateTask(taskId: string, formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const assignee = formData.get("assignee") as string;
    const dueDate = formData.get("dueDate") as string;
    const status = formData.get("status") as string;
    const priority = formData.get("priority") as string;

    if (!taskId) {
      return { error: "Task ID is required" };
    }

    const task = await db.updateTask(taskId, {
      title,
      description,
      assignee,
      dueDate,
      status,
      priority,
    });

    revalidatePath("/tasks");
    return { success: true, task };
  } catch (error) {
    console.error("Error updating task:", error);
    return { error: "Failed to update task" };
  }
}

// Server Action to delete a task
export async function deleteTask(taskId: string) {
  try {
    if (!taskId) {
      return { error: "Task ID is required" };
    }

    await db.deleteTask(taskId);
    
    revalidatePath("/tasks");
    return { success: true };
  } catch (error) {
    console.error("Error deleting task:", error);
    return { error: "Failed to delete task" };
  }
}

