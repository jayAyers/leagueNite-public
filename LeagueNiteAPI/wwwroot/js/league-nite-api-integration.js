// ═══════════════════════════════════════════════════════════
//               LEAGUE NITE API INTEGRATION
// This seamlessly integrates your existing code with .NET 9 API
// and AuthService for unified authentication
// ═══════════════════════════════════════════════════════════

class LeagueNiteAPIIntegration {
  constructor() {
    this.apiBase = 'http://localhost:52759/api';
    this.authBase = 'http://localhost:4000';
    this.isOnline = navigator.onLine;
    this.authToken = localStorage.getItem('leaguenite_auth_token');
    this.syncQueue = JSON.parse(localStorage.getItem('leaguenite_sync_queue') || '[]');
    
    // App-specific data storage
    this.leagues = [];
    this.sessions = [];
    this.statistics = [];
    this.shopItems = [];
    
    // User profile data (shared with AuthService)
    this.userProfile = null;
    
    console.log('🔌 LeagueNite API Integration initialized');
    this.setupServiceWorkerListeners();
    this.initialize();
  }

  async initialize() {
    // Set up network monitoring
    this.setupNetworkListeners();
    
    // Check authentication status
    await this.checkAuthStatus();
    
    // Load data with fallback strategy
    await this.loadAllData();
    
    // Process any pending sync operations
    if (this.isOnline) {
      this.processSyncQueue();
    }
    
    // Check cached data status
    this.checkCachedDataStatus();
    
    // Initialize app switcher
    this.initializeAppSwitcher();
  }

  // ═══════════════════════════════════════════════════════════
  //                    AUTHENTICATION
  // ═══════════════════════════════════════════════════════════

  async checkAuthStatus() {
    if (this.authToken) {
      try {
        // Verify token is still valid
        const response = await this.makeAuthenticatedRequest(`${this.authBase}/auth/profile`);
        if (response.ok) {
          this.userProfile = await response.json();
          console.log('✅ User authenticated:', this.userProfile.email);
          this.updateUserInterface();
        } else {
          // Token expired, try to refresh
          await this.refreshToken();
        }
      } catch (error) {
        console.log('❌ Auth check failed:', error);
        this.logout();
      }
    }
  }

