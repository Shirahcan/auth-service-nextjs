import type { UrlRedirectPayload as UrlRedirectPayloadType } from './message-protocol';
import type { PostMessageClient } from './client';

/**
 * User data structure from auth service
 */
export interface User {
  uuid: string;
  name: string;
  email: string;
  avatar?: string;
  created_at?: string;
}

/**
 * Session state containing authentication status and user data
 */
export interface Session {
  isAuthenticated: boolean;
  currentUser: User | null;
  accounts: User[];
}

/**
 * Dialog configuration for interactive prompts
 */
export interface DialogConfig {
  enabled?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
}

/**
 * Configuration for the AccountSwitcher provider
 */
export interface AccountSwitcherConfig {
  /** Backend API URL (e.g., Laravel backend) */
  backendUrl: string;

  /** Auth service URL (optional, for iframe origin) */
  authServiceUrl?: string;

  /** Service API key for handshake authentication */
  serviceApiKey?: string;

  /** Callback when session changes */
  onSessionChange?: (session: Session) => void;

  /** Callback when account is switched */
  onAccountChange?: (user: User) => void;

  /** Callback when error occurs */
  onError?: (error: Error) => void;

  /** Enable debug logging */
  debug?: boolean;

  /** Dialog configuration */
  dialogs?: DialogConfig;

  /** Custom confirm handler */
  onConfirmRequest?: (payload: ConfirmPayload) => Promise<boolean>;

  /** Custom prompt handler */
  onPromptRequest?: (payload: PromptPayload) => Promise<string | null>;

  /** Custom alert handler */
  onAlertRequest?: (payload: AlertPayload) => Promise<void>;

  /** Enable auto-resize */
  autoResize?: boolean;

  /** Minimum iframe height (pixels) */
  minHeight?: number;

  /** Maximum iframe height (pixels) */
  maxHeight?: number | null;

  /** Callback when iframe is resized */
  onResize?: (height: number) => void;

  /**
   * Unified navigation handler (Unified Action Protocol)
   * Handles all URL redirects with reason and tab preference
   */
  onNavigate?: (payload: UrlRedirectPayloadType) => void;

  /**
   * Custom handler for add account navigation
   * @deprecated Use onNavigate instead for better extensibility
   */
  onNavigateToAddAccount?: (url: string) => void;

  /**
   * Custom handler for account management navigation
   * @deprecated Use onNavigate instead for better extensibility
   */
  onNavigateToManageAccount?: (url: string) => void;

  /**
   * Custom handler for avatar update navigation
   * @deprecated Use onNavigate instead for better extensibility
   */
  onNavigateToAvatarUpdate?: (url: string) => void;
}

/**
 * Context value provided by AccountSwitcherProvider
 */
export interface AccountSwitcherContextValue {
  session: Session;
  isLoading: boolean;
  error: Error | null;
  switchAccount: (userUuid: string) => Promise<void>;
  addAccount: () => Promise<void>;
  manageAccount: () => Promise<void>;
  updateAvatar: () => Promise<void>;
  logoutAccount: (userUuid: string) => Promise<void>;
  logoutAll: () => Promise<void>;
  refresh: () => Promise<void>;
  registerIframe: (iframe: HTMLIFrameElement, origin: string) => void;
  /** The frame left the page (1.6.7): forgotten if it is the registered one. Optional, so host fallbacks need not add it. */
  unregisterIframe?: (iframe: HTMLIFrameElement) => void;
  /**
   * The live PostMessage client, or `null` until the provider's mount effect
   * has initialized it. Consumers that talk to the iframe directly — e.g. the
   * cross-product handoff — must wait for this to become non-null. Exposed for
   * `sharing/multiAccountAutoAdd`.
   */
  client: PostMessageClient | null;
  /**
   * Fire a fully-enveloped, fire-and-forget message at the auth-service iframe
   * (auto-attaches requestId/timestamp/version). No-ops until the client +
   * iframe are ready. Exposed for the handoff flow.
   */
  sendMessage: (type: string, payload?: unknown) => void;
}

/**
 * Payload for confirm dialog
 */
export interface ConfirmPayload {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'info' | 'warning' | 'danger' | 'error' | 'success';
}

/**
 * Payload for prompt dialog
 */
export interface PromptPayload {
  title?: string;
  message: string;
  defaultValue?: string;
  placeholder?: string;
  variant?: 'info' | 'warning' | 'danger' | 'error' | 'success';
}

/**
 * Payload for alert dialog
 */
export interface AlertPayload {
  title?: string;
  message: string;
  variant?: 'info' | 'warning' | 'danger' | 'error' | 'success';
}

/**
 * PostMessage event types
 */
export type PostMessageEventType =
  | 'SESSION_CHANGED'
  | 'ACCOUNT_SWITCHED'
  | 'ERROR'
  | 'READY'
  | 'HANDSHAKE_ACK'
  | 'RESIZE';

/**
 * PostMessage event handler
 */
export type PostMessageEventHandler<T = any> = (payload: T) => void;

/**
 * URL redirect payload (re-exported from message-protocol for convenience)
 */
export type { UrlRedirectPayload } from './message-protocol';

/**
 * Payload for setting session data from external login
 */
export interface SetSessionPayload {
  isAuthenticated: boolean;
  currentUser: {
    uuid: string;
    name: string;
    email: string;
    avatar?: string;
    roles?: string[];
    auth_token?: string;
  };
  accounts: Array<{
    uuid: string;
    name: string;
    email: string;
    avatar?: string;
    is_active: boolean;
    is_primary: boolean;
    roles?: string[];
  }>;
  token: string;
  session_id: string;
}
