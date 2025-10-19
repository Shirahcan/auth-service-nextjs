'use client';

import { useSession, useUser } from '@benbraide/auth-service-nextjs';

/**
 * Displays current session state using hooks
 * Shows authentication status, current user, and all accounts
 */
export function SessionDisplay() {
  const { isAuthenticated, currentUser, accounts, isLoading, error } = useSession();
  const user = useUser();

  return (
    <div className="card">
      <h3 className="section-title">Session State</h3>

      <div className="space-y-4">
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center gap-2 text-blue-600">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Loading session...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-red-800 font-medium mb-1">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              Error
            </div>
            <p className="text-sm text-red-700">{error.message}</p>
          </div>
        )}

        {/* Authentication Status */}
        <div>
          <label className="label">Authentication Status</label>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <span className="badge-success">Authenticated</span>
            ) : (
              <span className="badge-error">Not Authenticated</span>
            )}
          </div>
        </div>

        {/* Current User (from useSession) */}
        <div>
          <label className="label">Current User (useSession)</label>
          {currentUser ? (
            <div className="bg-gray-50 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-3">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar.startsWith('http') ? currentUser.avatar : `/storage/${currentUser.avatar}`}
                    alt={currentUser.name}
                    className="w-12 h-12 rounded-full border-2 border-primary-500"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-500 text-white flex items-center justify-center font-semibold">
                    {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '?'}
                  </div>
                )}
                <div>
                  <div className="font-medium">{currentUser.name || 'Unknown'}</div>
                  <div className="text-sm text-gray-600">{currentUser.email || 'No email'}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500">UUID:</span>
                  <div className="font-mono bg-white px-2 py-1 rounded border mt-1">
                    {currentUser.uuid}
                  </div>
                </div>
                {currentUser.created_at && (
                  <div>
                    <span className="text-gray-500">Created:</span>
                    <div className="bg-white px-2 py-1 rounded border mt-1">
                      {new Date(currentUser.created_at).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-gray-500 italic">No current user</div>
          )}
        </div>

        {/* Current User (from useUser) - Testing the hook */}
        <div>
          <label className="label">Current User (useUser hook)</label>
          {user ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-sm">
              <span className="text-green-800 font-medium">{user.name}</span>
              <span className="text-gray-600"> ({user.email})</span>
            </div>
          ) : (
            <div className="text-gray-500 italic">No user</div>
          )}
        </div>

        {/* All Accounts */}
        <div>
          <label className="label">All Accounts ({accounts.length})</label>
          {accounts.length > 0 ? (
            <div className="space-y-2">
              {accounts.map((account, index) => (
                <div
                  key={account.uuid || `account-${index}`}
                  className={`flex items-center gap-3 p-2 rounded-lg border ${
                    account.uuid === currentUser?.uuid
                      ? 'bg-primary-50 border-primary-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  {account.avatar ? (
                    <img
                      src={account.avatar.startsWith('http') ? account.avatar : `/storage/${account.avatar}`}
                      alt={account.name}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-400 text-white flex items-center justify-center text-sm font-semibold">
                      {account.name ? account.name.charAt(0).toUpperCase() : '?'}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="text-sm font-medium">{account.name || 'Unknown'}</div>
                    <div className="text-xs text-gray-600">{account.email || 'No email'}</div>
                  </div>
                  {account.uuid === currentUser?.uuid && (
                    <span className="badge-info text-xs">Current</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic">No accounts</div>
          )}
        </div>
      </div>
    </div>
  );
}
