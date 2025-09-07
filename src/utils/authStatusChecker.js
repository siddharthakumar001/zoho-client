'use client';

/**
 * Authentication status checker utility
 * Provides real-time authentication state monitoring
 */

import { auth } from '@/lib/auth';

class AuthStatusChecker {
  constructor() {
    this.listeners = new Set();
    this.isAuthenticated = false;
    this.checkInterval = null;
    
    // Initialize authentication status
    this.updateAuthStatus();
    
    // Start periodic auth check (every 30 seconds)
    this.startPeriodicCheck();
  }

  /**
   * Update authentication status
   */
  updateAuthStatus() {
    const wasAuthenticated = this.isAuthenticated;
    this.isAuthenticated = auth.isSessionValid();
    
    // Notify listeners if status changed
    if (wasAuthenticated !== this.isAuthenticated) {
      this.notifyListeners(this.isAuthenticated);
    }
  }

  /**
   * Add a listener for authentication status changes
   * @param {Function} callback - Callback function to call when auth status changes
   */
  addListener(callback) {
    this.listeners.add(callback);
    
    // Immediately notify with current status
    callback(this.isAuthenticated);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify all listeners of auth status change
   * @param {boolean} isAuthenticated - Current authentication status
   */
  notifyListeners(isAuthenticated) {
    this.listeners.forEach(callback => {
      try {
        callback(isAuthenticated);
      } catch (error) {
        console.error('Error in auth status listener:', error);
      }
    });
  }

  /**
   * Start periodic authentication check
   */
  startPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    
    this.checkInterval = setInterval(() => {
      this.updateAuthStatus();
    }, 30000); // Check every 30 seconds
  }

  /**
   * Stop periodic authentication check
   */
  stopPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  /**
   * Force authentication check
   */
  forceCheck() {
    this.updateAuthStatus();
  }

  /**
   * Get current authentication status
   */
  getAuthStatus() {
    return this.isAuthenticated;
  }

  /**
   * Handle logout
   */
  handleLogout() {
    this.isAuthenticated = false;
    this.notifyListeners(false);
    
    // Clear auth data
    auth.logout();
    
    // Redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }
}

// Create singleton instance
const authStatusChecker = new AuthStatusChecker();

// Clean up on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    authStatusChecker.stopPeriodicCheck();
  });
  
  // Handle visibility change (user switches tabs)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      // Page became visible, check auth status
      authStatusChecker.forceCheck();
    }
  });
}

export default authStatusChecker;
