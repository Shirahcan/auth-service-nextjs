export interface HandoffUser {
  uuid: string;
  name: string;
  email: string;
}

export interface HandoffSuccess {
  ok: true;
  user: HandoffUser;
  sessionToken: string;
  shareId: string;
  nextPath: string;
}

export type HandoffFailureReason =
  | 'expired'
  | 'consumed'
  | 'wrong_target'
  | 'unknown'
  | 'network';

export interface HandoffFailure {
  ok: false;
  reason: HandoffFailureReason;
  status?: number;
}

export type HandoffResult = HandoffSuccess | HandoffFailure;

export interface ConsumeHandoffTokenOptions {
  /** Opaque handoff token from `?token=` */
  token: string;
  /** Destination's own PHP backend base URL, e.g. `process.env.NEXT_PUBLIC_BACKEND_URL` */
  backendUrl: string;
  /** Destination's service API key (server-side env var) */
  serviceApiKey: string;
  /** Internal shared secret between this Next server and its PHP backend */
  internalToken: string;
  /** Override the default 5000ms abort timeout */
  timeoutMs?: number;
}
