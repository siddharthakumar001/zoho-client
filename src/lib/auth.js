// lib/auth.js
'use client';

/**
 * Centralized authentication utilities
 */

const TOKEN_KEY = 'accessTokenSales';
const USER_KEY = 'userInfo';

export const auth = {
  // Token management
  getToken() {
    if (typeof window === 'undefined') return null;
    
    // Try localStorage first, then cookie
    let token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      token = getCookie(TOKEN_KEY);
    }
    
    return token;
  },

  setToken(token) {
    if (typeof window === 'undefined') return;
    
    // Store in both localStorage and cookie for consistency
    localStorage.setItem(TOKEN_KEY, token);
    setCookie(TOKEN_KEY, token, 30); // 30 days
  },

  removeToken() {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(TOKEN_KEY);
    removeCookie(TOKEN_KEY);
  },

  // User data management
  getUser() {
    if (typeof window === 'undefined') return null;
    
    try {
      const userStr = localStorage.getItem(USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  removeUser() {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(USER_KEY);
  },

  // Authentication state
  isAuthenticated() {
    return !!this.getToken();
  },

  // Full logout
  logout() {
    console.log('🔐 Auth logout called');
    
    this.removeToken();
    this.removeUser();
    
    // Clear any other auth-related data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('b2b_basket_state');
      localStorage.removeItem('b2b_selected_basket');
      
      // Clear any Redux persisted state if needed
      localStorage.removeItem('persist:root');
      
      // Clear session storage as well
      sessionStorage.clear();
    }
  },

  // Token validation (basic)
  isTokenValid(token) {
    if (!token) return false;
    
    try {
      // Basic JWT validation (check if it's not expired)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch {
      // If token is not a valid JWT, assume it's valid
      // (backend will validate it properly)
      return true;
    }
  },

  // Check if session is valid (has valid token and user data)
  isSessionValid() {
    const token = this.getToken();
    const user = this.getUser();
    
    if (!token || !user) {
      return false;
    }
    
    return this.isTokenValid(token);
  },

  // Refresh user session
  async refreshSession() {
    const token = this.getToken();
    if (!token || !this.isTokenValid(token)) {
      this.logout();
      return false;
    }
    return true;
  }
};

// Cookie utilities
function getCookie(name) {
  if (typeof document === 'undefined') return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop().split(';').shift();
  }
  return null;
}

function setCookie(name, value, days) {
  if (typeof document === 'undefined') return;
  
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

function removeCookie(name) {
  if (typeof document === 'undefined') return;
  
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}
