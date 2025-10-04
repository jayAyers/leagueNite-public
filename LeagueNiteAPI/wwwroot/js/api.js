/**
 * LeagueNite API Client
 * Handles all communication with the .NET backend
 */

class LeagueNiteAPI {
    constructor() {
        this.baseURL = 'https://localhost:7001/api';
        this.token = localStorage.getItem('authToken');
    }

    // Helper method to get headers
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (includeAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }

    // Helper method for API calls
    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            ...options,
            headers: {
                ...this.getHeaders(options.auth !== false),
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({ message: 'Request failed' }));
                throw new Error(error.message || `HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Authentication Methods
    async login(email, password) {
        const response = await this.makeRequest('/auth/login', {
            method: 'POST',
            auth: false,
            body: JSON.stringify({ email, password })
        });
        
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
        
        return response;
    }

    async register(email, password, confirmPassword, firstName, lastName) {
        const response = await this.makeRequest('/auth/register', {
            method: 'POST',
            auth: false,
            body: JSON.stringify({
                email,
                password,
                confirmPassword,
                firstName,
                lastName
            })
        });
        
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
        
        return response;
    }

    async getProfile() {
        return this.makeRequest('/auth/profile');
    }

    logout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
    }

    // Session Methods
    async getSessions(status = null, page = 1, pageSize = 10) {
        const params = new URLSearchParams();
        if (status) params.append('status', status);
        params.append('page', page.toString());
        params.append('pageSize', pageSize.toString());
        
        return this.makeRequest(`/sessions?${params}`);
    }

    async getSession(id) {
        return this.makeRequest(`/sessions/${id}`);
    }

    async createSession(sessionData) {
        return this.makeRequest('/sessions', {
            method: 'POST',
            body: JSON.stringify(sessionData)
        });
    }

    async updateSession(id, sessionData) {
        return this.makeRequest(`/sessions/${id}`, {
            method: 'PUT',
            body: JSON.stringify(sessionData)
        });
    }

    async startSession(id) {
        return this.makeRequest(`/sessions/${id}/start`, {
            method: 'POST'
        });
    }

    async endSession(id) {
        return this.makeRequest(`/sessions/${id}/end`, {
            method: 'POST'
        });
    }

    async deleteSession(id) {
        return this.makeRequest(`/sessions/${id}`, {
            method: 'DELETE'
        });
    }

    async getDashboardData() {
        return this.makeRequest('/sessions/dashboard');
    }

    // Utility Methods
    isAuthenticated() {
        return !!this.token;
    }

    getCurrentUser() {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    }
}

// Create global instance
window.leagueAPI = new LeagueNiteAPI();

// Auto-login check on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('authToken');
    if (token) {
        // Verify token is still valid
        window.leagueAPI.getProfile().catch(() => {
            // Token expired, clear it
            window.leagueAPI.logout();
        });
    }
});