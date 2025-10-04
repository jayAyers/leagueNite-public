// API Configuration for multiple services
import { DEFAULT_AUTH_SERVICE_URL, DEFAULT_MAIN_API_URL, matchServiceForPath } from './router.defaults';
export interface ApiConfig {
  authServiceUrl: string;  // Port 5000 - Authentication Service
  mainApiUrl: string;      // Port 7002 - LeagueNite Main API
}

let cachedConfig: ApiConfig | null = null;

export async function loadApiConfig(): Promise<ApiConfig> {
  if (cachedConfig) {
    console.log('🔧 ApiConfig: Using cached config =', cachedConfig);
    return cachedConfig;
  }

  console.log('🔧 ApiConfig: === CONFIG LOADING START ===');
  console.log('🔧 ApiConfig: Environment =', import.meta.env.MODE);
  console.log('🔧 ApiConfig: Hostname =', window.location.hostname);

  // 1) Check for environment variables
  const envAuthUrl = (import.meta as any)?.env?.VITE_AUTH_SERVICE_URL as string | undefined;
  const envApiUrl = (import.meta as any)?.env?.VITE_MAIN_API_URL as string | undefined;
  console.log('🔧 ApiConfig: Environment variables', envAuthUrl, envApiUrl);
  if (envAuthUrl && envApiUrl) {
    console.log('🔍 ApiConfig: Environment variables found', envAuthUrl, envApiUrl);
    cachedConfig = {
      authServiceUrl: normalizeUrl(envAuthUrl) || DEFAULT_AUTH_SERVICE_URL,
      mainApiUrl: normalizeUrl(envApiUrl) || DEFAULT_MAIN_API_URL
    };
    cachedConfig = await ensureReachable(cachedConfig);
    return cachedConfig;
  }
  else {
    console.log('🔍 ApiConfig: Environment variables not found', envAuthUrl, envApiUrl);
  }

  // 2) Try to load from environment-specific config
  const isStaging = window.location.hostname.includes('staging');
  const configFile = isStaging ? '/config.staging.json' : '/config.local.json';
  console.log('🔍 ApiConfig: Loading config file:', configFile, 'for hostname:', window.location.hostname);
  
  try {
    const resp = await fetch(configFile, { cache: 'no-store' });
    if (resp.ok) {
      const json = await resp.json();
      console.log('🔍 ApiConfig: Loaded config.local.json', json);
      
      // Support both new multi-service config and legacy single URL
      if (json.authServiceUrl && json.mainApiUrl) {
        cachedConfig = {
          authServiceUrl: normalizeUrl(json.authServiceUrl) || DEFAULT_AUTH_SERVICE_URL,
          mainApiUrl: normalizeUrl(json.mainApiUrl) || DEFAULT_MAIN_API_URL
        };
        console.log('🔍 ApiConfig: Before reachability check', cachedConfig);
        // Skip reachability check for staging - trust the config
        if (isStaging) {
          console.log('🔍 ApiConfig: Skipping reachability check for staging environment');
        } else {
          cachedConfig = await ensureReachable(cachedConfig);
        }
        console.log('🔍 ApiConfig: After reachability check', cachedConfig);
        return cachedConfig;
      } else if (json.apiBaseUrl) {
        // Legacy support - use single URL for auth, port 7002 for main API
        const baseUrl = normalizeUrl(json.apiBaseUrl) || DEFAULT_AUTH_SERVICE_URL;
        cachedConfig = {
          authServiceUrl: baseUrl,
          mainApiUrl: DEFAULT_MAIN_API_URL
        };
        cachedConfig = await ensureReachable(cachedConfig);
        return cachedConfig;
      }
    }
  } catch {}

  // 3) Default configuration
  cachedConfig = {
    authServiceUrl: DEFAULT_AUTH_SERVICE_URL,
    mainApiUrl: DEFAULT_MAIN_API_URL
  };
  cachedConfig = await ensureReachable(cachedConfig);
  return cachedConfig;
}

// Get the appropriate full URL for a given API endpoint
export async function getApiUrl(endpoint: string): Promise<string> {
  const config = await loadApiConfig();
  
  const service = matchServiceForPath(endpoint);
  const baseUrl = service === 'auth' ? config.authServiceUrl : config.mainApiUrl;
  
  // Ensure endpoint starts with /
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  return `${baseUrl}${normalizedEndpoint}`;
}

function normalizeUrl(raw?: string): string | null {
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
    return null;
  }
}

// --- Reachability helpers ---
async function ensureReachable(input: ApiConfig): Promise<ApiConfig> {
  const resolved: ApiConfig = { ...input };

  // Resolve main API first (only main API ports; do NOT fall back to auth service ports)
  if (!(await isServiceReachable(resolved.mainApiUrl))) {
    const mainCandidates = [
      resolved.mainApiUrl,
      'http://localhost:52760',
      'http://127.0.0.1:52760',
      'http://localhost:7001',
      'http://127.0.0.1:7001',
      'http://localhost:7002',
      'http://127.0.0.1:7002',
      'http://localhost:7003',
      'http://127.0.0.1:7003'
    ];
    for (const c of mainCandidates) {
      if (await isServiceReachable(c)) {
        resolved.mainApiUrl = c;
        break;
      }
    }
  }

  // Resolve auth service next - try port 5000 first (dedicated auth service)
  if (!(await isServiceReachable(resolved.authServiceUrl))) {
    const authCandidates = [
      resolved.authServiceUrl,
      'https://localhost:5000',  // Dedicated auth service
      'http://localhost:5000',
      'http://127.0.0.1:5000'
    ];
    for (const c of authCandidates) {
      if (await isServiceReachable(c)) {
        resolved.authServiceUrl = c;
        break;
      }
    }
  }

  return resolved;
}

async function isServiceReachable(baseUrl: string, timeoutMs: number = 1500): Promise<boolean> {
  const healthPaths = ['/api/health', '/health/live'];
  for (const path of healthPaths) {
    const url = `${baseUrl}${path}`;
    try {
      const res = await fetchWithTimeout(url, { method: 'GET', cache: 'no-store' }, timeoutMs);
      if (res.ok || res.status === 200) return true;
    } catch {}
  }
  return false;
}

function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs: number = 1500): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const opts: RequestInit = { ...init, signal: controller.signal };
  return fetch(input, opts).finally(() => clearTimeout(id));
}