import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    // Test 1: Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'DATABASE_URL environment variable is not set',
          hint: 'Create .env.development.local with your Neon connection string'
        },
        { status: 500 }
      );
    }

    // Test 2: Try a simple query
    const result = await sql`SELECT NOW() as current_time, version() as postgres_version`;
    
    // Test 3: Check if tables exist
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    return NextResponse.json({
      success: true,
      message: 'Database connection successful! ✅',
      connection: {
        timestamp: result[0].current_time,
        postgresVersion: result[0].postgres_version,
      },
      tables: tables.map(t => t.table_name),
      tableCount: tables.length,
      hint: tables.length === 0 
        ? 'No tables found. Run the database-schema.sql file in Neon SQL Editor.'
        : `Found ${tables.length} table(s) in your database.`
    });

  } catch (error) {
    console.error('Database connection error:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to connect to database',
        details: error instanceof Error ? error.message : 'Unknown error',
        hint: 'Check your DATABASE_URL in .env.development.local'
      },
      { status: 500 }
    );
  }
}

