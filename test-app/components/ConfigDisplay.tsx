'use client';

/**
 * Displays current configuration from environment variables
 * Shows what settings are being used for the test app
 */
export function ConfigDisplay() {
  const config = {
    backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'Not configured',
    authServiceUrl: process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'Not configured',
    debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
    tokenEndpoint: '/api/account-switcher/token',
  };

  const isConfigured =
    config.backendUrl !== 'Not configured' &&
    config.authServiceUrl !== 'Not configured' &&
    !config.backendUrl.includes('YOUR_') &&
    !config.authServiceUrl.includes('YOUR_');

  return (
    <div className="card">
      <h3 className="section-title">Configuration</h3>

      <div className="space-y-4">
        {/* Configuration Status */}
        <div>
          {isConfigured ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
              <svg className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <div className="font-medium text-green-800">Configuration Complete</div>
                <div className="text-sm text-green-700">
                  All required environment variables are set
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
              <svg
                className="h-5 w-5 text-yellow-600 mt-0.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <div className="font-medium text-yellow-800">Configuration Incomplete</div>
                <div className="text-sm text-yellow-700">
                  Please copy <code className="bg-white px-1 rounded">.env.local.example</code> to{' '}
                  <code className="bg-white px-1 rounded">.env.local</code> and fill in your values
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Backend URL */}
        <div>
          <label className="label">Backend URL</label>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <code className="text-sm break-all">{config.backendUrl}</code>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            NEXT_PUBLIC_BACKEND_URL - Your Laravel/Node backend API URL
          </p>
        </div>

        {/* Auth Service URL */}
        <div>
          <label className="label">Auth Service URL</label>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <code className="text-sm break-all">{config.authServiceUrl}</code>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            NEXT_PUBLIC_AUTH_SERVICE_URL - Authentication service iframe origin
          </p>
        </div>

        {/* Token Endpoint */}
        <div>
          <label className="label">Token Endpoint</label>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <code className="text-sm">{config.tokenEndpoint}</code>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Local API route that fetches the widget token from your backend
          </p>
        </div>

        {/* Debug Mode */}
        <div>
          <label className="label">Debug Mode</label>
          <div className="flex items-center gap-2">
            {config.debugMode ? (
              <span className="badge-success">Enabled</span>
            ) : (
              <span className="badge-error">Disabled</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            NEXT_PUBLIC_DEBUG_MODE - Enable verbose console logging
          </p>
        </div>

        {/* Feature Flags */}
        <div>
          <label className="label">Active Features</label>
          <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="badge-success">✓</span>
              <span>AccountSwitcherProvider</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-success">✓</span>
              <span>Auto-resize (min: 200px, max: unlimited)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-success">✓</span>
              <span>Dialog handlers (default browser dialogs)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-success">✓</span>
              <span>Navigation handlers (window.location)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-success">✓</span>
              <span>Event callbacks (console logging)</span>
            </div>
          </div>
        </div>

        {/* Quick Setup Guide */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
          <div className="font-medium text-blue-800 mb-2">Quick Setup</div>
          <ol className="list-decimal list-inside space-y-1 text-blue-700">
            <li>Copy <code className="bg-white px-1 rounded">.env.local.example</code> to <code className="bg-white px-1 rounded">.env.local</code></li>
            <li>Fill in your backend and auth service URLs</li>
            <li>Run <code className="bg-white px-1 rounded">npm install</code></li>
            <li>Run <code className="bg-white px-1 rounded">npm run dev</code></li>
            <li>Open <code className="bg-white px-1 rounded">http://localhost:8100</code></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
