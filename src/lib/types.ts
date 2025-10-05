/**
 * User data structure from auth service
 */
export interface User {
  uuid: string;
  name: string;
  email: string;
  avatar_url?: string;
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

  /** Custom handler for add account navigation */
  onNavigateToAddAccount?: (url: string) => void;

  /** Custom handler for account management navigation */
  onNavigateToManageAccount?: (url: string) => void;

  /** Custom handler for avatar update navigation */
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
