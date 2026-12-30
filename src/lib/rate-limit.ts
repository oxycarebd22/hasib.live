/**
 * Result of a single rate-limit consume attempt.
 */
export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

/**
 * Rate limit adapter interface.
 *
 * Implementations may be backed by Redis, a database, or an in-memory store.
 * The `consume` method atomically increments the counter for `key` within the
 * sliding/reset window and reports whether the request is allowed.
 */
export interface RateLimitAdapter {
  consume(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<RateLimitResult>;
}

export type RateLimitOptions = {
  limit?: number;
  windowSeconds?: number;
  adapter?: RateLimitAdapter;
};

interface RateLimitWindowEntry {
  count: number;
  resetAt: number;
}

/**
 * Global singleton store used by the default in-memory adapter.
 *
 * Stored on `globalThis` so it survives HMR reloads in development instead of
 * being recreated on every module re-evaluation.
 */
declare global {
  // eslint-disable-next-line no-var
  var __rateLimitStore: Map<string, RateLimitWindowEntry> | undefined;
}

const STORE: Map<string, RateLimitWindowEntry> =
  globalThis.__rateLimitStore ?? (globalThis.__rateLimitStore = new Map());

function cleanupExpired(store: Map<string, RateLimitWindowEntry>, now: number): void {
  for (const [key, entry] of store.entries()) {
    if (now >= entry.resetAt) {
      store.delete(key);
    }
  }
}

/**
 * In-memory rate limit adapter backed by a `Map<string, { count, resetAt }>`.
 *
 * Each key tracks a request count and the time at which the current window
 * resets. Expired entries are lazily removed on each consume call.
 *
 * Limitations:
 * - Single-instance only: state lives in the current process memory, so it does
 *   not work across multiple server instances or serverless function invocations.
 * - Not production-grade for multi-instance deployments. Use a Redis-backed
 *   adapter (implementing {@link RateLimitAdapter}) instead when running behind
 *   a load balancer or on more than one node.
 */
export class InMemoryRateLimitAdapter implements RateLimitAdapter {
  private readonly store: Map<string, RateLimitWindowEntry>;

  constructor(store?: Map<string, RateLimitWindowEntry>) {
    this.store = store ?? STORE;
  }

  async consume(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowMs = Math.max(1, windowSeconds) * 1000;

    cleanupExpired(this.store, now);

    let entry = this.store.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      this.store.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, limit - entry.count);
    const allowed = entry.count <= limit;
    const retryAfterSeconds = allowed
      ? 0
      : Math.ceil((entry.resetAt - now) / 1000);

    return { allowed, remaining, retryAfterSeconds };
  }
}

/**
 * Default adapter instance. Single-process, in-memory.
 * See {@link InMemoryRateLimitAdapter} for multi-instance limitations.
 */
export const defaultRateLimitAdapter = new InMemoryRateLimitAdapter();

function envNumber(name: string, fallback: number): number {
  const raw =
    typeof process !== "undefined" && process.env
      ? process.env[name]
      : undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Configurable rate limits via environment variables.
 */
export const RATE_LIMIT_LOGIN_MAX = envNumber("RATE_LIMIT_LOGIN_MAX", 5);
export const RATE_LIMIT_LOGIN_WINDOW = envNumber("RATE_LIMIT_LOGIN_WINDOW", 900);
export const RATE_LIMIT_TOTP_MAX = envNumber("RATE_LIMIT_TOTP_MAX", 5);
export const RATE_LIMIT_TOTP_WINDOW = envNumber("RATE_LIMIT_TOTP_WINDOW", 300);

/**
 * Convenience wrapper around {@link RateLimitAdapter.consume}.
 *
 * Defaults to the login limits when `limit`/`windowSeconds` are omitted.
 */
export async function rateLimit(
  key: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const adapter = options.adapter ?? defaultRateLimitAdapter;
  return adapter.consume(
    key,
    options.limit ?? RATE_LIMIT_LOGIN_MAX,
    options.windowSeconds ?? RATE_LIMIT_LOGIN_WINDOW,
  );
}

// IPv4 dotted-quad.
const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])(?:\.(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3})$/;

