/**
 * Notification Component
 * Manages in-app notifications with real-time updates
 */

class NotificationComponent {
  constructor() {
    this.notifications = [];
    this.unreadCount = 0;
    this.isOpen = false;
    
    this.element = null;
    this.panel = null;
    this.badge = null;
    this.list = null;
    
    this.init();
  }
  
  init() {
    this.createElement();
    this.bindEvents();
    this.subscribeToState();
  }
  
  createElement() {
    // Notification panel
    this.panel = document.getElementById('notification-panel');
    if (!this.panel) return;
    
    this.list = document.getElementById('notification-list');
    if (!this.list) return;
    
    // Notification badge
    this.badge = document.getElementById('notification-badge');
    
    // Notification button
    const button = document.getElementById('notification-btn');
    if (button) {
      button.addEventListener('click', () => this.toggle());
    }
    
    // Close button
    const closeBtn = document.getElementById('close-notifications');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }
  }
  
  bindEvents() {
    // Click outside to close
    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.panel.contains(e.target) && !e.target.closest('#notification-btn')) {
        this.close();
      }
    });
    
    // Keyboard events
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }
  
  subscribeToState() {
    // Subscribe to notification changes
    window.appState.subscribe('notifications', (notifications) => {
      this.notifications = notifications;
      this.render();
    });
    
    window.appState.subscribe('unreadNotifications', (count) => {
      this.unreadCount = count;
      this.updateBadge();
    });
  }
  
  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }
  
  open() {
    this.isOpen = true;
    this.panel.style.display = 'block';
    
    // Focus first notification
    const firstNotification = this.list.querySelector('.notification-item');
    if (firstNotification) {
      firstNotification.focus();
    }
  }
  
  close() {
    this.isOpen = false;
    this.panel.style.display = 'none';
  }
  
  render() {
    if (!this.list) return;
    
    this.list.innerHTML = '';
    
    if (this.notifications.length === 0) {
      const emptyState = document.createElement('div');
      emptyState.className = 'notification-empty';
      emptyState.innerHTML = `
        <div class="text-center text-secondary p-6">
          <div class="text-4xl mb-4">🔔</div>
          <p>No notifications yet</p>
        </div>
      `;
      this.list.appendChild(emptyState);
      return;
    }
    
    // Sort notifications by timestamp (newest first)
    const sortedNotifications = [...this.notifications].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    sortedNotifications.forEach(notification => {
      const item = this.createNotificationItem(notification);
      this.list.appendChild(item);
    });
  }
  
  createNotificationItem(notification) {
    const item = document.createElement('div');
    item.className = `notification-item ${notification.read ? '' : 'unread'}`;
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    
    // Click handler
    item.addEventListener('click', () => {
      this.handleNotificationClick(notification);
    });
    
    // Keyboard handler
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.handleNotificationClick(notification);
      }
    });
    
    // Icon
    const icon = this.getNotificationIcon(notification.type);
    
    // Time
    const time = this.formatTime(notification.timestamp);
    
    item.innerHTML = `
      <div class="notification-item-icon">${icon}</div>
      <div class="notification-item-content">
        <div class="notification-item-title">${notification.title}</div>
        <div class="notification-item-message">${notification.message}</div>
        <div class="notification-item-time">${time}</div>
      </div>
      ${!notification.read ? '<div class="notification-item-unread-indicator"></div>' : ''}
    `;
    
    return item;
  }
  
  getNotificationIcon(type) {
    const icons = {
      success: '✅',
      warning: '⚠️',
      error: '❌',
      info: 'ℹ️',
      system: '🔧',
      user: '👤',
      housing: '🏠',
      maintenance: '🔧',
      conduct: '📋',
      communication: '💬',
      access: '🔑',
      reporting: '📊'
    };
    
    return icons[type] || icons.info;
  }
  
  formatTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    } else if (diff < 604800000) { // Less than 1 week
      const days = Math.floor(diff / 86400000);
      return `${days}d ago`;
    } else {
      return time.toLocaleDateString();
    }
  }
  
  handleNotificationClick(notification) {
    // Mark as read
    if (!notification.read) {
      window.appState.markNotificationRead(notification.id);
    }
    
    // Handle notification action
    if (notification.action) {
      this.handleNotificationAction(notification.action);
    }
    
    // Close panel
    this.close();
  }
  
  handleNotificationAction(action) {
    switch (action.type) {
      case 'navigate':
        window.location.hash = action.path;
        break;
      case 'open_modal':
        if (window.modalManager) {
          window.modalManager.open(action.modalId);
        }
        break;
      case 'refresh':
        window.location.reload();
        break;
      default:
        console.log('Unknown notification action:', action);
    }
  }
  
  updateBadge() {
    if (this.badge) {
      this.badge.textContent = this.unreadCount;
      this.badge.style.display = this.unreadCount > 0 ? 'flex' : 'none';
    }
  }
  
  // Public methods
  addNotification(notification) {
    window.appState.addNotification(notification);
  }
  
  markAllRead() {
    window.appState.markAllNotificationsRead();
  }
  
  clearAll() {
    window.appState.clearNotifications();
  }
  
  getUnreadCount() {
    return this.unreadCount;
  }
  
  getNotifications() {
    return [...this.notifications];
  }
}

// Notification types and templates
class NotificationTemplates {
  static success(title, message, options = {}) {
    return {
      type: 'success',
      title,
      message,
      ...options
    };
  }
  
  static warning(title, message, options = {}) {
    return {
      type: 'warning',
      title,
      message,
      ...options
    };
  }
  
  static error(title, message, options = {}) {
    return {
      type: 'error',
      title,
      message,
      ...options
    };
  }
  
  static info(title, message, options = {}) {
    return {
      type: 'info',
      title,
      message,
      ...options
    };
  }
  
  static system(title, message, options = {}) {
    return {
      type: 'system',
      title,
      message,
      ...options
    };
  }
  
  static housing(title, message, options = {}) {
    return {
      type: 'housing',
      title,
      message,
      ...options
    };
  }
  
  static maintenance(title, message, options = {}) {
    return {
      type: 'maintenance',
      title,
      message,
      ...options
    };
  }
  
  static conduct(title, message, options = {}) {
    return {
      type: 'conduct',
      title,
      message,
      ...options
    };
  }
  
  static communication(title, message, options = {}) {
    return {
      type: 'communication',
      title,
      message,
      ...options
    };
  }
  
  static access(title, message, options = {}) {
    return {
      type: 'access',
      title,
      message,
      ...options
    };
  }
  
  static reporting(title, message, options = {}) {
    return {
      type: 'reporting',
      title,
      message,
      ...options
    };
  }
}

// Create global notification component
window.notificationComponent = new NotificationComponent();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NotificationComponent, NotificationTemplates };
}
