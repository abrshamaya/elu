/**
 * Main Application Entry Point
 * Initializes the app and sets up routing
 */

class App {
  constructor() {
    this.isInitialized = false;
    this.init();
  }
  
  async init() {
    if (this.isInitialized) return;
    
    try {
      // Show loading spinner
      window.appState.setLoading(true);
      
      // Initialize theme
      this.initializeTheme();
      
      // Load application data
      await window.appState.loadData();
      
      // Set up routing
      this.setupRouting();
      
      // Set up event listeners
      this.setupEventListeners();
      
      // Initialize UI components
      this.initializeUI();
      
      this.isInitialized = true;
      
      // Hide loading spinner
      window.appState.setLoading(false);
      
      // Show welcome notification
      window.appState.addNotification({
        type: 'info',
        title: 'Welcome to ELU Housing',
        message: 'The dormitory management system is ready.'
      });
      
    } catch (error) {
      console.error('App initialization error:', error);
      window.appState.setLoading(false);
      
      window.appState.addNotification({
        type: 'error',
        title: 'Initialization Error',
        message: 'Failed to initialize the application. Please refresh the page.'
      });
    }
  }
  
  initializeTheme() {
    const savedTheme = window.appState.getState('theme') || 'light';
    window.appState.setTheme(savedTheme);
    
    // Theme toggle button
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        window.appState.toggleTheme();
      });
    }
  }
  
  setupRouting() {
    // Login route
    window.router.route('/login', () => {
      this.renderLoginPage();
    });
    
    // Dashboard route
    window.router.route('/dashboard', () => {
      this.renderDashboard();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    // Housing Applications routes
    window.router.route('/applications', () => {
      this.renderHousingApplications();
    }, { roles: ['admin', 'director', 'ra'] });
    
    window.router.route('/applications/new', () => {
      this.renderNewApplication();
    }, { roles: ['admin', 'director', 'ra', 'student'] });
    
    window.router.route('/applications/:id', (params) => {
      this.renderApplicationDetail(params.id);
    }, { roles: ['admin', 'director', 'ra'] });
    
    // Room Inventory routes
    window.router.route('/halls', () => {
      this.renderHallsList();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    window.router.route('/halls/:id', (params) => {
      this.renderHallDetail(params.id);
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    window.router.route('/rooms/:id', (params) => {
      this.renderRoomDetail(params.id);
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    // Assignments routes
    window.router.route('/assignments', () => {
      this.renderAssignments();
    }, { roles: ['admin', 'director', 'ra', 'student'] });
    
    window.router.route('/assignments/new', () => {
      this.renderNewAssignment();
    }, { roles: ['admin', 'director', 'ra'] });
    
    
    // Maintenance routes
    window.router.route('/maintenance', () => {
      this.renderMaintenance();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    window.router.route('/maintenance/new', () => {
      this.renderNewWorkOrder();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    
    // Communications routes
    window.router.route('/communications', () => {
      this.renderCommunications();
    }, { roles: ['admin', 'director', 'ra'] });
    
    window.router.route('/communications/new', () => {
      this.renderNewMessage();
    }, { roles: ['admin', 'director', 'ra'] });
    
    // Access routes
    window.router.route('/access', () => {
      this.renderAccess();
    }, { roles: ['admin', 'director'] });
    
    // Reports routes
    window.router.route('/reports', () => {
      this.renderReports();
    }, { roles: ['admin', 'director'] });
    
    // Admin routes
    window.router.route('/admin', () => {
      this.renderAdmin();
    }, { roles: ['admin'] });
    
    // Profile route
    window.router.route('/profile', () => {
      this.renderProfile();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
    
    // Settings route
    window.router.route('/settings', () => {
      this.renderSettings();
    }, { roles: ['admin', 'director', 'ra', 'facilities', 'student'] });
  }
  
  setupEventListeners() {
    // User menu
    const userBtn = document.getElementById('user-btn');
    const userDropdown = document.getElementById('user-dropdown');
    
    if (userBtn && userDropdown) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
      });
      
      // Close dropdown when clicking outside
      document.addEventListener('click', () => {
        userDropdown.style.display = 'none';
      });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        window.auth.logout();
      });
    }
    
    // Navigation active states
    document.addEventListener('click', (e) => {
      if (e.target.matches('.nav-link')) {
        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
          link.classList.remove('active');
        });
        
        // Add active class to clicked link
        e.target.classList.add('active');
      }
    });
  }
  
  initializeUI() {
    // Update navigation based on current route
    this.updateNavigation();
    
    // Set up notification component
    if (window.notificationComponent) {
      window.notificationComponent.render();
    }
  }
  
  updateNavigation() {
    const currentPath = window.router.getCurrentPath();
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      
      const href = link.getAttribute('href');
      if (href && currentPath.startsWith(href.replace('#', ''))) {
        link.classList.add('active');
      }
    });
  }
  
  // Route handlers
  renderLoginPage() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="login-container">
        <div class="login-card">
          <div class="login-header">
            <h1 class="login-title">ELU Housing Management</h1>
            <p class="login-subtitle">Sign in to your account</p>
          </div>
          
          <form class="login-form" id="login-form">
            <div class="form-group">
              <label for="username" class="form-label">Username</label>
              <input type="text" id="username" name="username" class="form-input" required>
            </div>
            
            <div class="form-group">
              <label for="password" class="form-label">Password</label>
              <input type="password" id="password" name="password" class="form-input" required>
            </div>
            
            <button type="submit" class="btn btn-primary btn-lg w-full">Sign In</button>
          </form>
          
          <div class="login-demo">
            <h3>Demo Users</h3>
            <div class="demo-users">
              <button class="demo-user-btn" data-username="admin" data-password="admin123">
                <span class="demo-role">Admin</span>
                <span class="demo-name">System Administrator</span>
              </button>
              <button class="demo-user-btn" data-username="director" data-password="director123">
                <span class="demo-role">Director</span>
                <span class="demo-name">Sarah Johnson</span>
              </button>
              <button class="demo-user-btn" data-username="ra" data-password="ra123">
                <span class="demo-role">RA</span>
                <span class="demo-name">Michael Chen</span>
              </button>
              <button class="demo-user-btn" data-username="facilities" data-password="facilities123">
                <span class="demo-role">Facilities</span>
                <span class="demo-name">David Rodriguez</span>
              </button>
              <button class="demo-user-btn" data-username="student" data-password="student123">
                <span class="demo-role">Student</span>
                <span class="demo-name">Emma Williams</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Handle form submission
    const form = document.getElementById('login-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const username = formData.get('username');
        const password = formData.get('password');
        
        try {
          await window.auth.login(username, password);
          window.location.hash = '#/dashboard';
        } catch (error) {
          window.appState.addNotification({
            type: 'error',
            title: 'Login Failed',
            message: error.message
          });
        }
      });
    }
    
    // Handle demo user buttons
    document.querySelectorAll('.demo-user-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const username = btn.dataset.username;
        const password = btn.dataset.password;
        
        document.getElementById('username').value = username;
        document.getElementById('password').value = password;
      });
    });
  }
  
  renderDashboard() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Welcome back, ${window.auth.getCurrentUser()?.firstName || 'User'}!</p>
      </div>
      
      <div class="dashboard-grid">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <h3>Quick Stats</h3>
          </div>
          <div class="dashboard-card-body">
            <div class="stat-grid">
              <div class="stat-item">
                <div class="stat-value">1,247</div>
                <div class="stat-label">Total Students</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">98.2%</div>
                <div class="stat-label">Occupancy Rate</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">23</div>
                <div class="stat-label">Pending Applications</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">7</div>
                <div class="stat-label">Open Work Orders</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <h3>Recent Activity</h3>
          </div>
          <div class="dashboard-card-body">
            <div class="activity-list">
              <div class="activity-item">
                <div class="activity-icon">🏠</div>
                <div class="activity-content">
                  <div class="activity-title">New room assignment</div>
                  <div class="activity-time">2 minutes ago</div>
                </div>
              </div>
              <div class="activity-item">
                <div class="activity-icon">📝</div>
                <div class="activity-content">
                  <div class="activity-title">Application submitted</div>
                  <div class="activity-time">15 minutes ago</div>
                </div>
              </div>
              <div class="activity-item">
                <div class="activity-icon">🔧</div>
                <div class="activity-content">
                  <div class="activity-title">Work order completed</div>
                  <div class="activity-time">1 hour ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <h3>Quick Actions</h3>
          </div>
          <div class="dashboard-card-body">
            <div class="quick-actions">
              <a href="#/applications/new" class="quick-action-btn">
                <span class="quick-action-icon">📝</span>
                <span class="quick-action-text">New Application</span>
              </a>
              <a href="#/maintenance/new" class="quick-action-btn">
                <span class="quick-action-icon">🔧</span>
                <span class="quick-action-text">Report Issue</span>
              </a>
              <a href="#/assignments" class="quick-action-btn">
                <span class="quick-action-icon">🏠</span>
                <span class="quick-action-text">Room Selection</span>
              </a>
              <a href="#/communications/new" class="quick-action-btn">
                <span class="quick-action-icon">💬</span>
                <span class="quick-action-text">Send Message</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  // Module renderers (will be implemented in individual module files)
  renderHousingApplications() {
    if (window.HousingApplicationsModule) {
      window.HousingApplicationsModule.render();
    } else {
      this.renderPlaceholder('Housing Applications', 'Manage student housing applications and eligibility');
    }
  }
  
  renderNewApplication() {
    if (window.HousingApplicationsModule) {
      window.HousingApplicationsModule.renderNew();
    } else {
      this.renderPlaceholder('New Application', 'Submit a new housing application');
    }
  }
  
  renderApplicationDetail(id) {
    if (window.HousingApplicationsModule) {
      window.HousingApplicationsModule.renderDetail(id);
    } else {
      this.renderPlaceholder('Application Details', `Viewing application ${id}`);
    }
  }
  
  renderHallsList() {
    if (window.RoomInventoryModule) {
      window.RoomInventoryModule.renderHalls();
    } else {
      this.renderPlaceholder('Halls', 'View dormitory halls and room inventory');
    }
  }
  
  renderHallDetail(id) {
    if (window.RoomInventoryModule) {
      window.RoomInventoryModule.renderHallDetail(id);
    } else {
      this.renderPlaceholder('Hall Details', `Viewing hall ${id}`);
    }
  }
  
  renderRoomDetail(id) {
    if (window.RoomInventoryModule) {
      window.RoomInventoryModule.renderRoomDetail(id);
    } else {
      this.renderPlaceholder('Room Details', `Viewing room ${id}`);
    }
  }
  
  renderAssignments() {
    if (window.AssignmentsModule) {
      window.AssignmentsModule.render();
    } else {
      this.renderPlaceholder('Assignments', 'Manage room assignments and selection');
    }
  }
  
  renderNewAssignment() {
    if (window.AssignmentsModule) {
      window.AssignmentsModule.renderNew();
    } else {
      this.renderPlaceholder('New Assignment', 'Create a new room assignment');
    }
  }
  
  
  renderMaintenance() {
    if (window.MaintenanceModule) {
      window.MaintenanceModule.render();
    } else {
      this.renderPlaceholder('Maintenance', 'Manage work orders and maintenance requests');
    }
  }
  
  renderNewWorkOrder() {
    if (window.MaintenanceModule) {
      window.MaintenanceModule.renderNew();
    } else {
      this.renderPlaceholder('New Work Order', 'Submit a new maintenance request');
    }
  }
  
  
  renderCommunications() {
    if (window.CommunicationsModule) {
      window.CommunicationsModule.render();
    } else {
      this.renderPlaceholder('Communications', 'Send messages and manage templates');
    }
  }
  
  renderNewMessage() {
    if (window.CommunicationsModule) {
      window.CommunicationsModule.renderNew();
    } else {
      this.renderPlaceholder('New Message', 'Compose a new message');
    }
  }
  
  renderAccess() {
    if (window.AccessIdentityModule) {
      window.AccessIdentityModule.render();
    } else {
      this.renderPlaceholder('Access Management', 'Manage access cards and guest passes');
    }
  }
  
  renderReports() {
    if (window.ReportingModule) {
      window.ReportingModule.render();
    } else {
      this.renderPlaceholder('Reports', 'View analytics and generate reports');
    }
  }
  
  renderAdmin() {
    if (window.AdminModule) {
      window.AdminModule.render();
    } else {
      this.renderPlaceholder('Admin', 'System administration and settings');
    }
  }
  
  renderProfile() {
    this.renderPlaceholder('Profile', 'Manage your user profile');
  }
  
  renderSettings() {
    this.renderPlaceholder('Settings', 'Configure application settings');
  }
  
  renderPlaceholder(title, description) {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">${description}</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">🚧</div>
          <h3 class="text-xl font-semibold mb-2">Coming Soon</h3>
          <p class="text-secondary">This module is under development and will be available soon.</p>
        </div>
      </div>
    `;
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}
