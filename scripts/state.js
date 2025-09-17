/**
 * Central State Management System
 * Handles application state, persistence, and pub/sub events
 */

class AppState {
  constructor() {
    this.state = {
      // Authentication
      user: null,
      isAuthenticated: false,
      
      // Application data
      students: [],
      applications: [],
      halls: [],
      floors: [],
      rooms: [],
      beds: [],
      assignments: [],
      moveIns: [],
      conditions: [],
      workOrders: [],
      incidents: [],
      messages: [],
      templates: [],
      accessCards: [],
      guestPasses: [],
      auditLog: [],
      
      // UI state
      theme: 'light',
      notifications: [],
      unreadNotifications: 0,
      isOnline: navigator.onLine,
      loading: false,
      
      // Filters and search
      filters: {},
      searchQuery: '',
      
      // Pagination
      currentPage: 1,
      pageSize: 20,
      totalItems: 0
    };
    
    this.subscribers = new Map();
    this.persistKeys = new Set([
      'user', 'isAuthenticated', 'theme', 'notifications', 'unreadNotifications'
    ]);
    
    this.init();
  }
  
  init() {
    // Load persisted state
    this.loadPersistedState();
    
    // Listen for online/offline events
    window.addEventListener('online', () => this.setOnline(true));
    window.addEventListener('offline', () => this.setOnline(false));
    
    // Auto-save state changes
    this.subscribe('*', () => this.savePersistedState());
  }
  
