/**
 * Authentication System
 * Handles user authentication, role-based access control, and session management
 */

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.isAuthenticated = false;
    this.roles = {
      admin: ['admin', 'director', 'ra', 'facilities', 'student'],
      director: ['director', 'ra', 'facilities', 'student'],
      ra: ['ra', 'student'],
      facilities: ['facilities'],
      student: ['student']
    };
    
    this.init();
  }
  
  init() {
    // TESTING: Auto-login as admin
    const adminUser = {
      id: 'admin-001',
      username: 'admin',
      email: 'admin@elu.edu',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      avatar: '👨‍💼',
      permissions: ['*'],
      lastLogin: new Date().toISOString(),
      createdAt: '2024-01-01T00:00:00Z'
    };
    
    // Set user in state
    window.appState.setState('user', adminUser);
    window.appState.setState('isAuthenticated', true);
    
    this.currentUser = adminUser;
    this.isAuthenticated = true;
    
    // Subscribe to state changes
    window.appState.subscribe('user', (user) => {
      this.currentUser = user;
      this.isAuthenticated = !!user;
      this.updateUI();
    });
    
    this.updateUI();
  }
  
  // Mock users for testing
  getMockUsers() {
    return [
      {
        id: 'admin-001',
        username: 'admin',
        password: 'admin123',
        email: 'admin@elu.edu',
        firstName: 'System',
        lastName: 'Administrator',
        role: 'admin',
        avatar: '👨‍💼',
        permissions: ['*'],
        lastLogin: null,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'director-001',
        username: 'director',
        password: 'director123',
        email: 'director@elu.edu',
        firstName: 'Sarah',
        lastName: 'Johnson',
        role: 'director',
        avatar: '👩‍💼',
        permissions: ['housing.applications', 'housing.assignments', 'housing.inventory', 'conduct.incidents', 'communications', 'reporting'],
        lastLogin: null,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'ra-001',
        username: 'ra',
        password: 'ra123',
        email: 'ra@elu.edu',
        firstName: 'Michael',
        lastName: 'Chen',
        role: 'ra',
        avatar: '👨‍🎓',
        permissions: ['housing.checkin', 'conduct.incidents', 'communications'],
        lastLogin: null,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'facilities-001',
        username: 'facilities',
        password: 'facilities123',
        email: 'facilities@elu.edu',
        firstName: 'David',
        lastName: 'Rodriguez',
        role: 'facilities',
        avatar: '👷',
        permissions: ['maintenance.workorders', 'housing.inventory'],
        lastLogin: null,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 'student-001',
        username: 'student',
        password: 'student123',
        email: 'student@elu.edu',
        firstName: 'Emma',
        lastName: 'Williams',
        role: 'student',
        avatar: '👩‍🎓',
        permissions: ['housing.applications', 'housing.assignments', 'maintenance.requests'],
        lastLogin: null,
        createdAt: '2024-01-01T00:00:00Z'
      }
    ];
  }
  
  // Authentication methods
  async login(username, password) {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const users = this.getMockUsers();
      const user = users.find(u => u.username === username && u.password === password);
      
      if (!user) {
        throw new Error('Invalid username or password');
      }
      
      // Update user with login time
      const updatedUser = {
        ...user,
        lastLogin: new Date().toISOString()
      };
      
      // Set user in state
      window.appState.setState('user', updatedUser);
      window.appState.setState('isAuthenticated', true);
      
      // Log audit event
      window.appState.logAuditEvent('user.login', {
        userId: user.id,
        username: user.username,
        role: user.role
      });
      
      // Show success notification
      window.appState.addNotification({
        type: 'success',
        title: 'Login Successful',
        message: `Welcome back, ${user.firstName}!`
      });
      
      return updatedUser;
      
    } catch (error) {
      // Log failed login attempt
      window.appState.logAuditEvent('user.login_failed', {
        username,
        error: error.message
      });
      
      throw error;
    }
  }
  
  async logout() {
    const user = this.currentUser;
    
    // Log audit event
    if (user) {
      window.appState.logAuditEvent('user.logout', {
        userId: user.id,
        username: user.username
      });
    }
    
    // Clear user state
    window.appState.setState('user', null);
    window.appState.setState('isAuthenticated', false);
    
    // Clear notifications
    window.appState.clearNotifications();
    
    // Redirect to login
    window.location.hash = '#/login';
    
    // Show logout notification
    window.appState.addNotification({
      type: 'info',
      title: 'Logged Out',
      message: 'You have been logged out successfully.'
    });
  }
  
  // Role and permission checking
  hasRole(requiredRole) {
    if (!this.isAuthenticated || !this.currentUser) {
      return false;
    }
    
    const userRole = this.currentUser.role;
    const allowedRoles = this.roles[requiredRole] || [requiredRole];
    
    return allowedRoles.includes(userRole);
  }
  
  hasPermission(permission) {
    if (!this.isAuthenticated || !this.currentUser) {
      return false;
    }
    
    const userPermissions = this.currentUser.permissions || [];
    
    // Admin has all permissions
    if (userPermissions.includes('*')) {
      return true;
    }
    
    // Check specific permission
    return userPermissions.includes(permission);
  }
  
  canAccess(module) {
    const modulePermissions = {
      'housing.applications': ['housing.applications'],
      'housing.inventory': ['housing.inventory'],
      'housing.assignments': ['housing.assignments'],
      'housing.checkin': ['housing.checkin'],
      'maintenance': ['maintenance.workorders', 'maintenance.requests'],
      'conduct': ['conduct.incidents'],
      'communications': ['communications'],
      'access': ['access.management'],
      'reporting': ['reporting'],
      'admin': ['admin']
    };
    
    const requiredPermissions = modulePermissions[module] || [module];
    
    return requiredPermissions.some(permission => this.hasPermission(permission));
  }
  
  // UI updates
  updateUI() {
    this.updateUserMenu();
    this.updateNavigation();
  }
  
  updateUserMenu() {
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');
    const userDropdown = document.getElementById('user-dropdown');
    
    if (this.isAuthenticated && this.currentUser) {
      if (userAvatar) {
        userAvatar.textContent = this.currentUser.avatar || '👤';
      }
      
      if (userName) {
        userName.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
      }
      
      if (userDropdown) {
        userDropdown.style.display = 'none';
      }
    } else {
      if (userAvatar) {
        userAvatar.textContent = '👤';
      }
      
      if (userName) {
        userName.textContent = 'Guest';
      }
      
      if (userDropdown) {
        userDropdown.style.display = 'none';
      }
    }
  }
  
  updateNavigation() {
    const navList = document.getElementById('main-nav');
    if (!navList) return;
    
    // Clear existing navigation
    navList.innerHTML = '';
    
    // Define navigation items with required roles
    const navItems = [
      { path: '#/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'director', 'ra', 'facilities', 'student'] },
      { path: '#/halls', label: 'Halls', icon: '🏢', roles: ['admin', 'director', 'ra', 'facilities', 'student'] },
      { path: '#/applications', label: 'Applications', icon: '📝', roles: ['admin', 'director', 'ra'] },
      { path: '#/assignments', label: 'Assignments', icon: '🏠', roles: ['admin', 'director', 'ra', 'student'] },
      { path: '#/maintenance', label: 'Maintenance', icon: '🔧', roles: ['admin', 'director', 'ra', 'facilities', 'student'] },
      { path: '#/communications', label: 'Communications', icon: '💬', roles: ['admin', 'director', 'ra'] },
      { path: '#/access', label: 'Access', icon: '🔑', roles: ['admin', 'director'] },
      { path: '#/reports', label: 'Reports', icon: '📈', roles: ['admin', 'director'] },
      { path: '#/admin', label: 'Admin', icon: '⚙️', roles: ['admin'] }
    ];
    
    // Filter navigation based on user role
    const userRole = this.currentUser?.role;
    const visibleItems = navItems.filter(item => 
      !this.isAuthenticated || item.roles.includes(userRole)
    );
    
    // Create navigation items
    visibleItems.forEach(item => {
      const li = document.createElement('li');
      li.className = 'nav-item';
      
      const a = document.createElement('a');
      a.href = item.path;
      a.className = 'nav-link';
      a.innerHTML = `<span class="nav-icon">${item.icon}</span> <span class="nav-label">${item.label}</span>`;
      
      li.appendChild(a);
      navList.appendChild(li);
    });
  }
  
  // Route protection
  protectRoute(route, callback) {
    return (params) => {
      if (!this.isAuthenticated) {
        window.location.hash = '#/login';
        return;
      }
      
      // Check if user can access this route
      if (!this.canAccess(route)) {
        window.appState.addNotification({
          type: 'error',
          title: 'Access Denied',
          message: 'You do not have permission to access this page.'
        });
        window.location.hash = '#/dashboard';
        return;
      }
      
      return callback(params);
    };
  }
  
  // Get current user info
  getCurrentUser() {
    return this.currentUser;
  }
  
  getCurrentRole() {
    return this.currentUser?.role;
  }
  
  isLoggedIn() {
    return this.isAuthenticated;
  }
  
  // User management (admin only)
  async getUsers() {
    if (!this.hasRole('admin')) {
      throw new Error('Access denied');
    }
    
    return this.getMockUsers();
  }
  
  async createUser(userData) {
    if (!this.hasRole('admin')) {
      throw new Error('Access denied');
    }
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newUser = {
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      lastLogin: null,
      ...userData
    };
    
    // Log audit event
    window.appState.logAuditEvent('user.create', {
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role
    });
    
    return newUser;
  }
  
  async updateUser(userId, updates) {
    if (!this.hasRole('admin')) {
      throw new Error('Access denied');
    }
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Log audit event
    window.appState.logAuditEvent('user.update', {
      userId,
      updates
    });
    
    return { id: userId, ...updates };
  }
  
  async deleteUser(userId) {
    if (!this.hasRole('admin')) {
      throw new Error('Access denied');
    }
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Log audit event
    window.appState.logAuditEvent('user.delete', {
      userId
    });
    
    return { success: true };
  }
}

// Create global auth instance
window.auth = new AuthManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthManager;
}
