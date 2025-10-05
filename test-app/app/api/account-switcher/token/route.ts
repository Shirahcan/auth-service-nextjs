import { NextResponse } from 'next/server';

/**
 * API endpoint for generating account switcher widget embed token
 *
 * This endpoint:
 * 1. Calls the auth service to generate a widget embed token
 * 2. Authenticates using X-API-Key header
 * 3. Includes service_slug in the request body
 * 4. Returns the token and embed URL to the frontend
 */
export async function GET() {
  try {
    const authServiceUrl = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL;
    const apiKey = process.env.NEXT_SERVICE_API_KEY;
    const serviceSlug = process.env.NEXT_SERVICE_SLUG;

    // Validate required environment variables
    if (!authServiceUrl || authServiceUrl === 'YOUR_AUTH_SERVICE_URL_HERE') {
      console.warn('[Token API] NEXT_PUBLIC_AUTH_SERVICE_URL not configured, returning mock data');
      return createMockResponse(authServiceUrl);
    }

    if (!apiKey || apiKey === 'YOUR_SERVICE_API_KEY_HERE') {
      console.warn('[Token API] NEXT_SERVICE_API_KEY not configured, returning mock data');
      return createMockResponse(authServiceUrl);
    }

    if (!serviceSlug || serviceSlug === 'YOUR_SERVICE_SLUG_HERE') {
      console.warn('[Token API] NEXT_SERVICE_SLUG not configured, returning mock data');
      return createMockResponse(authServiceUrl);
    }

    // Construct auth service endpoint URL
    const tokenEndpoint = `${authServiceUrl}/api/v1/widgets/embed/generate-token`;

    console.log('[Token API] Calling auth service:', tokenEndpoint);

    // Call auth service to generate embed token
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({
        service_slug: serviceSlug,
      }),
    });

    // Handle error responses
    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Token API] Auth service request failed:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });

      // Handle specific error codes
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json(
          {
            error: 'Authentication failed',
            message: 'Invalid API key or unauthorized service',
            status: response.status,
          },
          { status: 401 }
        );
      }

      return NextResponse.json(
        {
          error: 'Failed to fetch token from auth service',
          message: errorText || response.statusText,
          status: response.status,
        },
        { status: response.status }
      );
    }

    // Parse the auth service response
    const authResponse = await response.json();

    // Auth service wraps response in { success, data, ... } structure
    // Extract the actual token data from the nested structure
    const tokenData = authResponse.data || authResponse;

    console.log('[Token API] Token generated successfully:', {
      hasToken: !!tokenData.token,
      hasEmbedUrl: !!tokenData.embed_url,
      expiresAt: tokenData.expires_at,
    });

    // Return the unwrapped token data
    // Expected format for AccountSwitcher component:
    // {
    //   token: string,
    //   embed_url: string,
    //   expires_at: string
    // }

    return NextResponse.json({
      token: tokenData.token,
      embed_url: tokenData.embed_url,
      expires_at: tokenData.expires_at,
    });

  } catch (error) {
    console.error('[Token API] Error:', error);

    return NextResponse.json(
      {
        error: 'Failed to fetch token',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Create mock response for testing/development when configuration is incomplete
 */
function createMockResponse(authServiceUrl?: string) {
  const mockToken = 'mock-token-' + Date.now();
  const baseUrl = authServiceUrl || 'https://auth.example.com';

  return NextResponse.json({
    token: mockToken,
    embed_url: `${baseUrl}/widgets/embed?token=${mockToken}`,
    expires_at: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
  });
}
