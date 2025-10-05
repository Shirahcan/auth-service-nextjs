import { NextResponse } from 'next/server';

/**
 * API endpoint for getting account switcher configuration
 *
 * This endpoint provides the service API key to the client-side component
 * for handshake authentication with the iframe
 */
export async function GET() {
  const serviceApiKey = process.env.NEXT_SERVICE_API_KEY;

  if (!serviceApiKey || serviceApiKey === 'YOUR_SERVICE_API_KEY_HERE') {
    return NextResponse.json(
      {
        error: 'Service API key not configured',
        message: 'NEXT_SERVICE_API_KEY environment variable is not set',
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    serviceApiKey,
  });
}
