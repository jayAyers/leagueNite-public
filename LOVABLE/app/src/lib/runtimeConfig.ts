export interface RuntimeConfig {
  apiBaseUrl: string;
}

let cachedConfig: RuntimeConfig | null = null;

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  if (cachedConfig) return cachedConfig;

  // 1) ENV takes precedence if present
  const envUrl = (import.meta as any)?.env?.VITE_API_URL as string | undefined;
  const normalizedEnv = normalizeBaseUrl(envUrl);
  if (normalizedEnv) {
    cachedConfig = { apiBaseUrl: normalizedEnv };
    return cachedConfig;
  }

  // 2) Try fetch public/config.local.json at dev time
  try {
    const resp = await fetch('/config.local.json', { cache: 'no-store' });
    if (resp.ok) {
      const json = await resp.json();
      const normalized = normalizeBaseUrl(json.apiBaseUrl);
      if (normalized) {
        cachedConfig = { apiBaseUrl: normalized };
        return cachedConfig;
      }
    }
  } catch {}

  // 3) Final fallback
  cachedConfig = { apiBaseUrl: 'http://localhost:7002' };
  return cachedConfig;
}

export function normalizeBaseUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let s = raw.trim();
  if (s.length === 0) return null;

  const portOnly = s.match(/^:?(\d{2,5})$/);
  if (portOnly) return `http://localhost:${portOnly[1]}`;

  if (!/^https?:\/\//i.test(s)) s = `http://${s}`;

  try {
    const u = new URL(s);
    const host = u.hostname || 'localhost';
    const port = u.port ? `:${u.port}` : '';
    return `${u.protocol}//${host}${port}`.replace(/\/$/, '');
  } catch {
    return 'http://localhost:7002';
  }
}


