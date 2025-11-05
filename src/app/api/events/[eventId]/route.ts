import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/events/[eventId] - Get specific event
export async function GET(
  request: Request,
  { params }: { params: { eventId: string } }
) {
  try {
    const event = await db.getEventById(params.eventId);
    
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch event' },
      { status: 500 }
    );
  }
}

