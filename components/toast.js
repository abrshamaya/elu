/**
 * Toast Notification Component
 * Displays temporary notifications with different types and actions
 */

class Toast {
  constructor(options = {}) {
    this.id = options.id || `toast-${Date.now()}`;
    this.type = options.type || 'info'; // success, warning, error, info
    this.title = options.title || '';
    this.message = options.message || '';
    this.duration = options.duration || 5000; // 0 = no auto-dismiss
    this.closable = options.closable !== false;
    this.actions = options.actions || [];
    this.onClose = options.onClose || null;
    this.onAction = options.onAction || null;
    
    this.element = null;
    this.timer = null;
    this.isVisible = false;
    
    this.init();
  }
  
  init() {
    this.createElement();
    this.bindEvents();
  }
  
  createElement() {
    const toast = document.createElement('div');
    toast.className = `toast toast-${this.type}`;
    toast.id = this.id;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');
    
    // Icon
    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.textContent = this.getIcon();
    
    // Content
    const content = document.createElement('div');
    content.className = 'toast-content';
    
    const title = document.createElement('div');
    title.className = 'toast-title';
    title.textContent = this.title;
    
    const message = document.createElement('div');
    message.className = 'toast-message';
    message.textContent = this.message;
    
    content.appendChild(title);
    content.appendChild(message);
    
    // Actions
    if (this.actions.length > 0) {
      const actionsContainer = document.createElement('div');
      actionsContainer.className = 'toast-actions';
      
      this.actions.forEach(action => {
        const button = document.createElement('button');
        button.className = `btn btn-sm ${action.class || 'btn-ghost'}`;
        button.textContent = action.text;
        button.onclick = () => this.handleAction(action);
        actionsContainer.appendChild(button);
      });
      
      content.appendChild(actionsContainer);
    }
    
    // Close button
    let closeBtn = null;
    if (this.closable) {
      closeBtn = document.createElement('button');
      closeBtn.className = 'toast-close';
      closeBtn.innerHTML = '✕';
      closeBtn.setAttribute('aria-label', 'Close notification');
      closeBtn.onclick = () => this.close();
    }
    
    toast.appendChild(icon);
    toast.appendChild(content);
    if (closeBtn) {
      toast.appendChild(closeBtn);
    }
    
    this.element = toast;
  }
  
  bindEvents() {
    // Auto-dismiss timer
    if (this.duration > 0) {
      this.timer = setTimeout(() => {
        this.close();
      }, this.duration);
    }
    
    // Mouse enter/leave for pause
    this.element.addEventListener('mouseenter', () => {
      if (this.timer) {
        clearTimeout(this.timer);
      }
    });
    
    this.element.addEventListener('mouseleave', () => {
      if (this.duration > 0) {
        this.timer = setTimeout(() => {
          this.close();
        }, this.duration);
      }
    });
  }
  
  getIcon() {
    const icons = {
      success: '✅',
      warning: '⚠️',
      error: '❌',
      info: 'ℹ️'
    };
    return icons[this.type] || icons.info;
  }
  
  show() {
    if (this.isVisible) return;
    
    this.isVisible = true;
    
    // Add to container
    const container = document.getElementById('toast-container');
    if (container) {
      container.appendChild(this.element);
      
      // Trigger animation
      setTimeout(() => {
        this.element.style.opacity = '1';
        this.element.style.transform = 'translateX(0)';
      }, 10);
    }
    
    // Dispatch event
    this.element.dispatchEvent(new CustomEvent('toast:show', {
      detail: { toast: this }
    }));
  }
  
  close() {
    if (!this.isVisible) return;
    
    this.isVisible = false;
    
    // Clear timer
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    
    // Animate out
    this.element.style.opacity = '0';
    this.element.style.transform = 'translateX(100%)';
    
    // Remove from DOM after animation
    setTimeout(() => {
      if (this.element && this.element.parentNode) {
        this.element.parentNode.removeChild(this.element);
      }
    }, 300);
    
    // Callback
    if (this.onClose) {
      this.onClose();
    }
    
    // Dispatch event
    this.element.dispatchEvent(new CustomEvent('toast:close', {
      detail: { toast: this }
    }));
  }
  
  handleAction(action) {
    if (this.onAction) {
      this.onAction(action, this);
    }
    
    // Close toast if action specifies
    if (action.close !== false) {
      this.close();
    }
  }
  
  update(options) {
    if (options.title !== undefined) {
      this.title = options.title;
      const titleElement = this.element.querySelector('.toast-title');
      if (titleElement) {
        titleElement.textContent = options.title;
      }
    }
    
    if (options.message !== undefined) {
      this.message = options.message;
      const messageElement = this.element.querySelector('.toast-message');
      if (messageElement) {
        messageElement.textContent = options.message;
      }
    }
    
    if (options.type !== undefined) {
      this.type = options.type;
      this.element.className = `toast toast-${this.type}`;
      
      const iconElement = this.element.querySelector('.toast-icon');
      if (iconElement) {
        iconElement.textContent = this.getIcon();
      }
    }
  }
  
  // Static methods for common toasts
  static success(title, message, options = {}) {
    const toast = new Toast({
      type: 'success',
      title,
      message,
      ...options
    });
    toast.show();
    return toast;
  }
  
  static warning(title, message, options = {}) {
    const toast = new Toast({
      type: 'warning',
      title,
      message,
      ...options
    });
    toast.show();
    return toast;
  }
  
  static error(title, message, options = {}) {
    const toast = new Toast({
      type: 'error',
      title,
      message,
      duration: 0, // Don't auto-dismiss errors
      ...options
    });
    toast.show();
    return toast;
  }
  
  static info(title, message, options = {}) {
    const toast = new Toast({
      type: 'info',
      title,
      message,
      ...options
    });
    toast.show();
    return toast;
  }
}

// Global toast manager
class ToastManager {
  constructor() {
    this.toasts = new Map();
    this.maxToasts = 5;
  }
  
  show(options) {
    const toast = new Toast(options);
    this.toasts.set(toast.id, toast);
    
    // Limit number of toasts
    if (this.toasts.size > this.maxToasts) {
      const firstToast = this.toasts.values().next().value;
      this.remove(firstToast.id);
    }
    
    toast.show();
    
    // Clean up when toast closes
    toast.element.addEventListener('toast:close', () => {
      this.toasts.delete(toast.id);
    });
    
    return toast;
  }
  
  remove(id) {
    const toast = this.toasts.get(id);
    if (toast) {
      toast.close();
      this.toasts.delete(id);
    }
  }
  
  clear() {
    this.toasts.forEach(toast => toast.close());
    this.toasts.clear();
  }
  
  // Convenience methods
  success(title, message, options = {}) {
    return this.show({ type: 'success', title, message, ...options });
  }
  
  warning(title, message, options = {}) {
    return this.show({ type: 'warning', title, message, ...options });
  }
  
  error(title, message, options = {}) {
    return this.show({ type: 'error', title, message, duration: 0, ...options });
  }
  
  info(title, message, options = {}) {
    return this.show({ type: 'info', title, message, ...options });
  }
}

// Create global toast manager
window.toastManager = new ToastManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Toast, ToastManager };
}