  async login(email, password) {
    try {
      const response = await fetch(`${this.authBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const authData = await response.json();
        this.authToken = authData.token;
        localStorage.setItem('leaguenite_auth_token', authData.token);
        localStorage.setItem('leaguenite_refresh_token', authData.refreshToken);
        
        // Get user profile
        this.userProfile = authData.user;
        
        // Reload data with authentication
        await this.loadAllData();
        
        // Update UI
        this.updateUserInterface();
        
        // Dispatch login event
        window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: authData }));
        
        console.log('✅ Logged in successfully');
        this.showStatus('✅ Welcome to LeagueNite!', 'success');
        return authData;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
    } catch (error) {
      console.log('❌ Login failed:', error);
      this.showStatus(`❌ Login failed: ${error.message}`, 'error');
      throw error;
    }
  }

  async register(email, password, confirmPassword, firstName, lastName) {
    try {
      const response = await fetch(`${this.authBase}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirmPassword, firstName, lastName })
      });

      if (response.ok) {
        const authData = await response.json();
        this.authToken = authData.token;
        localStorage.setItem('leaguenite_auth_token', authData.token);
        localStorage.setItem('leaguenite_refresh_token', authData.refreshToken);
        
        // Get user profile
        this.userProfile = authData.user;
        
        // Reload data with authentication
        await this.loadAllData();
        
        // Update UI
        this.updateUserInterface();
        
        // Dispatch registration event
        window.dispatchEvent(new CustomEvent('userRegistered', { detail: authData }));
        
        console.log('✅ Registered successfully');
        this.showStatus('✅ Welcome to LeagueNite!', 'success');
        return authData;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }
    } catch (error) {
      console.log('❌ Registration failed:', error);
      this.showStatus(`❌ Registration failed: ${error.message}`, 'error');
      throw error;
    }
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('leaguenite_refresh_token');
    if (!refreshToken) {
      this.logout();
      return false;
    }

    try {
      const response = await fetch(`${this.authBase}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (response.ok) {
        const authData = await response.json();
        this.authToken = authData.token;
        localStorage.setItem('leaguenite_auth_token', authData.token);
        localStorage.setItem('leaguenite_refresh_token', authData.refreshToken);
        
        console.log('✅ Token refreshed successfully');
        return true;
      } else {
        console.log('❌ Token refresh failed');
        this.logout();
        return false;
      }
    } catch (error) {
      console.log('❌ Token refresh error:', error);
      this.logout();
      return false;
    }
  }

  logout() {
    this.authToken = null;
    this.userProfile = null;
    localStorage.removeItem('leaguenite_auth_token');
    localStorage.removeItem('leaguenite_refresh_token');
    localStorage.removeItem('leaguenite_cached_leagues');
    localStorage.removeItem('leaguenite_cached_sessions');
    
    // Clear service worker cache
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'CLEAR_CACHE',
        data: { cacheName: 'leaguenite-api-v1.0.0' }
      });
    }
    
    // Dispatch logout event
    window.dispatchEvent(new CustomEvent('userLoggedOut'));
    
    // Update UI
    this.updateUserInterface();
    
    console.log('👋 Logged out');
    this.showStatus('👋 Logged out', 'info');
  }

  // ═══════════════════════════════════════════════════════════
  //                    DATA LOADING
  // ═══════════════════════════════════════════════════════════

  async loadAllData() {
    console.log('📥 Loading LeagueNite data...');
    
    try {
      // Try to load from API first (if online and authenticated)
      if (this.isOnline && this.authToken) {
        await this.loadFromAPI();
      } else {
        // Fallback to cached data
        await this.loadFromCache();
      }
    } catch (error) {
      console.log('⚠️ API loading failed, using fallback data:', error);
      await this.loadFromCache();
    }
  }

  async loadFromAPI() {
    console.log('🌐 Loading from .NET API...');
    
    try {
      // Load data in parallel
      const [leaguesResponse, sessionsResponse, statisticsResponse, shopResponse] = await Promise.all([
        this.makeAuthenticatedRequest(`${this.apiBase}/leagues`),
        this.makeAuthenticatedRequest(`${this.apiBase}/sessions`),
        this.makeAuthenticatedRequest(`${this.apiBase}/statistics`),
        this.makeAuthenticatedRequest(`${this.apiBase}/shop`)
      ]);

      if (leaguesResponse.ok && sessionsResponse.ok && statisticsResponse.ok && shopResponse.ok) {
        this.leagues = await leaguesResponse.json();
        this.sessions = await sessionsResponse.json();
        this.statistics = await statisticsResponse.json();
        this.shopItems = await shopResponse.json();
        
        // Cache the data for offline use
        await this.cacheData();
        
        console.log('✅ Data loaded from API successfully');
        this.showStatus('🌐 Connected - Data synced', 'success');
        
        // Update UI
        this.updateDataInterface();
        
      } else {
        throw new Error('API response not OK');
      }
    } catch (error) {
      console.log('API Error:', error);
      throw error;
    }
  }

  async loadFromCache() {
    console.log('💾 Loading from cache...');
    
    try {
      const cachedLeagues = localStorage.getItem('leaguenite_cached_leagues');
      const cachedSessions = localStorage.getItem('leaguenite_cached_sessions');
      const cachedStatistics = localStorage.getItem('leaguenite_cached_statistics');
      const cachedShop = localStorage.getItem('leaguenite_cached_shop');
      
      if (cachedLeagues && cachedSessions && cachedStatistics && cachedShop) {
        this.leagues = JSON.parse(cachedLeagues);
        this.sessions = JSON.parse(cachedSessions);
        this.statistics = JSON.parse(cachedStatistics);
        this.shopItems = JSON.parse(cachedShop);
        
        console.log('📱 Loaded from cache');
        this.showStatus('📱 Offline mode - Using cached data', 'info');
        
        // Update UI
        this.updateDataInterface();
      } else {
        // Load default data
        this.loadDefaultData();
        console.log('🔄 Using default data');
        this.showStatus('🔄 Using default data', 'warning');
      }
    } catch (error) {
      console.log('Cache error, using default data:', error);
      this.loadDefaultData();
    }
  }

  loadDefaultData() {
    // Default LeagueNite data
    this.leagues = [
      { id: 1, name: "Monday Night League", description: "Competitive Monday night bowling", status: "active" },
      { id: 2, name: "Wednesday Social", description: "Casual Wednesday social bowling", status: "active" },
      { id: 3, name: "Friday Championship", description: "Friday night championship league", status: "active" }
    ];

    this.sessions = [
      { id: 1, leagueId: 1, date: "2024-01-15", status: "completed", scores: [] },
      { id: 2, leagueId: 1, date: "2024-01-22", status: "scheduled", scores: [] },
      { id: 3, leagueId: 2, date: "2024-01-17", status: "completed", scores: [] }
    ];

    this.statistics = [
      { userId: 1, averageScore: 185, gamesPlayed: 12, highScore: 245 },
      { userId: 2, averageScore: 165, gamesPlayed: 8, highScore: 210 },
      { userId: 3, averageScore: 195, gamesPlayed: 15, highScore: 280 }
    ];

    this.shopItems = [
      { id: 1, name: "Pro Bowling Ball", price: 199.99, category: "equipment" },
      { id: 2, name: "Bowling Shoes", price: 89.99, category: "footwear" },
      { id: 3, name: "League Shirt", price: 45.00, category: "apparel" }
    ];
  }

  // ═══════════════════════════════════════════════════════════
  //                 APP SWITCHER & UNIFIED UX
  // ═══════════════════════════════════════════════════════════

  initializeAppSwitcher() {
    // Create app switcher if it doesn't exist
    if (!document.getElementById('app-switcher')) {
      this.createAppSwitcher();
    }
    
    // Update app switcher with current user info
    this.updateAppSwitcher();
  }

  createAppSwitcher() {
    const switcher = document.createElement('div');
    switcher.id = 'app-switcher';
    switcher.innerHTML = `
      <div class="app-switcher-container">
        <div class="app-switcher-header">
          <div class="user-info">
            <div class="user-avatar">👤</div>
            <div class="user-details">
              <div class="user-name">Guest</div>
              <div class="user-email">Not signed in</div>
            </div>
          </div>
        </div>
        <div class="app-switcher-apps">
          <a href="https://vidcap.co" class="app-item" target="_blank">
            <div class="app-icon">🎬</div>
            <div class="app-info">
              <div class="app-name">Vidcap</div>
              <div class="app-description">Video timestamping & notes</div>
            </div>
          </a>
          <a href="https://leaguenite.com" class="app-item current-app">
            <div class="app-icon">🎳</div>
            <div class="app-info">
              <div class="app-name">LeagueNite</div>
              <div class="app-description">Bowling league management</div>
            </div>
          </a>
        </div>
        <div class="app-switcher-actions">
          <button id="logout-btn" class="logout-btn" style="display: none;">Sign Out</button>
          <button id="login-btn" class="login-btn">Sign In</button>
        </div>
      </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      .app-switcher-container {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--white);
        border: 1px solid var(--gray-200);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        width: 300px;
        z-index: var(--z-modal);
        font-family: 'Inter', sans-serif;
      }
      
      .app-switcher-header {
        padding: var(--space-4);
        border-bottom: 1px solid var(--gray-200);
      }
      
      .user-info {
        display: flex;
        align-items: center;
        gap: var(--space-3);
      }
      
      .user-avatar {
        width: 40px;
        height: 40px;
        background: var(--primary-orange);
        border-radius: var(--radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
      }
      
      .user-name {
        font-weight: 600;
        color: var(--gray-900);
        font-size: 14px;
      }
      
      .user-email {
        color: var(--gray-500);
        font-size: 12px;
      }
      
      .app-switcher-apps {
        padding: var(--space-2);
      }
      
      .app-item {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-3);
        border-radius: var(--radius);
        text-decoration: none;
        color: inherit;
        transition: var(--transition);
      }
      
      .app-item:hover {
        background: var(--gray-50);
      }
      
      .app-item.current-app {
        background: var(--primary-orange);
        color: white;
      }
      
      .app-icon {
        width: 32px;
        height: 32px;
        background: var(--gray-100);
        border-radius: var(--radius);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
      }
      
      .current-app .app-icon {
        background: rgba(255, 255, 255, 0.2);
      }
      
      .app-name {
        font-weight: 600;
        font-size: 14px;
      }
      
      .app-description {
        font-size: 12px;
        opacity: 0.8;
      }
      
      .app-switcher-actions {
        padding: var(--space-4);
        border-top: 1px solid var(--gray-200);
        display: flex;
        gap: var(--space-2);
      }
      
      .login-btn, .logout-btn {
        flex: 1;
        padding: var(--space-2) var(--space-3);
        border: none;
        border-radius: var(--radius);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: var(--transition);
      }
      
      .login-btn {
        background: var(--primary-orange);
        color: white;
      }
      
      .login-btn:hover {
        background: var(--primary-orange-dark);
      }
      
      .logout-btn {
        background: var(--gray-100);
        color: var(--gray-700);
      }
      
      .logout-btn:hover {
        background: var(--gray-200);
      }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(switcher);
    
    // Add event listeners
    document.getElementById('login-btn').addEventListener('click', () => {
      this.showLoginModal();
    });
    
    document.getElementById('logout-btn').addEventListener('click', () => {
      this.logout();
    });
  }

  updateAppSwitcher() {
    const userInfo = document.querySelector('.user-info');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (this.userProfile) {
      userInfo.innerHTML = `
        <div class="user-avatar">${this.userProfile.firstName?.charAt(0) || 'U'}</div>
        <div class="user-details">
          <div class="user-name">${this.userProfile.firstName} ${this.userProfile.lastName}</div>
          <div class="user-email">${this.userProfile.email}</div>
        </div>
      `;
      loginBtn.style.display = 'none';
      logoutBtn.style.display = 'block';
    } else {
      userInfo.innerHTML = `
        <div class="user-avatar">👤</div>
        <div class="user-details">
          <div class="user-name">Guest</div>
          <div class="user-email">Not signed in</div>
        </div>
      `;
      loginBtn.style.display = 'block';
      logoutBtn.style.display = 'none';
    }
  }

  showLoginModal() {
    // Create login modal
    const modal = document.createElement('div');
    modal.id = 'login-modal';
    modal.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Sign In to LeagueNite</h2>
            <button class="modal-close">&times;</button>
          </div>
          <div class="modal-body">
            <form id="login-form">
              <div class="form-group">
                <label for="login-email">Email</label>
                <input type="email" id="login-email" required>
              </div>
              <div class="form-group">
                <label for="login-password">Password</label>
                <input type="password" id="login-password" required>
              </div>
              <button type="submit" class="btn-primary">Sign In</button>
            </form>
            <div class="modal-footer">
              <p>Don't have an account? <a href="#" id="show-register">Sign up</a></p>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: var(--z-modal);
      }
      
      .modal-content {
        background: var(--white);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-xl);
        width: 400px;
        max-width: 90vw;
      }
      
      .modal-header {
        padding: var(--space-4);
        border-bottom: 1px solid var(--gray-200);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .modal-header h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .modal-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: var(--gray-500);
      }
      
      .modal-body {
        padding: var(--space-4);
      }
      
      .form-group {
        margin-bottom: var(--space-4);
      }
      
      .form-group label {
        display: block;
        margin-bottom: var(--space-2);
        font-weight: 500;
        color: var(--gray-700);
      }
      
      .form-group input {
        width: 100%;
        padding: var(--space-3);
        border: 1px solid var(--gray-300);
        border-radius: var(--radius);
        font-size: 14px;
      }
      
      .btn-primary {
        width: 100%;
        padding: var(--space-3);
        background: var(--primary-orange);
        color: white;
        border: none;
        border-radius: var(--radius);
        font-weight: 500;
        cursor: pointer;
        transition: var(--transition);
      }
      
      .btn-primary:hover {
        background: var(--primary-orange-dark);
      }
      
      .modal-footer {
        margin-top: var(--space-4);
        text-align: center;
        font-size: 14px;
      }
      
      .modal-footer a {
        color: var(--primary-orange);
        text-decoration: none;
      }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(modal);
    
    // Add event listeners
    document.querySelector('.modal-close').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    
    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      
      try {
        await this.login(email, password);
        document.body.removeChild(modal);
      } catch (error) {
        // Error already handled in login method
      }
    });
    
    document.getElementById('show-register').addEventListener('click', (e) => {
      e.preventDefault();
      this.showRegisterModal();
      document.body.removeChild(modal);
    });
  }

  showRegisterModal() {
    // Similar to login modal but for registration
    const modal = document.createElement('div');
    modal.id = 'register-modal';
    modal.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Create LeagueNite Account</h2>
            <button class="modal-close">&times;</button>
          </div>
          <div class="modal-body">
            <form id="register-form">
              <div class="form-group">
                <label for="register-firstName">First Name</label>
                <input type="text" id="register-firstName" required>
              </div>
              <div class="form-group">
                <label for="register-lastName">Last Name</label>
                <input type="text" id="register-lastName" required>
              </div>
              <div class="form-group">
                <label for="register-email">Email</label>
                <input type="email" id="register-email" required>
              </div>
              <div class="form-group">
                <label for="register-password">Password</label>
                <input type="password" id="register-password" required>
              </div>
              <div class="form-group">
                <label for="register-confirmPassword">Confirm Password</label>
                <input type="password" id="register-confirmPassword" required>
              </div>
              <button type="submit" class="btn-primary">Create Account</button>
            </form>
            <div class="modal-footer">
              <p>Already have an account? <a href="#" id="show-login">Sign in</a></p>
            </div>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    document.querySelector('.modal-close').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    
    document.getElementById('register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const firstName = document.getElementById('register-firstName').value;
      const lastName = document.getElementById('register-lastName').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const confirmPassword = document.getElementById('register-confirmPassword').value;
      
      try {
        await this.register(email, password, confirmPassword, firstName, lastName);
        document.body.removeChild(modal);
      } catch (error) {
        // Error already handled in register method
      }
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
      e.preventDefault();
      this.showLoginModal();
      document.body.removeChild(modal);
    });
  }

  // ═══════════════════════════════════════════════════════════
  //                 UTILITY METHODS
  // ═══════════════════════════════════════════════════════════

  getAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    
    return headers;
  }

  async makeAuthenticatedRequest(url, options = {}) {
    const headers = this.getAuthHeaders();
    const requestOptions = {
      ...options,
      headers: { ...headers, ...options.headers }
    };

    let response = await fetch(url, requestOptions);

    // If token expired (401), try to refresh
    if (response.status === 401 && this.authToken) {
      console.log('🔄 Token expired, attempting refresh...');
      
      const refreshed = await this.refreshToken();
      if (refreshed) {
        // Retry original request with new token
        const newHeaders = this.getAuthHeaders();
        const retryOptions = {
          ...options,
          headers: { ...newHeaders, ...options.headers }
        };
        response = await fetch(url, retryOptions);
      }
    }

    return response;
  }

  async cacheData() {
    try {
      localStorage.setItem('leaguenite_cached_leagues', JSON.stringify(this.leagues));
      localStorage.setItem('leaguenite_cached_sessions', JSON.stringify(this.sessions));
      localStorage.setItem('leaguenite_cached_statistics', JSON.stringify(this.statistics));
      localStorage.setItem('leaguenite_cached_shop', JSON.stringify(this.shopItems));
      localStorage.setItem('leaguenite_cache_timestamp', Date.now().toString());
      
      console.log('💾 Data cached successfully');
    } catch (error) {
      console.log('Failed to cache data:', error);
    }
  }

  setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('🌐 Back online');
      this.showStatus('🌐 Back online - Syncing...', 'success');
      this.processSyncQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('📱 Gone offline');
      this.showStatus('📱 Offline mode - Changes will sync when online', 'info');
    });
  }

  setupServiceWorkerListeners() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        const { type, data } = event.data;
        
        switch (type) {
          case 'OFFLINE_REQUEST_SYNCED':
            console.log('✅ Offline request synced:', data);
            this.showStatus('✅ Changes synced successfully', 'success');
            break;
            
          case 'SW_ACTIVATED':
            console.log('🚀 Service Worker activated:', data.version);
            this.showStatus('📱 App updated - Enhanced offline support', 'success');
            break;
        }
      });
    }
  }

  addToSyncQueue(operation) {
    this.syncQueue.push(operation);
    localStorage.setItem('leaguenite_sync_queue', JSON.stringify(this.syncQueue));
    console.log('📝 Added to sync queue:', operation.type);
  }

  async processSyncQueue() {
    if (!this.isOnline || !this.authToken) {
      return;
    }

    console.log(`🔄 Processing ${this.syncQueue.length} queued operations...`);

    while (this.syncQueue.length > 0) {
      const operation = this.syncQueue.shift();
      
      try {
        await this.executeQueuedOperation(operation);
        console.log('✅ Synced:', operation.type);
      } catch (error) {
        console.log('❌ Sync failed:', error);
        this.syncQueue.unshift(operation);
        break;
      }
    }

    localStorage.setItem('leaguenite_sync_queue', JSON.stringify(this.syncQueue));
    
    if (this.syncQueue.length === 0) {
      this.showStatus('✅ All changes synced', 'success');
    }
  }

  async executeQueuedOperation(operation) {
    // Implement specific sync operations for LeagueNite
    switch (operation.type) {
      case 'addSession':
        return await this.syncAddSession(operation);
      case 'updateScore':
        return await this.syncUpdateScore(operation);
      // Add more operation types as needed
    }
  }

  async syncAddSession(operation) {
    const response = await this.makeAuthenticatedRequest(`${this.apiBase}/sessions`, {
      method: 'POST',
      body: JSON.stringify(operation.data)
    });

    if (!response.ok) {
      throw new Error(`Failed to sync session: ${response.statusText}`);
    }

    return await response.json();
  }

  async syncUpdateScore(operation) {
    const response = await this.makeAuthenticatedRequest(`${this.apiBase}/sessions/${operation.sessionId}/scores`, {
      method: 'PUT',
      body: JSON.stringify(operation.data)
    });

    if (!response.ok) {
      throw new Error(`Failed to sync score: ${response.statusText}`);
    }

    return await response.json();
  }

  updateUserInterface() {
    this.updateAppSwitcher();
    
    // Update any user-specific UI elements
    const userElements = document.querySelectorAll('[data-user-info]');
    userElements.forEach(element => {
      if (this.userProfile) {
        element.textContent = this.userProfile.firstName || 'User';
      } else {
        element.textContent = 'Guest';
      }
    });
  }

  updateDataInterface() {
    // Update leagues display
    this.updateLeaguesDisplay();
    
    // Update sessions display
    this.updateSessionsDisplay();
    
    // Update statistics display
    this.updateStatisticsDisplay();
    
    // Update shop display
    this.updateShopDisplay();
  }

  updateLeaguesDisplay() {
    const leaguesContainer = document.getElementById('leagues-container');
    if (!leaguesContainer) return;
    
    let html = '';
    this.leagues.forEach(league => {
      html += `
        <div class="league-card">
          <h3>${league.name}</h3>
          <p>${league.description}</p>
          <span class="status ${league.status}">${league.status}</span>
        </div>
      `;
    });
    
    leaguesContainer.innerHTML = html;
  }

  updateSessionsDisplay() {
    const sessionsContainer = document.getElementById('sessions-container');
    if (!sessionsContainer) return;
    
    let html = '';
    this.sessions.forEach(session => {
      html += `
        <div class="session-card">
          <h4>Session ${session.id}</h4>
          <p>Date: ${session.date}</p>
          <span class="status ${session.status}">${session.status}</span>
        </div>
      `;
    });
    
    sessionsContainer.innerHTML = html;
  }

  updateStatisticsDisplay() {
    const statsContainer = document.getElementById('statistics-container');
    if (!statsContainer) return;
    
    let html = '';
    this.statistics.forEach(stat => {
      html += `
        <div class="stat-card">
          <h4>User ${stat.userId}</h4>
          <p>Average: ${stat.averageScore}</p>
          <p>Games: ${stat.gamesPlayed}</p>
          <p>High Score: ${stat.highScore}</p>
        </div>
      `;
    });
    
    statsContainer.innerHTML = html;
  }

  updateShopDisplay() {
    const shopContainer = document.getElementById('shop-container');
    if (!shopContainer) return;
    
    let html = '';
    this.shopItems.forEach(item => {
      html += `
        <div class="shop-item">
          <h4>${item.name}</h4>
          <p>$${item.price}</p>
          <span class="category">${item.category}</span>
        </div>
      `;
    });
    
    shopContainer.innerHTML = html;
  }

  showStatus(message, type) {
    let statusEl = document.getElementById('leaguenite-status');
    
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.id = 'leaguenite-status';
      statusEl.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        padding: 12px 16px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        display: none;
        max-width: 300px;
        font-size: 14px;
      `;
      document.body.appendChild(statusEl);
    }

    statusEl.textContent = message;
    statusEl.className = `leaguenite-status ${type}`;
    
    const colors = {
      success: '#10b981',
      info: '#3b82f6',
      warning: '#f59e0b',
      error: '#ef4444'
    };
    
    statusEl.style.backgroundColor = colors[type] || colors.info;
    statusEl.style.display = 'block';
    
    setTimeout(() => {
      statusEl.style.display = 'none';
    }, 3000);
  }

  checkCachedDataStatus() {
    // Check if we have cached data and show status
    const cacheTimestamp = localStorage.getItem('leaguenite_cache_timestamp');
    if (cacheTimestamp) {
      const cacheAge = Date.now() - parseInt(cacheTimestamp);
      const hoursOld = Math.floor(cacheAge / (1000 * 60 * 60));
      
      if (hoursOld > 24) {
        this.showStatus('📱 Using cached data (24+ hours old)', 'warning');
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════
//                 INTEGRATION WITH EXISTING CODE
// ═══════════════════════════════════════════════════════════

// Initialize the integration
const leagueNiteAPI = new LeagueNiteAPIIntegration();

// Expose authentication functions globally
window.leagueNiteLogin = function(email, password) {
  return leagueNiteAPI.login(email, password);
};

window.leagueNiteRegister = function(email, password, confirmPassword, firstName, lastName) {
  return leagueNiteAPI.register(email, password, confirmPassword, firstName, lastName);
};

window.leagueNiteLogout = function() {
  leagueNiteAPI.logout();
};

// Expose data access functions
window.getLeagues = function() {
  return leagueNiteAPI.leagues;
};

window.getSessions = function() {
  return leagueNiteAPI.sessions;
};

window.getStatistics = function() {
  return leagueNiteAPI.statistics;
};

window.getShopItems = function() {
  return leagueNiteAPI.shopItems;
};

// Force sync offline data
window.leagueNiteForceSync = function() {
  return leagueNiteAPI.processSyncQueue();
};

console.log('🚀 LeagueNite API Integration loaded successfully!');
console.log('🎳 Your LeagueNite app now works with AuthService + .NET 9 API');
console.log('🔗 Unified authentication with Vidcap at vidcap.co'); 