  // State getters
  getState(path = null) {
    if (!path) return { ...this.state };
    
    const keys = path.split('.');
    let value = this.state;
    
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        return undefined;
      }
    }
    
    return value;
  }
  
  // State setters
  setState(path, value, options = {}) {
    const keys = path.split('.');
    const newState = { ...this.state };
    let current = newState;
    
    // Navigate to the parent of the target key
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    // Set the final value
    const finalKey = keys[keys.length - 1];
    const oldValue = current[finalKey];
    current[finalKey] = value;
    
    // Update the state
    this.state = newState;
    
    // Emit change event
    this.emit(path, value, oldValue, options);
    
    // Emit wildcard event for global listeners
    this.emit('*', this.state, this.state, options);
    
    return this.state;
  }
  
  // Update multiple state properties at once
  updateState(updates, options = {}) {
    const newState = { ...this.state };
    const changes = {};
    
    for (const [path, value] of Object.entries(updates)) {
      const keys = path.split('.');
      let current = newState;
      
      // Navigate to the parent of the target key
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current) || typeof current[key] !== 'object') {
          current[key] = {};
        }
        current = current[key];
      }
      
      // Set the final value
      const finalKey = keys[keys.length - 1];
      changes[path] = { old: current[finalKey], new: value };
      current[finalKey] = value;
    }
    
    this.state = newState;
    
    // Emit individual change events
    for (const [path, change] of Object.entries(changes)) {
      this.emit(path, change.new, change.old, options);
    }
    
    // Emit wildcard event
    this.emit('*', this.state, this.state, options);
    
    return this.state;
  }
  
  // Array operations
  pushToArray(path, ...items) {
    const array = this.getState(path) || [];
    const newArray = [...array, ...items];
    this.setState(path, newArray);
    return newArray;
  }
  
  removeFromArray(path, predicate) {
    const array = this.getState(path) || [];
    const newArray = array.filter((item, index) => {
      if (typeof predicate === 'function') {
        return !predicate(item, index);
      }
      return item !== predicate;
    });
    this.setState(path, newArray);
    return newArray;
  }
  
  updateInArray(path, predicate, updates) {
    const array = this.getState(path) || [];
    const newArray = array.map(item => {
      if (typeof predicate === 'function' ? predicate(item) : item === predicate) {
        return { ...item, ...updates };
      }
      return item;
    });
    this.setState(path, newArray);
    return newArray;
  }
  
  // Event system
  subscribe(path, callback) {
    if (!this.subscribers.has(path)) {
      this.subscribers.set(path, new Set());
    }
    this.subscribers.get(path).add(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(path);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.subscribers.delete(path);
        }
      }
    };
  }
  
  emit(path, newValue, oldValue, options = {}) {
    const callbacks = this.subscribers.get(path);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(newValue, oldValue, options);
        } catch (error) {
          console.error('State subscriber error:', error);
        }
      });
    }
  }
  
  // Persistence
  loadPersistedState() {
    try {
      const persisted = localStorage.getItem('elu-state');
      if (persisted) {
        const parsed = JSON.parse(persisted);
        const updates = {};
        
        for (const key of this.persistKeys) {
          if (key in parsed) {
            updates[key] = parsed[key];
          }
        }
        
        if (Object.keys(updates).length > 0) {
          this.updateState(updates, { silent: true });
        }
      }
    } catch (error) {
      console.error('Failed to load persisted state:', error);
    }
  }
  
  savePersistedState() {
    try {
      const toPersist = {};
      for (const key of this.persistKeys) {
        toPersist[key] = this.state[key];
      }
      
      localStorage.setItem('elu-state', JSON.stringify(toPersist));
    } catch (error) {
      console.error('Failed to save persisted state:', error);
    }
  }
  
  // Utility methods
  setOnline(isOnline) {
    this.setState('isOnline', isOnline);
    
    // Show/hide offline banner
    const banner = document.getElementById('offline-banner');
    if (banner) {
      banner.style.display = isOnline ? 'none' : 'flex';
    }
  }
  
  setLoading(loading) {
    this.setState('loading', loading);
    
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
      spinner.style.display = loading ? 'flex' : 'none';
    }
  }
  
  addNotification(notification) {
    const notifications = this.getState('notifications') || [];
    const newNotification = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    };
    
    this.pushToArray('notifications', newNotification);
    this.setState('unreadNotifications', this.getState('unreadNotifications') + 1);
    
    return newNotification;
  }
  
  markNotificationRead(id) {
    this.updateInArray('notifications', n => n.id === id, { read: true });
    
    const unreadCount = this.getState('notifications').filter(n => !n.read).length;
    this.setState('unreadNotifications', unreadCount);
  }
  
  markAllNotificationsRead() {
    this.updateInArray('notifications', () => true, { read: true });
    this.setState('unreadNotifications', 0);
  }
  
  clearNotifications() {
    this.setState('notifications', []);
    this.setState('unreadNotifications', 0);
  }
  
  // Data management
  async loadData() {
    this.setLoading(true);
    
    try {
      // Load all data files
      const dataFiles = [
        'students', 'applications', 'halls', 'floors', 'rooms', 'beds',
        'assignments', 'moveIns', 'conditions', 'workOrders', 'incidents',
        'messages', 'templates', 'accessCards', 'guestPasses', 'auditLog'
      ];
      
      for (const file of dataFiles) {
        try {
          const response = await fetch(`data/${file}.json`);
          if (response.ok) {
            const data = await response.json();
            this.setState(file, data);
          }
        } catch (error) {
          console.warn(`Failed to load ${file}.json:`, error);
          // Initialize with empty array if file doesn't exist
          this.setState(file, []);
        }
      }
      
      this.addNotification({
        type: 'success',
        title: 'Data Loaded',
        message: 'Application data has been loaded successfully.'
      });
      
    } catch (error) {
      console.error('Failed to load data:', error);
      this.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load application data. Some features may not work properly.'
      });
    } finally {
      this.setLoading(false);
    }
  }
  
  // Audit logging
  logAuditEvent(action, details = {}) {
    const event = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      userId: this.getState('user')?.id || 'anonymous',
      action,
      details,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    this.pushToArray('auditLog', event);
    
    // Keep only last 1000 audit events
    const auditLog = this.getState('auditLog');
    if (auditLog.length > 1000) {
      this.setState('auditLog', auditLog.slice(-1000));
    }
    
    return event;
  }
  
  // Search and filtering
  setSearchQuery(query) {
    this.setState('searchQuery', query);
  }
  
  setFilter(key, value) {
    const filters = { ...this.getState('filters') };
    if (value === null || value === undefined || value === '') {
      delete filters[key];
    } else {
      filters[key] = value;
    }
    this.setState('filters', filters);
  }
  
  clearFilters() {
    this.setState('filters', {});
  }
  
  // Pagination
  setPage(page) {
    this.setState('currentPage', page);
  }
  
  setPageSize(size) {
    this.setState('pageSize', size);
    this.setState('currentPage', 1); // Reset to first page
  }
  
  // Theme management
  setTheme(theme) {
    this.setState('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme toggle button
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      const icon = themeToggle.querySelector('.theme-icon');
      if (icon) {
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
      }
    }
  }
  
  toggleTheme() {
    const currentTheme = this.getState('theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }
}

// Create global state instance
window.appState = new AppState();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppState;
}
