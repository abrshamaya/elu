/**
 * Access & Identity Module
 * Manages access cards, guest passes, and identity verification
 */

class AccessModule {
  constructor() {
    this.accessCards = [];
    this.guestPasses = [];
    this.students = [];
    this.halls = [];
    this.currentView = 'access';
    this.currentCard = null;
    this.currentPass = null;
    this.filters = {
      status: '',
      type: '',
      hall: '',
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
      const [cardsRes, passesRes, studentsRes, hallsRes] = await Promise.all([
        fetch('data/access-cards.json'),
        fetch('data/guest-passes.json'),
        fetch('data/students.json'),
        fetch('data/halls.json')
      ]);
      
      this.accessCards = await cardsRes.json();
      this.guestPasses = await passesRes.json();
      this.students = await studentsRes.json();
      this.halls = await hallsRes.json();
      
      // Update app state
      window.appState.setState('accessCards', this.accessCards);
      window.appState.setState('guestPasses', this.guestPasses);
      window.appState.setState('students', this.students);
      window.appState.setState('halls', this.halls);
      
    } catch (error) {
      console.error('Failed to load access data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load access data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('accessCards', (cards) => {
      this.accessCards = cards;
      if (this.currentView === 'access') {
        this.renderAccessDashboard();
      }
    });
    
    window.appState.subscribe('guestPasses', (passes) => {
      this.guestPasses = passes;
      if (this.currentView === 'access') {
        this.renderAccessDashboard();
      }
    });
  }
  
  // Main render methods
  renderAccessDashboard() {
    this.currentView = 'access';
    this.renderAccessOverview();
  }
  
  renderAccessCards() {
    this.currentView = 'access-cards';
    this.renderAccessCardsView();
  }
  
  renderGuestPasses() {
    this.currentView = 'guest-passes';
    this.renderGuestPassesView();
  }
  
  renderNewAccessCard() {
    this.currentView = 'new-access-card';
    this.renderNewAccessCardForm();
  }
  
  renderNewGuestPass() {
    this.currentView = 'new-guest-pass';
    this.renderNewGuestPassForm();
  }
  
