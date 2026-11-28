import crypto from 'crypto';

export interface StoredSub {
  userId?: string | null;
  role?: string | null;
  subscription: PushSubscriptionJSON;
  endpoint: string;
  updatedAt?: string;
}

const memorySubscriptions = new Map<string, StoredSub>();

const ALLOWED_PUSH_HOST_SUFFIXES = [
  '.push.services.mozilla.com',
  '.notify.windows.com',
  '.push.apple.com',
];

const ALLOWED_PUSH_HOSTS = new Set([
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
]);

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || /^(\d+\.){3}\d+$/.test(host) || host.includes(':')) return false;
    if (ALLOWED_PUSH_HOSTS.has(host)) return true;
    return ALLOWED_PUSH_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
  } catch {
    return false;
  }
}

export function hashEndpoint(endpoint: string): string {
  return crypto.createHash('sha256').update(endpoint).digest('hex');
}

export function getMemorySubscriptions(): StoredSub[] {
  return Array.from(memorySubscriptions.values());
}

export function getMemorySubscriptionCount(): number {
  return memorySubscriptions.size;
}

export function setMemorySubscription(key: string, sub: StoredSub): void {
  memorySubscriptions.set(key, sub);
}

export function deleteMemorySubscriptionForUser(userId: string, endpoint?: string): void {
  if (endpoint) {
    const existing = memorySubscriptions.get(endpoint);
    if (existing && existing.userId === userId) {
      memorySubscriptions.delete(endpoint);
    }
  } else {
    for (const [key, value] of memorySubscriptions.entries()) {
      if (value.userId === userId) {
        memorySubscriptions.delete(key);
      }
    }
  }
}

export function removeMemoryEndpoints(endpoints: string[]): void {
  for (const ep of endpoints) {
    const hash = hashEndpoint(ep);
    memorySubscriptions.delete(hash);
  }
}
