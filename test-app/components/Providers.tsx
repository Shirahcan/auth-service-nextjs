'use client';

import { AccountSwitcherProvider } from '@benbraide/auth-service-nextjs';
import { useEffect, useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://api.example.com';
  const authServiceUrl = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'https://auth.example.com';
  const debugMode = process.env.NEXT_PUBLIC_DEBUG_MODE === 'true';
  const [serviceApiKey, setServiceApiKey] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch service API key from server-side endpoint
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/account-switcher/config');
        if (response.ok) {
          const data = await response.json();
          setServiceApiKey(data.serviceApiKey);
        } else {
          console.error('[Providers] Failed to fetch config:', await response.text());
        }
      } catch (error) {
        console.error('[Providers] Error fetching config:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConfig();
  }, []);

  // Wait for API key to be loaded
  if (isLoading) {
    return <div>Loading configuration...</div>;
  }

  return (
    <AccountSwitcherProvider
      backendUrl={backendUrl}
      authServiceUrl={authServiceUrl}
      serviceApiKey={serviceApiKey}
      debug={debugMode}
      // Session change callback
      onSessionChange={(session) => {
        console.log('[Test App] Session changed:', session);
        if (session.isAuthenticated) {
          console.log('[Test App] User authenticated:', session.currentUser?.name);
          console.log('[Test App] Available accounts:', session.accounts.length);
        } else {
          console.log('[Test App] User not authenticated');
        }
      }}
      // Account change callback
      onAccountChange={(user) => {
        console.log('[Test App] Account switched to:', user);
        // In a real app, you might want to reload data or navigate
        // window.location.reload();
      }}
      // Error callback
      onError={(error) => {
        console.error('[Test App] Error occurred:', error.message);
        // In a real app, you might want to show a toast notification
        // toast.error(error.message);
      }}
      // Auto-resize configuration
      autoResize={true}
      minHeight={200}
      maxHeight={null} // Unlimited
      onResize={(height) => {
        console.log('[Test App] Iframe resized to:', height, 'px');
      }}
      // Dialog handlers (using default browser dialogs)
      // You can replace these with custom UI library dialogs (e.g., SweetAlert2)
      onConfirmRequest={async (payload) => {
        console.log('[Test App] Confirm requested:', payload);
        const result = window.confirm(
          `${payload.title ? payload.title + '\n\n' : ''}${payload.message}`
        );
        console.log('[Test App] Confirm result:', result);
        return result;
      }}
      onPromptRequest={async (payload) => {
        console.log('[Test App] Prompt requested:', payload);
        const result = window.prompt(
          `${payload.title ? payload.title + '\n\n' : ''}${payload.message}`,
          payload.defaultValue || ''
        );
        console.log('[Test App] Prompt result:', result);
        return result;
      }}
      onAlertRequest={async (payload) => {
        console.log('[Test App] Alert requested:', payload);
        window.alert(`${payload.title ? payload.title + '\n\n' : ''}${payload.message}`);
      }}
      // Navigation handlers
      onNavigateToAddAccount={(url) => {
        console.log('[Test App] Navigate to add account:', url);
        // Default behavior: window.location.href = url
        // You can override with Next.js router: router.push(url)
        window.location.href = url;
      }}
      onNavigateToManageAccount={(url) => {
        console.log('[Test App] Navigate to manage account:', url);
        // Default behavior: window.location.href = url
        window.location.href = url;
      }}
      onNavigateToAvatarUpdate={(url) => {
        console.log('[Test App] Navigate to avatar update:', url);
        // Default behavior: window.location.href = url
        window.location.href = url;
      }}
      // Dialog configuration
      dialogs={{
        enabled: true,
        closeOnOverlayClick: true,
        closeOnEscape: true,
      }}
    >
      {children}
    </AccountSwitcherProvider>
  );
}
