'use client';

import { useState } from 'react';
import { useAccountSwitcher } from '@benbraide/auth-service-nextjs';

/**
 * Test interface for all account operations
 * Provides buttons and inputs to test each method in useAccountSwitcher
 */
export function AccountOperations() {
  const {
    switchAccount,
    addAccount,
    manageAccount,
    updateAvatar,
    logoutAccount,
    logoutAll,
    refresh,
  } = useAccountSwitcher();

  const [switchUuid, setSwitchUuid] = useState('');
  const [logoutUuid, setLogoutUuid] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{ type: string; message: string } | null>(null);

  const handleOperation = async (
    operation: string,
    fn: () => Promise<void>
  ) => {
    setLoading(operation);
    setLastResult(null);

    try {
      await fn();
      setLastResult({ type: 'success', message: `${operation} completed successfully` });
    } catch (error) {
      setLastResult({
        type: 'error',
        message: `${operation} failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="card">
      <h3 className="section-title">Account Operations</h3>

      <div className="space-y-4">
        {/* Last Result */}
        {lastResult && (
          <div
            className={`rounded-lg p-3 ${
              lastResult.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}
          >
            <div className="font-medium mb-1">
              {lastResult.type === 'success' ? '✓ Success' : '✗ Error'}
            </div>
            <div className="text-sm">{lastResult.message}</div>
          </div>
        )}

        {/* Switch Account */}
        <div>
          <label className="label">Switch Account</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter user UUID"
              value={switchUuid}
              onChange={(e) => setSwitchUuid(e.target.value)}
              className="input flex-1"
            />
            <button
              onClick={() =>
                handleOperation('Switch Account', () => switchAccount(switchUuid))
              }
              disabled={!switchUuid || loading === 'Switch Account'}
              className="btn-primary"
            >
              {loading === 'Switch Account' ? 'Switching...' : 'Switch'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Switches to a different account by UUID
          </p>
        </div>

        {/* Add Account */}
        <div>
          <label className="label">Add Account</label>
          <button
            onClick={() => handleOperation('Add Account', addAccount)}
            disabled={loading === 'Add Account'}
            className="btn-primary w-full"
          >
            {loading === 'Add Account' ? 'Processing...' : 'Add New Account'}
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Navigates to add account flow (triggers onNavigateToAddAccount)
          </p>
        </div>

        {/* Manage Account */}
        <div>
          <label className="label">Manage Account</label>
          <button
            onClick={() => handleOperation('Manage Account', manageAccount)}
            disabled={loading === 'Manage Account'}
            className="btn-primary w-full"
          >
            {loading === 'Manage Account' ? 'Processing...' : 'Manage Account'}
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Navigates to account management page (triggers onNavigateToManageAccount)
          </p>
        </div>

        {/* Update Avatar */}
        <div>
          <label className="label">Update Avatar</label>
          <button
            onClick={() => handleOperation('Update Avatar', updateAvatar)}
            disabled={loading === 'Update Avatar'}
            className="btn-primary w-full"
          >
            {loading === 'Update Avatar' ? 'Processing...' : 'Update Avatar'}
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Navigates to avatar update page (triggers onNavigateToAvatarUpdate)
          </p>
        </div>

        {/* Logout Account */}
        <div>
          <label className="label">Logout Specific Account</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter user UUID"
              value={logoutUuid}
              onChange={(e) => setLogoutUuid(e.target.value)}
              className="input flex-1"
            />
            <button
              onClick={() =>
                handleOperation('Logout Account', () => logoutAccount(logoutUuid))
              }
              disabled={!logoutUuid || loading === 'Logout Account'}
              className="btn-danger"
            >
              {loading === 'Logout Account' ? 'Logging out...' : 'Logout'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Logs out a specific account by UUID
          </p>
        </div>

        {/* Logout All */}
        <div>
          <label className="label">Logout All Accounts</label>
          <button
            onClick={() => handleOperation('Logout All', logoutAll)}
            disabled={loading === 'Logout All'}
            className="btn-danger w-full"
          >
            {loading === 'Logout All' ? 'Logging out...' : 'Logout All Accounts'}
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Logs out all accounts and clears session
          </p>
        </div>

        {/* Refresh Session */}
        <div>
          <label className="label">Refresh Session</label>
          <button
            onClick={() => handleOperation('Refresh Session', refresh)}
            disabled={loading === 'Refresh Session'}
            className="btn-secondary w-full"
          >
            {loading === 'Refresh Session' ? 'Refreshing...' : 'Refresh Session'}
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Refreshes current session state from iframe
          </p>
        </div>
      </div>
    </div>
  );
}
