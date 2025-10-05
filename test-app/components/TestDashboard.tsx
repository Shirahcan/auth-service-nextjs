'use client';

import { AccountSwitcher, AccountAvatar } from '@benbraide/auth-service-nextjs';
import { SessionDisplay } from './SessionDisplay';
import { AccountOperations } from './AccountOperations';
import { EventLogger } from './EventLogger';
import { DialogTests } from './DialogTests';
import { ConfigDisplay } from './ConfigDisplay';

/**
 * Main test dashboard component
 * Integrates all test components and the AccountSwitcher/AccountAvatar
 */
export function TestDashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Auth Service Next.js - Test Dashboard
              </h1>
              <p className="text-sm text-gray-500">
                Comprehensive testing environment for @benbraide/auth-service-nextjs
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* Account Avatar - Toggles dropdown */}
              <AccountAvatar
                size={40}
                targetId="account-switcher-dropdown"
                onAvatarClick={(user) => {
                  console.log('[Test Dashboard] Avatar clicked:', user);
                }}
              />
            </div>
          </div>
        </div>

        {/* Account Switcher Dropdown */}
        <div
          id="account-switcher-dropdown"
          style={{
            display: 'none',
            position: 'absolute',
            top: '70px',
            right: '20px',
            zIndex: 1000,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <AccountSwitcher width={360} height={500} />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-start gap-3">
            <svg className="h-6 w-6 text-blue-600 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="font-medium text-blue-900 mb-1">Welcome to the Test Dashboard</h3>
              <p className="text-sm text-blue-800">
                This dashboard tests all features of the auth-service-nextjs package including
                components, hooks, event callbacks, dialog handlers, and PostMessage communication.
                Click the avatar in the top-right to open the account switcher.
              </p>
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            <ConfigDisplay />
            <SessionDisplay />
            <AccountOperations />
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <DialogTests />
            <EventLogger maxEvents={50} />
          </div>
        </div>

        {/* Full-width Account Switcher Section */}
        <div className="mt-8">
          <div className="card">
            <h3 className="section-title">Account Switcher Widget (Embedded)</h3>
            <p className="text-sm text-gray-600 mb-4">
              This is the AccountSwitcher component embedded directly in the page (not as a dropdown).
              It communicates with the auth service via iframe and PostMessage.
            </p>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
              <AccountSwitcher width={400} height={600} />
            </div>
          </div>
        </div>

        {/* Testing Checklist */}
        <div className="mt-8">
          <div className="card">
            <h3 className="section-title">Testing Checklist</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Components</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ AccountSwitcherProvider (in layout)</li>
                  <li>✓ AccountSwitcher (embedded + dropdown)</li>
                  <li>✓ AccountAvatar (in header)</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Hooks</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ useSession (SessionDisplay)</li>
                  <li>✓ useUser (SessionDisplay)</li>
                  <li>✓ useAccountSwitcher (AccountOperations)</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Account Operations</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ Switch Account</li>
                  <li>✓ Add Account</li>
                  <li>✓ Manage Account</li>
                  <li>✓ Update Avatar</li>
                  <li>✓ Logout Account</li>
                  <li>✓ Logout All</li>
                  <li>✓ Refresh Session</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Event Handlers</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ onSessionChange</li>
                  <li>✓ onAccountChange</li>
                  <li>✓ onError</li>
                  <li>✓ onResize</li>
                  <li>✓ Dialog handlers (confirm, prompt, alert)</li>
                  <li>✓ Navigation handlers</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">PostMessage Protocol</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ READY / HANDSHAKE</li>
                  <li>✓ SESSION_CHANGED</li>
                  <li>✓ ACCOUNT_SWITCHED</li>
                  <li>✓ SIZE_CHANGED (auto-resize)</li>
                  <li>✓ ERROR handling</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">Configuration</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>✓ Debug mode</li>
                  <li>✓ Auto-resize (min/max height)</li>
                  <li>✓ Dialog configuration</li>
                  <li>✓ Custom handlers</li>
                  <li>✓ Environment variables</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            @benbraide/auth-service-nextjs Test Application •{' '}
            <a
              href="https://github.com/benbraide/auth-service-nextjs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700"
            >
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
