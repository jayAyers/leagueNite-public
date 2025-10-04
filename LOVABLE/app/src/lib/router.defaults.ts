// Central router defaults and rules used by both dev proxy and runtime API helper

export const DEFAULT_AUTH_SERVICE_URL = 'http://localhost:5000';
export const DEFAULT_MAIN_API_URL = 'http://localhost:7004'; // Updated to match current API port

export type ServiceName = 'auth' | 'main';

// Route rules (prefix-based) → which service handles them
// Order matters; first match wins
export const ROUTE_RULES: Array<{ prefix: string; service: ServiceName }> = [
  { prefix: '/api/auth/', service: 'auth' },
  { prefix: '/auth/', service: 'auth' },
  { prefix: '/minimal-auth/', service: 'auth' },

  { prefix: '/hubs/', service: 'main' },
  { prefix: '/api/', service: 'main' },
];

export function matchServiceForPath(path: string): ServiceName {
  const clean = normalizePath(path);
  for (const rule of ROUTE_RULES) {
    if (clean.startsWith(rule.prefix)) return rule.service;
  }
  return 'main';
}

export function normalizePath(input: string): string {
  if (!input) return '/';
  if (input.startsWith('http://') || input.startsWith('https://')) {
    try {
      const u = new URL(input);
      return u.pathname + (u.search || '');
    } catch {
      return '/';
    }
  }
  return input.startsWith('/') ? input : `/${input}`;
}