// IPv6 including compressed (`::`) forms and IPv4-mapped addresses.
const IPV6_RE =
  /^(?:(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::(?:[0-9a-fA-F]{1,4}:){0,6}[0-9a-fA-F]{1,4}|(?:[0-9a-fA-F]{1,4}:){1,7}:|(?:[0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|(?:[0-9a-fA-F]{1,4}:){1,5}(?::[0-9a-fA-F]{1,4}){1,2}|(?:[0-9a-fA-F]{1,4}:){1,4}(?::[0-9a-fA-F]{1,4}){1,3}|(?:[0-9a-fA-F]{1,4}:){1,3}(?::[0-9a-fA-F]{1,4}){1,4}|(?:[0-9a-fA-F]{1,4}:){1,2}(?::[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:(?:(?::[0-9a-fA-F]{1,4}){1,6})|:(?:(?::[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(?::[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(?:ffff(?::0{1,4}){0,1}:){0,1}(?:(?:25[0-5]|(?:[0-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9])(?:\.(?:25[0-5]|(?:[0-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]))){3})|(?:[0-9a-fA-F]{1,4}:){1,4}:(?:(?:25[0-5]|(?:[0-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9])(?:\.(?:25[0-5]|(?:[0-9]|[1-9][0-9]|1[0-9][0-9]|2[0-4][0-9]))){3}))))$/;

function isValidIp(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) return false;
  return IPV4_RE.test(trimmed) || IPV6_RE.test(trimmed);
}

/**
 * Trusted proxies parsed from the `TRUSTED_PROXIES` env var (comma-separated).
 *
 * Note: the current implementation does not perform CIDR/range matching against
 * this list. It is read for documentation/future use; header values are accepted
 * based on syntactic IP validation alone. See `getTrustedClientIp` limitations.
 */
export const TRUSTED_PROXIES: string[] = (() => {
  const raw =
    typeof process !== "undefined" && process.env
      ? process.env.TRUSTED_PROXIES
      : undefined;
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
})();

/**
 * Extract the client IP from a Next.js/Web `Request`.
 *
 * Policy (simple, header-based):
 * 1. Prefer the `x-real-ip` header if it contains a syntactically valid IP.
 * 2. Otherwise, take the first entry of `x-forwarded-for`, strip surrounding
 *    whitespace, and use it only if it is a valid IPv4/IPv6 address.
 * 3. If no usable header is present or the value is malformed/invalid, fall back
 *    to `"unknown"`.
 *
 * Malformed headers cannot bypass the limit: an invalid IP string is rejected
 * and the function returns `"unknown"` rather than using the raw value.
 *
 * Limitations:
 * - The Next.js `Request` does not expose the direct socket/peer address, so the
 *   real connection IP cannot be verified independently of headers.
 * - `TRUSTED_PROXIES` is parsed but range-based trust is not enforced in this
 *   simple implementation; any syntactically valid IP in the headers is trusted.
 *   For strict proxy validation, implement range matching against `TRUSTED_PROXIES`
 *   before accepting forwarded headers.
 *
 * @param request - Incoming HTTP request.
 * @returns The trusted client IP string, or `"unknown"` when it cannot be determined.
 */
export function getTrustedClientIp(request: Request): string {
  const xRealIp = request.headers.get("x-real-ip");
  if (xRealIp && isValidIp(xRealIp)) {
    return xRealIp.trim();
  }

  const xForwardedFor = request.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const firstEntry = xForwardedFor.split(",")[0]?.trim();
    if (firstEntry && isValidIp(firstEntry)) {
      return firstEntry;
    }
  }

  return "unknown";
}
