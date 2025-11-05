import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/events - Get all events
export async function GET() {
  try {
    const events = await db.getEvents();
    return NextResponse.json({ success: true, events });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

