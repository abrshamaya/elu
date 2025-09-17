/**
 * Admin Module
 * System administration, user management, and system settings
 */

class AdminModule {
  constructor() {
    this.users = [];
    this.systemSettings = {};
    this.auditLogs = [];
    this.currentView = 'admin';
    this.currentUser = null;
    this.filters = {
      role: '',
      status: '',
      search: ''
    };
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      // Load users and system data
      const [usersRes, settingsRes] = await Promise.all([
        fetch('data/users.json'),
        fetch('data/system-settings.json')
      ]);
      
      this.users = await usersRes.json();
      this.systemSettings = await settingsRes.json();
      
      // Update app state
      window.appState.setState('users', this.users);
      window.appState.setState('systemSettings', this.systemSettings);
      
    } catch (error) {
      console.error('Failed to load admin data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load admin data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('users', (users) => {
      this.users = users;
      if (this.currentView === 'admin') {
        this.renderAdminDashboard();
      }
    });
  }
  
  // Main render methods
  renderAdminDashboard() {
    this.currentView = 'admin';
    this.renderAdminOverview();
  }
  
  renderUserManagement() {
    this.currentView = 'user-management';
    this.renderUserManagementView();
  }
  
  renderSystemSettings() {
    this.currentView = 'system-settings';
    this.renderSystemSettingsView();
  }
  
  renderAuditLogs() {
    this.currentView = 'audit-logs';
    this.renderAuditLogsView();
  }
  
  renderNewUser() {
    this.currentView = 'new-user';
    this.renderNewUserForm();
  }
  
  renderUserDetail(userId) {
    this.currentView = 'user-detail';
    this.currentUser = this.users.find(u => u.id === userId);
    if (this.currentUser) {
      this.renderUserDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderAdminOverview() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalUsers = this.users.length;
    const activeUsers = this.users.filter(u => u.status === 'active').length;
    const adminUsers = this.users.filter(u => u.role === 'admin').length;
    const directorUsers = this.users.filter(u => u.role === 'director').length;
    const raUsers = this.users.filter(u => u.role === 'ra').length;
    const facilitiesUsers = this.users.filter(u => u.role === 'facilities').length;
    const studentUsers = this.users.filter(u => u.role === 'student').length;
    
    // Recent activity (mock data)
    const recentLogins = this.users.filter(u => u.lastLogin).slice(0, 5);
    const systemHealth = {
      uptime: '99.9%',
      responseTime: '120ms',
      activeConnections: 45,
      storageUsed: '2.3GB'
    };
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">System Administration</h1>
        <p class="page-subtitle">Manage users, system settings, and monitor system health</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.AdminModule.renderNewUser()">
            <span class="btn-icon">👤</span>
            Add New User
          </button>
          <button class="btn btn-secondary" onclick="window.AdminModule.renderSystemSettings()">
            <span class="btn-icon">⚙️</span>
            System Settings
          </button>
        </div>
      </div>
      
      <!-- System Health -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">${systemHealth.uptime}</div>
            <div class="stat-label">System Uptime</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚡</div>
          <div class="stat-content">
            <div class="stat-value">${systemHealth.responseTime}</div>
            <div class="stat-label">Response Time</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔗</div>
          <div class="stat-content">
            <div class="stat-value">${systemHealth.activeConnections}</div>
            <div class="stat-label">Active Connections</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💾</div>
          <div class="stat-content">
            <div class="stat-value">${systemHealth.storageUsed}</div>
            <div class="stat-label">Storage Used</div>
          </div>
        </div>
      </div>
      
      <!-- User Statistics -->
      <div class="card mb-6">
        <div class="card-header">
          <h3 class="card-title">User Statistics</h3>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div class="user-stat-card">
              <div class="user-stat-icon">👥</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${totalUsers}</div>
                <div class="user-stat-label">Total Users</div>
              </div>
            </div>
            <div class="user-stat-card">
              <div class="user-stat-icon">✅</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${activeUsers}</div>
                <div class="user-stat-label">Active Users</div>
              </div>
            </div>
            <div class="user-stat-card">
              <div class="user-stat-icon">👨‍💼</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${adminUsers}</div>
                <div class="user-stat-label">Admins</div>
              </div>
            </div>
            <div class="user-stat-card">
              <div class="user-stat-icon">👩‍💼</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${directorUsers}</div>
                <div class="user-stat-label">Directors</div>
              </div>
            </div>
            <div class="user-stat-card">
              <div class="user-stat-icon">👨‍🎓</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${raUsers}</div>
                <div class="user-stat-label">RAs</div>
              </div>
            </div>
            <div class="user-stat-card">
              <div class="user-stat-icon">👨‍🎓</div>
              <div class="user-stat-content">
                <div class="user-stat-count">${studentUsers}</div>
                <div class="user-stat-label">Students</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Admin Actions -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">User Management</h3>
          </div>
          <div class="card-body">
            <div class="admin-action-list">
              <div class="admin-action-item" onclick="window.AdminModule.renderUserManagement()">
                <div class="admin-action-icon">👥</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">Manage Users</div>
                  <div class="admin-action-desc">View, edit, and manage user accounts</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
              <div class="admin-action-item" onclick="window.AdminModule.renderNewUser()">
                <div class="admin-action-icon">➕</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">Add New User</div>
                  <div class="admin-action-desc">Create new user accounts</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
              <div class="admin-action-item" onclick="window.AdminModule.bulkUserActions()">
                <div class="admin-action-icon">📋</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">Bulk Actions</div>
                  <div class="admin-action-desc">Perform bulk operations on users</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">System Management</h3>
          </div>
          <div class="card-body">
            <div class="admin-action-list">
              <div class="admin-action-item" onclick="window.AdminModule.renderSystemSettings()">
                <div class="admin-action-icon">⚙️</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">System Settings</div>
                  <div class="admin-action-desc">Configure system preferences</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
              <div class="admin-action-item" onclick="window.AdminModule.renderAuditLogs()">
                <div class="admin-action-icon">📋</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">Audit Logs</div>
                  <div class="admin-action-desc">View system activity logs</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
              <div class="admin-action-item" onclick="window.AdminModule.systemMaintenance()">
                <div class="admin-action-icon">🔧</div>
                <div class="admin-action-content">
                  <div class="admin-action-name">System Maintenance</div>
                  <div class="admin-action-desc">Perform system maintenance tasks</div>
                </div>
                <div class="admin-action-arrow">→</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Activity -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Recent User Activity</h3>
        </div>
        <div class="card-body">
          <div class="recent-activity-list">
            ${recentLogins.map(user => `
              <div class="activity-item">
                <div class="activity-avatar">${user.avatar || '👤'}</div>
                <div class="activity-content">
                  <div class="activity-user">${user.firstName} ${user.lastName}</div>
                  <div class="activity-details">
                    <span class="activity-role">${user.role}</span>
                    <span class="activity-time">Last login: ${this.formatDate(user.lastLogin)}</span>
                  </div>
                </div>
                <div class="activity-status">
                  <span class="badge ${this.getUserStatusBadgeClass(user.status)}">${user.status}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
  
  renderUserManagementView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">User Management</h1>
            <p class="page-subtitle">Manage user accounts and permissions</p>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-secondary" onclick="window.AdminModule.renderAdminDashboard()">
              ← Back to Admin
            </button>
            <button class="btn btn-primary" onclick="window.AdminModule.renderNewUser()">
              <span class="btn-icon">➕</span>
              Add New User
            </button>
          </div>
        </div>
      </div>
      
      <!-- Filters -->
      <div class="card mb-6">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="form-group">
              <label for="role-filter" class="form-label">Role</label>
              <select id="role-filter" class="form-select">
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="director">Director</option>
                <option value="ra">RA</option>
                <option value="facilities">Facilities</option>
                <option value="student">Student</option>
              </select>
            </div>
            <div class="form-group">
              <label for="status-filter" class="form-label">Status</label>
              <select id="status-filter" class="form-select">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div class="form-group">
              <label for="search-filter" class="form-label">Search</label>
              <input type="text" id="search-filter" class="form-input" placeholder="Search users...">
            </div>
            <div class="form-group">
              <label class="form-label">&nbsp;</label>
              <button class="btn btn-secondary w-full" onclick="window.AdminModule.filterUsers()">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Users Table -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Users (${this.users.length})</h3>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${this.users.map(user => `
                  <tr>
                    <td>
                      <div class="user-info">
                        <div class="user-avatar">${user.avatar || '👤'}</div>
                        <div class="user-details">
                          <div class="user-name">${user.firstName} ${user.lastName}</div>
                          <div class="user-email">${user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="badge ${this.getRoleBadgeClass(user.role)}">${user.role}</span>
                    </td>
                    <td>
                      <span class="badge ${this.getUserStatusBadgeClass(user.status)}">${user.status}</span>
                    </td>
                    <td>${user.lastLogin ? this.formatDate(user.lastLogin) : 'Never'}</td>
                    <td>${this.formatDate(user.createdAt)}</td>
                    <td>
                      <div class="flex gap-2">
                        <button class="btn btn-sm btn-primary" onclick="window.AdminModule.renderUserDetail('${user.id}')">
                          View
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="window.AdminModule.editUser('${user.id}')">
                          Edit
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="window.AdminModule.toggleUserStatus('${user.id}')">
                          ${user.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
  
  renderSystemSettingsView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">System Settings</h1>
            <p class="page-subtitle">Configure system preferences and settings</p>
          </div>
          <button class="btn btn-secondary" onclick="window.AdminModule.renderAdminDashboard()">
            ← Back to Admin
          </button>
        </div>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- General Settings -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">General Settings</h3>
          </div>
          <div class="card-body">
            <form id="general-settings-form" class="space-y-4">
              <div class="form-group">
                <label for="system-name" class="form-label">System Name</label>
                <input type="text" id="system-name" name="systemName" class="form-input" value="${this.systemSettings.systemName || 'Dormitory Management System'}">
              </div>
              
              <div class="form-group">
                <label for="timezone" class="form-label">Timezone</label>
                <select id="timezone" name="timezone" class="form-select">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="date-format" class="form-label">Date Format</label>
                <select id="date-format" name="dateFormat" class="form-select">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              
              <div class="form-group">
                <label class="form-label">Features</label>
                <div class="checkbox-group">
                  <label class="checkbox-item">
                    <input type="checkbox" name="enableNotifications" ${this.systemSettings.enableNotifications ? 'checked' : ''}>
                    <span class="checkbox-label">Enable Notifications</span>
                  </label>
                  <label class="checkbox-item">
                    <input type="checkbox" name="enableAuditLogs" ${this.systemSettings.enableAuditLogs ? 'checked' : ''}>
                    <span class="checkbox-label">Enable Audit Logs</span>
                  </label>
                  <label class="checkbox-item">
                    <input type="checkbox" name="enableMaintenanceMode" ${this.systemSettings.enableMaintenanceMode ? 'checked' : ''}>
                    <span class="checkbox-label">Maintenance Mode</span>
                  </label>
                </div>
              </div>
              
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">
                  Save Settings
                </button>
                <button type="button" class="btn btn-secondary" onclick="window.AdminModule.resetSettings()">
                  Reset to Default
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <!-- Security Settings -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Security Settings</h3>
          </div>
          <div class="card-body">
            <form id="security-settings-form" class="space-y-4">
              <div class="form-group">
                <label for="session-timeout" class="form-label">Session Timeout (minutes)</label>
                <input type="number" id="session-timeout" name="sessionTimeout" class="form-input" value="${this.systemSettings.sessionTimeout || 30}" min="5" max="480">
              </div>
              
              <div class="form-group">
                <label for="max-login-attempts" class="form-label">Max Login Attempts</label>
                <input type="number" id="max-login-attempts" name="maxLoginAttempts" class="form-input" value="${this.systemSettings.maxLoginAttempts || 5}" min="3" max="10">
              </div>
              
              <div class="form-group">
                <label for="password-min-length" class="form-label">Minimum Password Length</label>
                <input type="number" id="password-min-length" name="passwordMinLength" class="form-input" value="${this.systemSettings.passwordMinLength || 8}" min="6" max="20">
              </div>
              
              <div class="form-group">
                <label class="form-label">Password Requirements</label>
                <div class="checkbox-group">
                  <label class="checkbox-item">
                    <input type="checkbox" name="requireUppercase" ${this.systemSettings.requireUppercase ? 'checked' : ''}>
                    <span class="checkbox-label">Require Uppercase</span>
                  </label>
                  <label class="checkbox-item">
                    <input type="checkbox" name="requireLowercase" ${this.systemSettings.requireLowercase ? 'checked' : ''}>
                    <span class="checkbox-label">Require Lowercase</span>
                  </label>
                  <label class="checkbox-item">
                    <input type="checkbox" name="requireNumbers" ${this.systemSettings.requireNumbers ? 'checked' : ''}>
                    <span class="checkbox-label">Require Numbers</span>
                  </label>
                  <label class="checkbox-item">
                    <input type="checkbox" name="requireSpecialChars" ${this.systemSettings.requireSpecialChars ? 'checked' : ''}>
                    <span class="checkbox-label">Require Special Characters</span>
                  </label>
                </div>
              </div>
              
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">
                  Save Security Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  }
  
  renderAuditLogsView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Audit Logs</h1>
            <p class="page-subtitle">System activity and audit trail</p>
          </div>
          <button class="btn btn-secondary" onclick="window.AdminModule.renderAdminDashboard()">
            ← Back to Admin
          </button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">📋</div>
          <h3 class="text-xl font-semibold mb-2">Audit Logs Coming Soon</h3>
          <p class="text-secondary mb-6">Comprehensive audit logging and activity tracking will be available in the next version.</p>
          <button class="btn btn-primary" onclick="window.AdminModule.renderAdminDashboard()">
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    `;
  }
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">User Not Found</h1>
        <p class="page-subtitle">The requested user could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">User Not Found</h3>
          <p class="text-secondary mb-6">The user you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.AdminModule.renderAdminDashboard()">
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods
  renderNewUserForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New User Form',
      message: 'User creation form will be implemented in the next version.'
    });
  }
  
  renderUserDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'User Details',
      message: 'User detail view will be implemented in the next version.'
    });
  }
  
  editUser(userId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Edit User',
      message: 'User editing functionality will be implemented in the next version.'
    });
  }
  
  toggleUserStatus(userId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Toggle User Status',
      message: 'User status management will be implemented in the next version.'
    });
  }
  
  filterUsers() {
    window.appState.addNotification({
      type: 'info',
      title: 'Filter Users',
      message: 'User filtering functionality will be implemented in the next version.'
    });
  }
  
  bulkUserActions() {
    window.appState.addNotification({
      type: 'info',
      title: 'Bulk Actions',
      message: 'Bulk user operations will be implemented in the next version.'
    });
  }
  
  systemMaintenance() {
    window.appState.addNotification({
      type: 'info',
      title: 'System Maintenance',
      message: 'System maintenance tools will be implemented in the next version.'
    });
  }
  
  resetSettings() {
    window.appState.addNotification({
      type: 'info',
      title: 'Reset Settings',
      message: 'Settings reset functionality will be implemented in the next version.'
    });
  }
  
  // Utility methods
  getRoleBadgeClass(role) {
    const classes = {
      'admin': 'badge-error',
      'director': 'badge-warning',
      'ra': 'badge-info',
      'facilities': 'badge-secondary',
      'student': 'badge-success'
    };
    return classes[role] || 'badge-gray';
  }
  
  getUserStatusBadgeClass(status) {
    const classes = {
      'active': 'badge-success',
      'inactive': 'badge-warning',
      'suspended': 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
  
  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }
}

// Create global instance
window.AdminModule = new AdminModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AdminModule;
}
