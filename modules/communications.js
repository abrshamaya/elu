/**
 * Communications Module
 * Manages messaging, templates, and delivery tracking
 */

class CommunicationsModule {
  constructor() {
    this.messages = [];
    this.templates = [];
    this.students = [];
    this.currentView = 'communications';
    this.currentMessage = null;
    this.currentTemplate = null;
    this.filters = {
      status: '',
      type: '',
      recipient: '',
      dateRange: ''
    };
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [messagesRes, templatesRes, studentsRes] = await Promise.all([
        fetch('data/messages.json'),
        fetch('data/templates.json'),
        fetch('data/students.json')
      ]);
      
      this.messages = await messagesRes.json();
      this.templates = await templatesRes.json();
      this.students = await studentsRes.json();
      
      // Update app state
      window.appState.setState('messages', this.messages);
      window.appState.setState('templates', this.templates);
      window.appState.setState('students', this.students);
      
    } catch (error) {
      console.error('Failed to load communications data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load communications data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('messages', (messages) => {
      this.messages = messages;
      if (this.currentView === 'communications') {
        this.renderCommunications();
      }
    });
  }
  
  // Main render methods
  renderCommunications() {
    this.currentView = 'communications';
    this.renderCommunicationsDashboard();
  }
  
  renderNewMessage() {
    this.currentView = 'new-message';
    this.renderNewMessageForm();
  }
  
  renderMessageDetail(messageId) {
    this.currentView = 'message-detail';
    this.currentMessage = this.messages.find(m => m.id === messageId);
    if (this.currentMessage) {
      this.renderMessageDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderTemplates() {
    this.currentView = 'templates';
    this.renderTemplatesView();
  }
  
  renderCommunicationsDashboard() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalMessages = this.messages.length;
    const sentMessages = this.messages.filter(m => m.status === 'sent').length;
    const pendingMessages = this.messages.filter(m => m.status === 'pending').length;
    const deliveredMessages = this.messages.filter(m => m.status === 'delivered').length;
    const failedMessages = this.messages.filter(m => m.status === 'failed').length;
    
    // Group messages by status
    const messagesByStatus = {
      'sent': this.messages.filter(m => m.status === 'sent'),
      'pending': this.messages.filter(m => m.status === 'pending'),
      'delivered': this.messages.filter(m => m.status === 'delivered'),
      'failed': this.messages.filter(m => m.status === 'failed')
    };
    
    // Message types breakdown
    const typeBreakdown = {
      'email': this.messages.filter(m => m.type === 'email').length,
      'sms': this.messages.filter(m => m.type === 'sms').length,
      'push': this.messages.filter(m => m.type === 'push').length,
      'in-app': this.messages.filter(m => m.type === 'in-app').length
    };
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Communications</h1>
        <p class="page-subtitle">Manage messaging, templates, and delivery tracking</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.CommunicationsModule.renderNewMessage()">
            <span class="btn-icon">✉️</span>
            New Message
          </button>
          <button class="btn btn-secondary" onclick="window.CommunicationsModule.renderTemplates()">
            <span class="btn-icon">📝</span>
            Templates
          </button>
        </div>
      </div>
      
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">💬</div>
          <div class="stat-content">
            <div class="stat-value">${totalMessages}</div>
            <div class="stat-label">Total Messages</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📤</div>
          <div class="stat-content">
            <div class="stat-value">${sentMessages}</div>
            <div class="stat-label">Sent</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⏳</div>
          <div class="stat-content">
            <div class="stat-value">${pendingMessages}</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">${deliveredMessages}</div>
            <div class="stat-label">Delivered</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">❌</div>
          <div class="stat-content">
            <div class="stat-value">${failedMessages}</div>
            <div class="stat-label">Failed</div>
          </div>
        </div>
      </div>
      
      <!-- Message Types Overview -->
      <div class="card mb-6">
        <div class="card-header">
          <h3 class="card-title">Message Types</h3>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="message-type-card email">
              <div class="message-type-icon">📧</div>
              <div class="message-type-content">
                <div class="message-type-count">${typeBreakdown.email}</div>
                <div class="message-type-label">Email</div>
              </div>
            </div>
            <div class="message-type-card sms">
              <div class="message-type-icon">📱</div>
              <div class="message-type-content">
                <div class="message-type-count">${typeBreakdown.sms}</div>
                <div class="message-type-label">SMS</div>
              </div>
            </div>
            <div class="message-type-card push">
              <div class="message-type-icon">🔔</div>
              <div class="message-type-content">
                <div class="message-type-count">${typeBreakdown.push}</div>
                <div class="message-type-label">Push</div>
              </div>
            </div>
            <div class="message-type-card in-app">
              <div class="message-type-icon">💬</div>
              <div class="message-type-content">
                <div class="message-type-count">${typeBreakdown['in-app']}</div>
                <div class="message-type-label">In-App</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Messages by Status -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${Object.entries(messagesByStatus).map(([status, messages]) => `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${this.getStatusDisplayName(status)} (${messages.length})</h3>
            </div>
            <div class="card-body">
              ${messages.length === 0 ? `
                <div class="empty-state">
                  <div class="empty-icon">💬</div>
                  <p class="empty-text">No ${status} messages</p>
                </div>
              ` : `
                <div class="message-list">
                  ${messages.slice(0, 5).map(message => this.renderMessageCard(message)).join('')}
                  ${messages.length > 5 ? `
                    <div class="text-center mt-4">
                      <button class="btn btn-sm btn-secondary" onclick="window.CommunicationsModule.viewAllMessages('${status}')">
                        View All ${messages.length} Messages
                      </button>
                    </div>
                  ` : ''}
                </div>
              `}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  renderMessageCard(message) {
    const recipient = this.students.find(s => s.id === message.recipientId);
    const sender = this.students.find(s => s.id === message.senderId);
    
    return `
      <div class="message-card">
        <div class="message-header">
          <div class="message-info">
            <h4 class="message-subject">${message.subject}</h4>
            <p class="message-recipient">To: ${recipient?.firstName} ${recipient?.lastName}</p>
          </div>
          <div class="message-status">
            <span class="badge ${this.getMessageStatusBadgeClass(message.status)}">${message.status}</span>
            <span class="badge ${this.getMessageTypeBadgeClass(message.type)}">${message.type}</span>
          </div>
        </div>
        <div class="message-details">
          <div class="message-detail">
            <span class="detail-label">From:</span>
            <span class="detail-value">${sender?.firstName} ${sender?.lastName}</span>
          </div>
          <div class="message-detail">
            <span class="detail-label">Sent:</span>
            <span class="detail-value">${this.formatDate(message.sentAt)}</span>
          </div>
          <div class="message-detail">
            <span class="detail-label">Type:</span>
            <span class="detail-value">${message.type}</span>
          </div>
        </div>
        <div class="message-actions">
          <button class="btn btn-sm btn-primary" onclick="window.CommunicationsModule.renderMessageDetail('${message.id}')">
            View Details
          </button>
          ${message.status === 'failed' ? `
            <button class="btn btn-sm btn-secondary" onclick="window.CommunicationsModule.retryMessage('${message.id}')">
              Retry
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }
  
  // Utility methods
  getStatusDisplayName(status) {
    const names = {
      'sent': 'Sent Messages',
      'pending': 'Pending Messages',
      'delivered': 'Delivered Messages',
      'failed': 'Failed Messages'
    };
    return names[status] || status;
  }
  
  getMessageStatusBadgeClass(status) {
    const classes = {
      'sent': 'badge-info',
      'pending': 'badge-warning',
      'delivered': 'badge-success',
      'failed': 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
  
  getMessageTypeBadgeClass(type) {
    const classes = {
      'email': 'badge-primary',
      'sms': 'badge-secondary',
      'push': 'badge-info',
      'in-app': 'badge-success'
    };
    return classes[type] || 'badge-gray';
  }
  
  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Message Not Found</h1>
        <p class="page-subtitle">The requested message could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Message Not Found</h3>
          <p class="text-secondary mb-6">The message you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.CommunicationsModule.renderCommunications()">
            Back to Communications
          </button>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods
  renderNewMessageForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New Message Form',
      message: 'Message creation form will be implemented in the next version.'
    });
  }
  
  renderMessageDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Message Details',
      message: 'Message detail view will be implemented in the next version.'
    });
  }
  
  renderTemplatesView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Templates View',
      message: 'Templates management will be implemented in the next version.'
    });
  }
  
  retryMessage(messageId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Retry Message',
      message: 'Message retry functionality will be implemented in the next version.'
    });
  }
  
  viewAllMessages(status) {
    window.appState.addNotification({
      type: 'info',
      title: 'View All Messages',
      message: 'Filtered message view will be implemented in the next version.'
    });
  }
}

// Create global instance
window.CommunicationsModule = new CommunicationsModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommunicationsModule;
}