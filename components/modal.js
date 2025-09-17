/**
 * Modal Component
 * Reusable modal dialog system with accessibility features
 */

class Modal {
  constructor(options = {}) {
    this.id = options.id || `modal-${Date.now()}`;
    this.title = options.title || '';
    this.content = options.content || '';
    this.size = options.size || 'md'; // sm, md, lg, xl
    this.closable = options.closable !== false;
    this.backdrop = options.backdrop !== false;
    this.keyboard = options.keyboard !== false;
    this.focus = options.focus !== false;
    this.onClose = options.onClose || null;
    this.onOpen = options.onOpen || null;
    
    this.element = null;
    this.isOpen = false;
    this.previousFocus = null;
    
    this.init();
  }
  
  init() {
    this.createElement();
    this.bindEvents();
  }
  
  createElement() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = this.id;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', `${this.id}-title`);
    modal.style.display = 'none';
    
    const modalContent = document.createElement('div');
    modalContent.className = `modal modal-${this.size}`;
    
    // Header
    const header = document.createElement('div');
    header.className = 'modal-header';
    
    const title = document.createElement('h3');
    title.className = 'modal-title';
    title.id = `${this.id}-title`;
    title.textContent = this.title;
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.innerHTML = '✕';
    closeBtn.setAttribute('aria-label', 'Close modal');
    closeBtn.onclick = () => this.close();
    
    header.appendChild(title);
    if (this.closable) {
      header.appendChild(closeBtn);
    }
    
    // Body
    const body = document.createElement('div');
    body.className = 'modal-body';
    body.innerHTML = this.content;
    
    // Footer
    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    
    modalContent.appendChild(header);
    modalContent.appendChild(body);
    modalContent.appendChild(footer);
    
    modal.appendChild(modalContent);
    
    this.element = modal;
    this.footer = footer;
    this.body = body;
    
    // Add to DOM
    const container = document.getElementById('modal-container');
    if (container) {
      container.appendChild(modal);
    }
  }
  
  bindEvents() {
    // Backdrop click
    if (this.backdrop) {
      this.element.addEventListener('click', (e) => {
        if (e.target === this.element) {
          this.close();
        }
      });
    }
    
    // Keyboard events
    if (this.keyboard) {
      document.addEventListener('keydown', (e) => {
        if (this.isOpen && e.key === 'Escape') {
          this.close();
        }
      });
    }
    
    // Focus trap
    this.element.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        this.trapFocus(e);
      }
    });
  }
  
  trapFocus(e) {
    const focusableElements = this.element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }
  
  open() {
    if (this.isOpen) return;
    
    this.isOpen = true;
    this.previousFocus = document.activeElement;
    
    this.element.style.display = 'flex';
    
    // Focus management
    if (this.focus) {
      const firstFocusable = this.element.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Callback
    if (this.onOpen) {
      this.onOpen();
    }
    
    // Dispatch event
    this.element.dispatchEvent(new CustomEvent('modal:open', {
      detail: { modal: this }
    }));
  }
  
  close() {
    if (!this.isOpen) return;
    
    this.isOpen = false;
    
    this.element.style.display = 'none';
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Restore focus
    if (this.previousFocus) {
      this.previousFocus.focus();
    }
    
    // Callback
    if (this.onClose) {
      this.onClose();
    }
    
    // Dispatch event
    this.element.dispatchEvent(new CustomEvent('modal:close', {
      detail: { modal: this }
    }));
  }
  
  setContent(content) {
    this.body.innerHTML = content;
  }
  
  setTitle(title) {
    this.title = title;
    const titleElement = this.element.querySelector('.modal-title');
    if (titleElement) {
      titleElement.textContent = title;
    }
  }
  
  addButton(text, className = 'btn btn-primary', onClick = null) {
    const button = document.createElement('button');
    button.className = className;
    button.textContent = text;
    
    if (onClick) {
      button.onclick = onClick;
    }
    
    this.footer.appendChild(button);
    return button;
  }
  
  remove() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
  
  // Static methods for common modals
  static confirm(message, title = 'Confirm') {
    return new Promise((resolve) => {
      const modal = new Modal({
        title,
        content: `<p>${message}</p>`,
        size: 'sm'
      });
      
      modal.addButton('Cancel', 'btn btn-secondary', () => {
        modal.close();
        resolve(false);
      });
      
      modal.addButton('Confirm', 'btn btn-primary', () => {
        modal.close();
        resolve(true);
      });
      
      modal.open();
    });
  }
  
  static alert(message, title = 'Alert') {
    return new Promise((resolve) => {
      const modal = new Modal({
        title,
        content: `<p>${message}</p>`,
        size: 'sm'
      });
      
      modal.addButton('OK', 'btn btn-primary', () => {
        modal.close();
        resolve();
      });
      
      modal.open();
    });
  }
  
  static prompt(message, defaultValue = '', title = 'Prompt') {
    return new Promise((resolve) => {
      const modal = new Modal({
        title,
        content: `
          <p>${message}</p>
          <div class="form-group">
            <input type="text" class="form-input" id="prompt-input" value="${defaultValue}" />
          </div>
        `,
        size: 'sm'
      });
      
      modal.addButton('Cancel', 'btn btn-secondary', () => {
        modal.close();
        resolve(null);
      });
      
      modal.addButton('OK', 'btn btn-primary', () => {
        const input = modal.element.querySelector('#prompt-input');
        const value = input ? input.value : '';
        modal.close();
        resolve(value);
      });
      
      modal.open();
      
      // Focus input
      setTimeout(() => {
        const input = modal.element.querySelector('#prompt-input');
        if (input) {
          input.focus();
          input.select();
        }
      }, 100);
    });
  }
}

// Global modal manager
class ModalManager {
  constructor() {
    this.modals = new Map();
    this.activeModal = null;
  }
  
  create(options) {
    const modal = new Modal(options);
    this.modals.set(modal.id, modal);
    return modal;
  }
  
  open(id) {
    const modal = this.modals.get(id);
    if (modal) {
      this.closeActive();
      modal.open();
      this.activeModal = modal;
    }
  }
  
  close(id) {
    const modal = this.modals.get(id);
    if (modal) {
      modal.close();
      if (this.activeModal === modal) {
        this.activeModal = null;
      }
    }
  }
  
  closeActive() {
    if (this.activeModal) {
      this.activeModal.close();
      this.activeModal = null;
    }
  }
  
  remove(id) {
    const modal = this.modals.get(id);
    if (modal) {
      modal.remove();
      this.modals.delete(id);
      if (this.activeModal === modal) {
        this.activeModal = null;
      }
    }
  }
  
  get(id) {
    return this.modals.get(id);
  }
}

// Create global modal manager
window.modalManager = new ModalManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Modal, ModalManager };
}
