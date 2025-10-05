'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type {
  Session,
  AccountSwitcherConfig,
  AccountSwitcherContextValue,
  ConfirmPayload,
  PromptPayload,
  AlertPayload,
} from '../lib/types';
import { PostMessageClient } from '../lib/client';
import { MESSAGE_TYPES } from '../lib/message-protocol';

const AccountSwitcherContext = createContext<AccountSwitcherContextValue | null>(null);

export interface AccountSwitcherProviderProps extends AccountSwitcherConfig {
  children: React.ReactNode;
}

/**
 * Provider component for account switcher functionality
 * Wraps your app to provide session state and switcher methods
 */
export function AccountSwitcherProvider({
  children,
  backendUrl,
  authServiceUrl,
  serviceApiKey,
  onSessionChange,
  onAccountChange,
  onError,
  debug = false,
  dialogs,
  onConfirmRequest,
  onPromptRequest,
  onAlertRequest,
  autoResize = true,
  minHeight = 200,
  maxHeight = null,
  onResize,
  onNavigateToAddAccount,
  onNavigateToManageAccount,
  onNavigateToAvatarUpdate,
}: AccountSwitcherProviderProps) {
  const [session, setSession] = useState<Session>({
    isAuthenticated: false,
    currentUser: null,
    accounts: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const clientRef = useRef<PostMessageClient | null>(null);

  // Initialize PostMessage client
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const config: AccountSwitcherConfig = {
      backendUrl,
      authServiceUrl,
      serviceApiKey,
      onSessionChange,
      onAccountChange,
      onError,
      debug,
      dialogs,
      onConfirmRequest,
      onPromptRequest,
      onAlertRequest,
      autoResize,
      minHeight,
      maxHeight,
      onResize,
    };

    const client = new PostMessageClient(config);
    clientRef.current = client;

    // Set up session change listener
    client.on(MESSAGE_TYPES.SESSION_CHANGED, (sessionData: any) => {
      const newSession: Session = {
        isAuthenticated: sessionData.isAuthenticated || false,
        currentUser: sessionData.currentUser || null,
        accounts: sessionData.accounts || [],
      };

      setSession(newSession);
      onSessionChange?.(newSession);
    });

    // Set up account change listener
    client.on(MESSAGE_TYPES.ACCOUNT_SWITCHED, (user: any) => {
      onAccountChange?.(user);
    });

    // Set up error listener
    client.on(MESSAGE_TYPES.ERROR, (err: any) => {
      const error = new Error(err.message || 'Unknown error');
      setError(error);
      onError?.(error);
    });

    // Set up resize listener
    if (autoResize) {
      client.on(MESSAGE_TYPES.SIZE_CHANGED, (payload: any) => {
        const height = payload.height || minHeight;
        const constrainedHeight = maxHeight ? Math.min(height, maxHeight) : height;
        const finalHeight = Math.max(constrainedHeight, minHeight);

        onResize?.(finalHeight);
      });
    }

    // Set up navigation handlers
    client.on(MESSAGE_TYPES.ADD_ACCOUNT, (payload: any) => {
      if (payload.landing_url) {
        if (onNavigateToAddAccount) {
          onNavigateToAddAccount(payload.landing_url);
        } else {
          window.location.href = payload.landing_url;
        }
      }
    });

    client.on(MESSAGE_TYPES.MANAGE_ACCOUNT, (payload: any) => {
      if (payload.management_url) {
        if (onNavigateToManageAccount) {
          onNavigateToManageAccount(payload.management_url);
        } else {
          window.location.href = payload.management_url;
        }
      }
    });

    client.on(MESSAGE_TYPES.UPDATE_AVATAR, (payload: any) => {
      if (payload.avatar_url) {
        if (onNavigateToAvatarUpdate) {
          onNavigateToAvatarUpdate(payload.avatar_url);
        } else {
          window.location.href = payload.avatar_url;
        }
      }
    });

    // Set up dialog handlers
    if (dialogs?.enabled !== false) {
      // Confirm dialog
      client.on(MESSAGE_TYPES.CONFIRM_REQUEST, async (data: any) => {
        const { requestId, payload } = data;

        try {
          let result: boolean;

          if (onConfirmRequest) {
            result = await onConfirmRequest(payload as ConfirmPayload);
          } else {
            // Default browser confirm
            result = window.confirm(payload.message);
          }

          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {
            confirmed: result,
          });
        } catch (err) {
          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {
            confirmed: false,
          });
        }
      });

      // Prompt dialog
      client.on(MESSAGE_TYPES.PROMPT_REQUEST, async (data: any) => {
        const { requestId, payload } = data;

        try {
          let result: string | null;

          if (onPromptRequest) {
            result = await onPromptRequest(payload as PromptPayload);
          } else {
            // Default browser prompt
            result = window.prompt(payload.message, payload.defaultValue || '');
          }

          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {
            value: result,
          });
        } catch (err) {
          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {
            value: null,
          });
        }
      });

      // Alert dialog
      client.on(MESSAGE_TYPES.ALERT_REQUEST, async (data: any) => {
        const { requestId, payload } = data;

        try {
          if (onAlertRequest) {
            await onAlertRequest(payload as AlertPayload);
          } else {
            // Default browser alert
            window.alert(payload.message);
          }

          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {});
        } catch (err) {
          client.sendDialogResponse(MESSAGE_TYPES.REQUEST_RESPONSE, requestId, {});
        }
      });
    }

    return () => {
      client.destroy();
      clientRef.current = null;
    };
  }, []);

  const switchAccount = useCallback(async (userUuid: string) => {
    if (!clientRef.current) throw new Error('Client not initialized');

    setIsLoading(true);
    setError(null);

    try {
      await clientRef.current.switchAccount(userUuid);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addAccount = useCallback(async () => {
    if (!clientRef.current) throw new Error('Client not initialized');

    try {
      await clientRef.current.addAccount();
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  const manageAccount = useCallback(async () => {
    if (!clientRef.current) throw new Error('Client not initialized');

    try {
      await clientRef.current.manageAccount();
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  const updateAvatar = useCallback(async () => {
    if (!clientRef.current) throw new Error('Client not initialized');

    try {
      await clientRef.current.updateAvatar();
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    }
  }, []);

  const logoutAccount = useCallback(async (userUuid: string) => {
    if (!clientRef.current) throw new Error('Client not initialized');

    setIsLoading(true);
    setError(null);

    try {
      await clientRef.current.logoutAccount(userUuid);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    if (!clientRef.current) throw new Error('Client not initialized');

    setIsLoading(true);
    setError(null);

    try {
      await clientRef.current.logoutAll();
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!clientRef.current) throw new Error('Client not initialized');

    setIsLoading(true);
    setError(null);

    try {
      const sessionData = await clientRef.current.getSession();
      setSession(sessionData);
    } catch (err) {
      const error = err as Error;
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerIframe = useCallback((iframe: HTMLIFrameElement, origin: string) => {
    if (!clientRef.current) {
      console.warn('[AccountSwitcherProvider] Client not initialized, cannot register iframe');
      return;
    }

    clientRef.current.setIframe(iframe, origin);
  }, []);

  const value: AccountSwitcherContextValue = {
    session,
    isLoading,
    error,
    switchAccount,
    addAccount,
    manageAccount,
    updateAvatar,
    logoutAccount,
    logoutAll,
    refresh,
    registerIframe,
  };

  return (
    <AccountSwitcherContext.Provider value={value}>
      {children}
    </AccountSwitcherContext.Provider>
  );
}

/**
 * Hook to access the account switcher context
 * @throws Error if used outside of AccountSwitcherProvider
 */
export function useAccountSwitcherContext() {
  const context = useContext(AccountSwitcherContext);

  if (!context) {
    throw new Error(
      'useAccountSwitcherContext must be used within AccountSwitcherProvider'
    );
  }

  return context;
}
