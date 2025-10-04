/**
 * 🏗️ Production-Ready Configuration Manager
 * 
 * Centralized configuration management that eliminates hardcoded values
 * and provides environment-specific configuration loading.
 */

export interface EnvironmentConfig {
  name: string;
  apiBaseUrl: string;
  authServiceUrl: string;
  mainApiUrl: string;
  features: {
    enableSwagger: boolean;
    enableDebugLogging: boolean;
    skipReachabilityCheck: boolean;
  };
}

export interface ConfigManagerOptions {
  fallbackToDefaults?: boolean;
  enableEnvironmentOverrides?: boolean;
  logLevel?: 'none' | 'error' | 'warn' | 'info' | 'debug';
}

class ConfigManager {
  private static instance: ConfigManager;
  private config: EnvironmentConfig | null = null;
  private options: ConfigManagerOptions;
  private initialized = false;

  private constructor(options: ConfigManagerOptions = {}) {
    this.options = {
      fallbackToDefaults: true,
      enableEnvironmentOverrides: true,
      logLevel: 'info',
      ...options
    };
  }

  static getInstance(options?: ConfigManagerOptions): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager(options);
    }
    return ConfigManager.instance;
  }

  /**
   * Force reinitialize configuration (useful for debugging)
   */
  async forceReinitialize(): Promise<EnvironmentConfig> {
    this.initialized = false;
    this.config = null;
    return await this.initialize();
  }

  /**
   * Initialize configuration manager
   * This should be called once at app startup
   */
  async initialize(): Promise<EnvironmentConfig> {
    if (this.initialized && this.config) {
      return this.config;
    }

    try {
      this.log('info', '🔧 ConfigManager: Initializing...');
      
      // 1. Try environment variables first (highest priority)
      const envConfig = this.loadFromEnvironment();
      if (envConfig) {
        this.config = envConfig;
        this.log('info', '🔧 ConfigManager: Loaded from environment variables');
        this.initialized = true;
        return this.config;
      }

      // 2. Try environment-specific config files
      const fileConfig = await this.loadFromConfigFile();
      if (fileConfig) {
        this.config = fileConfig;
        this.log('info', '🔧 ConfigManager: Loaded from config file');
        this.initialized = true;
        return this.config;
      }

      // 3. Fall back to environment detection
      if (this.options.fallbackToDefaults) {
        this.config = this.detectEnvironment();
        this.log('warn', '🔧 ConfigManager: Using environment detection fallback');
        this.initialized = true;
        return this.config;
      }

      throw new Error('No configuration found and fallback disabled');
    } catch (error) {
      this.log('error', '🔧 ConfigManager: Initialization failed', error);
      throw error;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): EnvironmentConfig {
    if (!this.config) {
      throw new Error('ConfigManager not initialized. Call initialize() first.');
    }
    return this.config;
  }

  /**
   * Get API base URL for authentication
   */
  getAuthApiUrl(): string {
    const config = this.getConfig();
    return `${config.authServiceUrl}/api`;
  }

  /**
   * Get main API URL
   */
  getMainApiUrl(): string {
    const config = this.getConfig();
    return config.mainApiUrl;
  }

  /**
   * Check if feature is enabled
   */
  isFeatureEnabled(feature: keyof EnvironmentConfig['features']): boolean {
    const config = this.getConfig();
    return config.features[feature];
  }

  /**
   * Load configuration from environment variables
   */
  private loadFromEnvironment(): EnvironmentConfig | null {
    const authUrl = (import.meta as any)?.env?.VITE_AUTH_SERVICE_URL;
    const mainUrl = (import.meta as any)?.env?.VITE_MAIN_API_URL;
    const envName = (import.meta as any)?.env?.VITE_ENVIRONMENT_NAME;

    if (!authUrl || !mainUrl) {
      return null;
    }

    return {
      name: envName || 'environment-override',
      apiBaseUrl: authUrl,
      authServiceUrl: authUrl,
      mainApiUrl: mainUrl,
      features: {
        enableSwagger: (import.meta as any)?.env?.VITE_ENABLE_SWAGGER === 'true',
        enableDebugLogging: (import.meta as any)?.env?.VITE_DEBUG_LOGGING === 'true',
        skipReachabilityCheck: (import.meta as any)?.env?.VITE_SKIP_REACHABILITY_CHECK === 'true'
      }
    };
  }

  /**
   * Load configuration from environment-specific config files
   */
  private async loadFromConfigFile(): Promise<EnvironmentConfig | null> {
    const hostname = window.location.hostname;
    const environment = this.detectEnvironmentName(hostname);

    if (!environment) {
      return null;
    }

    try {
      const configPath = `/config.${environment}.json`;
      this.log('debug', `🔧 ConfigManager: Loading config from ${configPath}`);
      
      const response = await fetch(configPath);
      if (!response.ok) {
        this.log('debug', `🔧 ConfigManager: Config file not found: ${configPath}`);
        return null;
      }

      const configData = await response.json();
      
      return {
        name: environment,
        apiBaseUrl: configData.apiBaseUrl || configData.authServiceUrl,
        authServiceUrl: configData.authServiceUrl,
        mainApiUrl: configData.mainApiUrl,
        features: {
          enableSwagger: configData.enableSwagger || false,
          enableDebugLogging: configData.enableDebugLogging || false,
          skipReachabilityCheck: configData.skipReachabilityCheck || false
        }
      };
    } catch (error) {
      this.log('debug', '🔧 ConfigManager: Failed to load config file', error);
      return null;
    }
  }

  /**
   * Detect environment based on hostname
   */
  private detectEnvironment(): EnvironmentConfig {
    const hostname = window.location.hostname;
    const environment = this.detectEnvironmentName(hostname);

    switch (environment) {
      case 'production':
        return {
          name: 'production',
          apiBaseUrl: 'https://api.leaguenite.com',
          authServiceUrl: 'https://api.leaguenite.com',
          mainApiUrl: 'https://api.leaguenite.com',
          features: {
            enableSwagger: false,
            enableDebugLogging: false,
            skipReachabilityCheck: true
          }
        };

      case 'staging':
        return {
          name: 'staging',
          apiBaseUrl: 'https://leaguenite-api-staging-ffg6htaxdzcubkfc.eastus-01.azurewebsites.net',
          authServiceUrl: 'https://leaguenite-api-staging-ffg6htaxdzcubkfc.eastus-01.azurewebsites.net',
          mainApiUrl: 'https://leaguenite-api-staging-ffg6htaxdzcubkfc.eastus-01.azurewebsites.net',
          features: {
            enableSwagger: true,
            enableDebugLogging: true,
            skipReachabilityCheck: true
          }
        };

      case 'development':
      default:
        return {
          name: 'development',
          apiBaseUrl: 'http://localhost:7003',
          authServiceUrl: 'http://localhost:7003',
          mainApiUrl: 'http://localhost:7003',
          features: {
            enableSwagger: true,
            enableDebugLogging: true,
            skipReachabilityCheck: false
          }
        };
    }
  }

  /**
   * Detect environment name from hostname
   */
  private detectEnvironmentName(hostname: string): string | null {
    if (hostname.includes('leaguenite.com')) {
      return 'production';
    }
    if (hostname.includes('leaguenite-staging.netlify.app') || hostname.includes('staging')) {
      return 'staging';
    }
    if (hostname.includes('localhost') || hostname.includes('127.0.0.1') || hostname.includes('dev')) {
      return 'development';
    }
    return null;
  }

  /**
   * Logging utility
   */
  private log(level: string, message: string, data?: any): void {
    if (this.options.logLevel === 'none') return;
    
    const levels = ['none', 'error', 'warn', 'info', 'debug'];
    const currentLevel = levels.indexOf(this.options.logLevel);
    const messageLevel = levels.indexOf(level);
    
    if (messageLevel <= currentLevel) {
      if (data) {
        console[level as keyof Console](message, data);
      } else {
        console[level as keyof Console](message);
      }
    }
  }
}

// Export singleton instance
export const configManager = ConfigManager.getInstance();

// Export convenience functions
export const initializeConfig = () => configManager.initialize();
export const forceReinitializeConfig = () => configManager.forceReinitialize();
export const getConfig = () => configManager.getConfig();
export const getAuthApiUrl = () => configManager.getAuthApiUrl();
export const getMainApiUrl = () => configManager.getMainApiUrl();
export const isFeatureEnabled = (feature: keyof EnvironmentConfig['features']) => 
  configManager.isFeatureEnabled(feature);