  renderAccessCardDetail(cardId) {
    this.currentView = 'access-card-detail';
    this.currentCard = this.accessCards.find(c => c.id === cardId);
    if (this.currentCard) {
      this.renderAccessCardDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderGuestPassDetail(passId) {
    this.currentView = 'guest-pass-detail';
    this.currentPass = this.guestPasses.find(p => p.id === passId);
    if (this.currentPass) {
      this.renderGuestPassDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderAccessOverview() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalCards = this.accessCards.length;
    const activeCards = this.accessCards.filter(c => c.status === 'active').length;
    const inactiveCards = this.accessCards.filter(c => c.status === 'inactive').length;
    const lostCards = this.accessCards.filter(c => c.status === 'lost').length;
    const expiredCards = this.accessCards.filter(c => c.status === 'expired').length;
    
    const totalPasses = this.guestPasses.length;
    const activePasses = this.guestPasses.filter(p => p.status === 'active').length;
    const expiredPasses = this.guestPasses.filter(p => p.status === 'expired').length;
    const pendingPasses = this.guestPasses.filter(p => p.status === 'pending').length;
    
    // Access activity (last 7 days)
    const recentActivity = this.accessCards.filter(c => {
      const lastUsed = new Date(c.lastUsedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return lastUsed > weekAgo;
    }).length;
    
    // Hall access distribution
    const hallAccess = {};
    this.accessCards.forEach(card => {
      const hall = this.halls.find(h => h.id === card.hallId);
      if (hall) {
        hallAccess[hall.name] = (hallAccess[hall.name] || 0) + 1;
      }
    });
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Access & Identity</h1>
        <p class="page-subtitle">Manage access cards, guest passes, and identity verification</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.AccessModule.renderNewAccessCard()">
            <span class="btn-icon">🆔</span>
            New Access Card
          </button>
          <button class="btn btn-secondary" onclick="window.AccessModule.renderNewGuestPass()">
            <span class="btn-icon">🎫</span>
            New Guest Pass
          </button>
        </div>
      </div>
      
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">🆔</div>
          <div class="stat-content">
            <div class="stat-value">${totalCards}</div>
            <div class="stat-label">Access Cards</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎫</div>
          <div class="stat-content">
            <div class="stat-value">${totalPasses}</div>
            <div class="stat-label">Guest Passes</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">${recentActivity}</div>
            <div class="stat-label">Recent Activity</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚠️</div>
          <div class="stat-content">
            <div class="stat-value">${lostCards + expiredCards}</div>
            <div class="stat-label">Issues</div>
          </div>
        </div>
      </div>
      
      <!-- Access Cards Overview -->
      <div class="card mb-6">
        <div class="card-header">
          <div class="flex justify-between items-center">
            <h3 class="card-title">Access Cards Status</h3>
            <button class="btn btn-sm btn-secondary" onclick="window.AccessModule.renderAccessCards()">
              View All Cards
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="access-status-card active">
              <div class="access-status-icon">✅</div>
              <div class="access-status-content">
                <div class="access-status-count">${activeCards}</div>
                <div class="access-status-label">Active</div>
              </div>
            </div>
            <div class="access-status-card inactive">
              <div class="access-status-icon">⏸️</div>
              <div class="access-status-content">
                <div class="access-status-count">${inactiveCards}</div>
                <div class="access-status-label">Inactive</div>
              </div>
            </div>
            <div class="access-status-card lost">
              <div class="access-status-icon">❌</div>
              <div class="access-status-content">
                <div class="access-status-count">${lostCards}</div>
                <div class="access-status-label">Lost</div>
              </div>
            </div>
            <div class="access-status-card expired">
              <div class="access-status-icon">⏰</div>
              <div class="access-status-content">
                <div class="access-status-count">${expiredCards}</div>
                <div class="access-status-label">Expired</div>
              </div>
            </div>
          </div>
          
          <!-- Recent Access Cards -->
          <div class="recent-access-cards">
            <h4 class="text-lg font-semibold mb-3">Recent Access Cards</h4>
            <div class="space-y-3">
              ${this.accessCards.slice(0, 5).map(card => this.renderAccessCardSummary(card)).join('')}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Guest Passes Overview -->
      <div class="card mb-6">
        <div class="card-header">
          <div class="flex justify-between items-center">
            <h3 class="card-title">Guest Passes Status</h3>
            <button class="btn btn-sm btn-secondary" onclick="window.AccessModule.renderGuestPasses()">
              View All Passes
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="guest-status-card active">
              <div class="guest-status-icon">✅</div>
              <div class="guest-status-content">
                <div class="guest-status-count">${activePasses}</div>
                <div class="guest-status-label">Active</div>
              </div>
            </div>
            <div class="guest-status-card pending">
              <div class="guest-status-icon">⏳</div>
              <div class="guest-status-content">
                <div class="guest-status-count">${pendingPasses}</div>
                <div class="guest-status-label">Pending</div>
              </div>
            </div>
            <div class="guest-status-card expired">
              <div class="guest-status-icon">⏰</div>
              <div class="guest-status-content">
                <div class="guest-status-count">${expiredPasses}</div>
                <div class="guest-status-label">Expired</div>
              </div>
            </div>
          </div>
          
          <!-- Recent Guest Passes -->
          <div class="recent-guest-passes">
            <h4 class="text-lg font-semibold mb-3">Recent Guest Passes</h4>
            <div class="space-y-3">
              ${this.guestPasses.slice(0, 5).map(pass => this.renderGuestPassSummary(pass)).join('')}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Hall Access Distribution -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Hall Access Distribution</h3>
        </div>
        <div class="card-body">
          <div class="hall-access-grid">
            ${Object.entries(hallAccess).map(([hallName, count]) => `
              <div class="hall-access-item">
                <div class="hall-access-info">
                  <div class="hall-access-name">${hallName}</div>
                  <div class="hall-access-count">${count} cards</div>
                </div>
                <div class="hall-access-bar">
                  <div class="hall-access-fill" style="width: ${(count / Math.max(...Object.values(hallAccess))) * 100}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
  
  renderAccessCardSummary(card) {
    const student = this.students.find(s => s.id === card.studentId);
    const hall = this.halls.find(h => h.id === card.hallId);
    
    return `
      <div class="access-card-summary">
        <div class="access-card-info">
          <div class="access-card-student">${student?.firstName} ${student?.lastName}</div>
          <div class="access-card-details">
            <span class="access-card-hall">${hall?.name}</span>
            <span class="access-card-id">Card: ${card.cardNumber}</span>
          </div>
        </div>
        <div class="access-card-status">
          <span class="badge ${this.getAccessCardStatusBadgeClass(card.status)}">${card.status}</span>
          <div class="access-card-last-used">Last used: ${this.formatDate(card.lastUsedAt)}</div>
        </div>
        <div class="access-card-actions">
          <button class="btn btn-sm btn-primary" onclick="window.AccessModule.renderAccessCardDetail('${card.id}')">
            View Details
          </button>
        </div>
      </div>
    `;
  }
  
  renderGuestPassSummary(pass) {
    const student = this.students.find(s => s.id === pass.studentId);
    const hall = this.halls.find(h => h.id === pass.hallId);
    
    return `
      <div class="guest-pass-summary">
        <div class="guest-pass-info">
          <div class="guest-pass-guest">${pass.guestName}</div>
          <div class="guest-pass-details">
            <span class="guest-pass-host">Host: ${student?.firstName} ${student?.lastName}</span>
            <span class="guest-pass-hall">${hall?.name}</span>
          </div>
        </div>
        <div class="guest-pass-status">
          <span class="badge ${this.getGuestPassStatusBadgeClass(pass.status)}">${pass.status}</span>
          <div class="guest-pass-dates">
            ${this.formatDate(pass.startDate)} - ${this.formatDate(pass.endDate)}
          </div>
        </div>
        <div class="guest-pass-actions">
          <button class="btn btn-sm btn-primary" onclick="window.AccessModule.renderGuestPassDetail('${pass.id}')">
            View Details
          </button>
        </div>
      </div>
    `;
  }
  
  renderAccessCardsView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Access Cards</h1>
            <p class="page-subtitle">Manage student access cards and permissions</p>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-secondary" onclick="window.AccessModule.renderAccessDashboard()">
              ← Back to Access
            </button>
            <button class="btn btn-primary" onclick="window.AccessModule.renderNewAccessCard()">
              <span class="btn-icon">🆔</span>
              New Access Card
            </button>
          </div>
        </div>
      </div>
      
      <!-- Filters -->
      <div class="card mb-6">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="form-group">
              <label for="status-filter" class="form-label">Status</label>
              <select id="status-filter" class="form-select">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="lost">Lost</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div class="form-group">
              <label for="hall-filter" class="form-label">Hall</label>
              <select id="hall-filter" class="form-select">
                <option value="">All Halls</option>
                ${this.halls.map(hall => `
                  <option value="${hall.id}">${hall.name}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="search-filter" class="form-label">Search</label>
              <input type="text" id="search-filter" class="form-input" placeholder="Search by name or card number">
            </div>
            <div class="form-group">
              <label class="form-label">&nbsp;</label>
              <button class="btn btn-secondary w-full" onclick="window.AccessModule.filterAccessCards()">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Access Cards Table -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Access Cards (${this.accessCards.length})</h3>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Card Number</th>
                  <th>Hall</th>
                  <th>Status</th>
                  <th>Last Used</th>
                  <th>Expires</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${this.accessCards.map(card => {
                  const student = this.students.find(s => s.id === card.studentId);
                  const hall = this.halls.find(h => h.id === card.hallId);
                  return `
                    <tr>
                      <td>
                        <div class="student-info">
                          <div class="student-name">${student?.firstName} ${student?.lastName}</div>
                          <div class="student-id">${student?.studentId}</div>
                        </div>
                      </td>
                      <td>
                        <code class="card-number">${card.cardNumber}</code>
                      </td>
                      <td>${hall?.name}</td>
                      <td>
                        <span class="badge ${this.getAccessCardStatusBadgeClass(card.status)}">${card.status}</span>
                      </td>
                      <td>${this.formatDate(card.lastUsedAt)}</td>
                      <td>${this.formatDate(card.expiresAt)}</td>
                      <td>
                        <div class="flex gap-2">
                          <button class="btn btn-sm btn-primary" onclick="window.AccessModule.renderAccessCardDetail('${card.id}')">
                            View
                          </button>
                          <button class="btn btn-sm btn-secondary" onclick="window.AccessModule.editAccessCard('${card.id}')">
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
  
  renderGuestPassesView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Guest Passes</h1>
            <p class="page-subtitle">Manage guest access passes and permissions</p>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-secondary" onclick="window.AccessModule.renderAccessDashboard()">
              ← Back to Access
            </button>
            <button class="btn btn-primary" onclick="window.AccessModule.renderNewGuestPass()">
              <span class="btn-icon">🎫</span>
              New Guest Pass
            </button>
          </div>
        </div>
      </div>
      
      <!-- Filters -->
      <div class="card mb-6">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="form-group">
              <label for="pass-status-filter" class="form-label">Status</label>
              <select id="pass-status-filter" class="form-select">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div class="form-group">
              <label for="pass-hall-filter" class="form-label">Hall</label>
              <select id="pass-hall-filter" class="form-select">
                <option value="">All Halls</option>
                ${this.halls.map(hall => `
                  <option value="${hall.id}">${hall.name}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="pass-search-filter" class="form-label">Search</label>
              <input type="text" id="pass-search-filter" class="form-input" placeholder="Search by guest name or host">
            </div>
            <div class="form-group">
              <label class="form-label">&nbsp;</label>
              <button class="btn btn-secondary w-full" onclick="window.AccessModule.filterGuestPasses()">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Guest Passes Table -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Guest Passes (${this.guestPasses.length})</h3>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Guest Name</th>
                  <th>Host Student</th>
                  <th>Hall</th>
                  <th>Status</th>
                  <th>Valid From</th>
                  <th>Valid Until</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${this.guestPasses.map(pass => {
                  const student = this.students.find(s => s.id === pass.studentId);
                  const hall = this.halls.find(h => h.id === pass.hallId);
                  return `
                    <tr>
                      <td>
                        <div class="guest-info">
                          <div class="guest-name">${pass.guestName}</div>
                          <div class="guest-phone">${pass.guestPhone || 'No phone'}</div>
                        </div>
                      </td>
                      <td>
                        <div class="host-info">
                          <div class="host-name">${student?.firstName} ${student?.lastName}</div>
                          <div class="host-id">${student?.studentId}</div>
                        </div>
                      </td>
                      <td>${hall?.name}</td>
                      <td>
                        <span class="badge ${this.getGuestPassStatusBadgeClass(pass.status)}">${pass.status}</span>
                      </td>
                      <td>${this.formatDate(pass.startDate)}</td>
                      <td>${this.formatDate(pass.endDate)}</td>
                      <td>
                        <div class="flex gap-2">
                          <button class="btn btn-sm btn-primary" onclick="window.AccessModule.renderGuestPassDetail('${pass.id}')">
                            View
                          </button>
                          <button class="btn btn-sm btn-secondary" onclick="window.AccessModule.editGuestPass('${pass.id}')">
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Access Record Not Found</h1>
        <p class="page-subtitle">The requested access record could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Access Record Not Found</h3>
          <p class="text-secondary mb-6">The access record you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.AccessModule.renderAccessDashboard()">
            Back to Access Dashboard
          </button>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods
  renderNewAccessCardForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New Access Card',
      message: 'Access card creation form will be implemented in the next version.'
    });
  }
  
  renderNewGuestPassForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New Guest Pass',
      message: 'Guest pass creation form will be implemented in the next version.'
    });
  }
  
  renderAccessCardDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Access Card Details',
      message: 'Access card detail view will be implemented in the next version.'
    });
  }
  
  renderGuestPassDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Guest Pass Details',
      message: 'Guest pass detail view will be implemented in the next version.'
    });
  }
  
  editAccessCard(cardId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Edit Access Card',
      message: 'Access card editing functionality will be implemented in the next version.'
    });
  }
  
  editGuestPass(passId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Edit Guest Pass',
      message: 'Guest pass editing functionality will be implemented in the next version.'
    });
  }
  
  filterAccessCards() {
    window.appState.addNotification({
      type: 'info',
      title: 'Filter Access Cards',
      message: 'Access card filtering functionality will be implemented in the next version.'
    });
  }
  
  filterGuestPasses() {
    window.appState.addNotification({
      type: 'info',
      title: 'Filter Guest Passes',
      message: 'Guest pass filtering functionality will be implemented in the next version.'
    });
  }
  
  // Utility methods
  getAccessCardStatusBadgeClass(status) {
    const classes = {
      'active': 'badge-success',
      'inactive': 'badge-warning',
      'lost': 'badge-error',
      'expired': 'badge-gray'
    };
    return classes[status] || 'badge-gray';
  }
  
  getGuestPassStatusBadgeClass(status) {
    const classes = {
      'active': 'badge-success',
      'pending': 'badge-warning',
      'expired': 'badge-gray'
    };
    return classes[status] || 'badge-gray';
  }
  
  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

// Create global instance
window.AccessModule = new AccessModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AccessModule;
}
