/**
 * Message types for PostMessage communication between iframe and parent window
 */
export const MESSAGE_TYPES = {
  // Handshake messages
  READY: 'READY',                          // iframe → host: Iframe loaded and ready
  HANDSHAKE: 'HANDSHAKE',                  // host → iframe: Host origin identification
  HANDSHAKE_ACK: 'HANDSHAKE_ACK',          // iframe → host: Origin validated, connection established

  // Unified Action Protocol (new)
  ACTION_REQUEST: 'ACTION_REQUEST',        // host → iframe: Unified action request
  URL_REDIRECT: 'URL_REDIRECT',            // iframe → host: Unified navigation request

  // Account query messages (legacy - kept for backward compatibility)
  GET_ACCOUNTS: 'GET_ACCOUNTS',            // host → iframe: Request account list
  ACCOUNTS_DATA: 'ACCOUNTS_DATA',          // iframe → host: Send account data

  // Account action messages (legacy - kept for backward compatibility)
  SWITCH_ACCOUNT: 'SWITCH_ACCOUNT',        // host → iframe: Request account switch
  ACCOUNT_SWITCHED: 'ACCOUNT_SWITCHED',    // iframe → host: Account switch completed
  ADD_ACCOUNT: 'ADD_ACCOUNT',              // host → iframe: Request add account flow
  ACCOUNT_ADDED: 'ACCOUNT_ADDED',          // iframe → host: Account added successfully
  MANAGE_ACCOUNT: 'MANAGE_ACCOUNT',        // iframe → host: Request account management flow
  UPDATE_AVATAR: 'UPDATE_AVATAR',          // iframe → host: Request avatar update flow
  LOGOUT_ACCOUNT: 'LOGOUT_ACCOUNT',        // host → iframe: Request logout specific account
  ACCOUNT_LOGGED_OUT: 'ACCOUNT_LOGGED_OUT', // iframe → host: Account logged out
  LOGOUT_ALL: 'LOGOUT_ALL',                // host → iframe: Request logout all accounts
  ALL_LOGGED_OUT: 'ALL_LOGGED_OUT',        // iframe → host: All accounts logged out

  // Interactive request messages (iframe → host)
  CONFIRM_REQUEST: 'CONFIRM_REQUEST',      // iframe → host: Request user confirmation
  PROMPT_REQUEST: 'PROMPT_REQUEST',        // iframe → host: Request user text input
  ALERT_REQUEST: 'ALERT_REQUEST',          // iframe → host: Request user acknowledgment
  REQUEST_RESPONSE: 'REQUEST_RESPONSE',    // host → iframe: Response to interactive request

  // Event notifications
  SESSION_CHANGED: 'SESSION_CHANGED',      // iframe → host: Session state changed
  TOKEN_REFRESHED: 'TOKEN_REFRESHED',      // iframe → host: Auth token refreshed
  SIZE_CHANGED: 'SIZE_CHANGED',            // iframe → host: Content height changed

  // External session management
  SET_SESSION: 'SET_SESSION',              // host → iframe: Set session from external login
  SESSION_SET: 'SESSION_SET',              // iframe → host: Confirm session was set

  // Page context messages
  SET_PAGE_URL: 'SET_PAGE_URL',            // host → iframe: Update current page URL

  // Error messages
  ERROR: 'ERROR',                          // both ways: Error notification
  UNAUTHORIZED: 'UNAUTHORIZED',            // iframe → host: Origin not authorized
} as const;

/**
 * PostMessage message structure
 */
export interface PostMessageData {
  type: string;
  payload?: any;
  requestId?: string;
  timestamp?: number;
  version?: string;
}

/**
 * Session change event payload
 */
export interface SessionChangedPayload {
  isAuthenticated: boolean;
  currentUser: any;
  accounts: any[];
}

/**
 * Account switched event payload
 */
export interface AccountSwitchedPayload {
  uuid: string;
  name: string;
  email: string;
  avatar_url?: string;
}

/**
 * Error event payload
 */
export interface ErrorPayload {
  message: string;
  code?: string;
  details?: any;
}

/**
 * Resize event payload
 */
export interface ResizePayload {
  height: number;
}

/**
 * Action request payload (Unified Action Protocol)
 */
export interface ActionRequestPayload {
  action: string;
  params: Record<string, any>;
}

/**
 * URL redirect payload (Unified Action Protocol)
 */
export interface UrlRedirectPayload {
  url: string;
  reason?: string;
  openInNewTab?: boolean;
}
