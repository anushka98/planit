import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function percentage(value: number, total: number): string {
  if (total === 0) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

export function countdown(dateString: string): { days: number; hours: number } {
  try {
    if (!dateString) return { days: 0, hours: 0 };
    
    const parts = dateString.split('-');
    let targetDate: Date;
    
    if (parts.length === 3) {
      const [year, month, day] = parts.map(Number);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        targetDate = new Date(year, month - 1, day);
      } else {
        targetDate = new Date(dateString);
      }
    } else {
      targetDate = new Date(dateString);
    }
    
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();
    
    if (diff <= 0) {
      return { days: 0, hours: 0 };
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    return { days, hours };
  } catch (error) {
    console.error('Error in countdown:', dateString, error);
    return { days: 0, hours: 0 };
  }
}

// Centralized date formatting utilities
export function formatDate(dateStr: string, format: 'long' | 'short' = 'long'): string {
  try {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: format === 'long' ? 'long' : undefined,
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    const [year, month, day] = parts.map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return dateStr;
    }
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      weekday: format === 'long' ? 'long' : undefined,
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (error) {
    console.error('Error formatting date:', dateStr, error);
    return dateStr;
  }
}

export function formatDateSimple(dateStr: string): string {
  try {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      return new Date(dateStr).toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
    }
    const [year, month, day] = parts.map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return dateStr;
    }
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  } catch (error) {
    console.error('Error formatting date:', dateStr, error);
    return dateStr;
  }
}

export function formatDateForHeader(dateStr?: string): { long: string; short: string } | null {
  if (!dateStr) return null;
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      const date = new Date(dateStr);
      return {
        long: date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        short: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
    }
    const [year, month, day] = parts.map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
    
    const date = new Date(year, month - 1, day);
    return {
      long: date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      short: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
  } catch (error) {
    console.error('Error formatting date:', dateStr, error);
    return null;
  }
}

export function calculateDaysUntil(dateStr: string): number | null {
  try {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      const eventDate = new Date(dateStr);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      eventDate.setHours(0, 0, 0, 0);
      const diffTime = eventDate.getTime() - today.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    const [year, month, day] = parts.map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return null;
    }
    const eventDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch (error) {
    console.error('Error calculating days until:', dateStr, error);
    return null;
  }
}

