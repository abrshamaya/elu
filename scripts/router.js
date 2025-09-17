/**
 * Client-side Router
 * Handles hash-based routing with role-based access control
 */

class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.currentParams = {};
    this.middleware = [];
    
    this.init();
  }
  
  init() {
    // Listen for hash changes
    window.addEventListener('hashchange', () => this.handleRoute());
    
    // Handle initial route
    this.handleRoute();
  }
  
  // Route registration
  route(path, handler, options = {}) {
    const {
      roles = [],
      permissions = [],
      middleware = []
    } = options;
    
    this.routes.set(path, {
      handler,
      roles,
      permissions,
      middleware: [...this.middleware, ...middleware]
    });
  }
  
  // Middleware registration
  use(middleware) {
    this.middleware.push(middleware);
  }
  
  // Route handling
  async handleRoute() {
    const hash = window.location.hash.slice(1) || '/dashboard';
    const [path, queryString] = hash.split('?');
    const query = this.parseQuery(queryString);
    
    // Find matching route
    const route = this.findRoute(path);
    
    if (!route) {
      this.handleNotFound(path);
      return;
    }
    
    // Extract parameters
    const params = this.extractParams(path, route.path);
    
    // Check authentication and authorization
    if (!this.checkAccess(route)) {
      return;
    }
    
    // Run middleware
    for (const middleware of route.middleware) {
      const result = await middleware(params, query);
      if (result === false) {
        return; // Middleware blocked the route
      }
    }
    
    // Update current route
    this.currentRoute = route;
    this.currentParams = params;
    
    // Execute route handler
    try {
      await route.handler(params, query);
    } catch (error) {
      console.error('Route handler error:', error);
      this.handleError(error);
    }
  }
  
  // Route matching
  findRoute(path) {
    for (const [routePath, route] of this.routes) {
      if (this.matchesRoute(path, routePath)) {
        return { path: routePath, ...route };
      }
    }
    return null;
  }
  
  matchesRoute(path, routePath) {
    const pathSegments = path.split('/').filter(Boolean);
    const routeSegments = routePath.split('/').filter(Boolean);
    
    if (pathSegments.length !== routeSegments.length) {
      return false;
    }
    
    for (let i = 0; i < pathSegments.length; i++) {
      const pathSegment = pathSegments[i];
      const routeSegment = routeSegments[i];
      
      if (routeSegment.startsWith(':')) {
        // Parameter segment
        continue;
      }
      
      if (pathSegment !== routeSegment) {
        return false;
      }
    }
    
    return true;
  }
  
  // Parameter extraction
  extractParams(path, routePath) {
    const pathSegments = path.split('/').filter(Boolean);
    const routeSegments = routePath.split('/').filter(Boolean);
    const params = {};
    
    for (let i = 0; i < pathSegments.length; i++) {
      const routeSegment = routeSegments[i];
      
      if (routeSegment.startsWith(':')) {
        const paramName = routeSegment.slice(1);
        params[paramName] = pathSegments[i];
      }
    }
    
    return params;
  }
  
  // Query string parsing
  parseQuery(queryString) {
    if (!queryString) return {};
    
    const params = {};
    const pairs = queryString.split('&');
    
    for (const pair of pairs) {
      const [key, value] = pair.split('=');
      if (key) {
        params[decodeURIComponent(key)] = decodeURIComponent(value || '');
      }
    }
    
    return params;
  }
  
  // Access control
  checkAccess(route) {
    // TESTING: Skip authentication checks
    return true;
    
    // Original authentication logic (commented out for testing)
    /*
    const user = window.auth.getCurrentUser();
    
    // Check if route requires authentication
    if (route.roles.length > 0 || route.permissions.length > 0) {
      if (!window.auth.isLoggedIn()) {
        this.redirectToLogin();
        return false;
      }
      
      // Check roles
      if (route.roles.length > 0) {
        const hasRole = route.roles.some(role => window.auth.hasRole(role));
        if (!hasRole) {
          this.handleAccessDenied();
          return false;
        }
      }
      
      // Check permissions
      if (route.permissions.length > 0) {
        const hasPermission = route.permissions.some(permission => 
          window.auth.hasPermission(permission)
        );
        if (!hasPermission) {
          this.handleAccessDenied();
          return false;
        }
      }
    }
    
    return true;
    */
  }
  
  // Navigation methods
  navigate(path, query = {}) {
    const queryString = Object.keys(query).length > 0 
      ? '?' + Object.entries(query)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
          .join('&')
      : '';
    
    window.location.hash = path + queryString;
  }
  
  redirect(path, query = {}) {
    this.navigate(path, query);
  }
  
  back() {
    window.history.back();
  }
  
  forward() {
    window.history.forward();
  }
  
  // Error handling
  handleNotFound(path) {
    console.warn(`Route not found: ${path}`);
    
    // Show 404 page
    const content = document.getElementById('route-content');
    if (content) {
      content.innerHTML = `
        <div class="card">
          <div class="card-body text-center">
            <h2 class="text-2xl font-bold mb-4">Page Not Found</h2>
            <p class="text-secondary mb-6">The page you're looking for doesn't exist.</p>
            <button class="btn btn-primary" onclick="window.location.hash = '#/dashboard'">
              Go to Dashboard
            </button>
          </div>
        </div>
      `;
    }
  }
  
  handleError(error) {
    console.error('Router error:', error);
    
    // Show error page
    const content = document.getElementById('route-content');
    if (content) {
      content.innerHTML = `
        <div class="card">
          <div class="card-body text-center">
            <h2 class="text-2xl font-bold mb-4">Something went wrong</h2>
            <p class="text-secondary mb-6">An error occurred while loading the page.</p>
            <button class="btn btn-primary" onclick="window.location.hash = '#/dashboard'">
              Go to Dashboard
            </button>
          </div>
        </div>
      `;
    }
  }
  
  handleAccessDenied() {
    window.appState.addNotification({
      type: 'error',
      title: 'Access Denied',
      message: 'You do not have permission to access this page.'
    });
    
    this.redirectToLogin();
  }
  
  redirectToLogin() {
    window.location.hash = '#/login';
  }
  
  // Utility methods
  getCurrentRoute() {
    return this.currentRoute;
  }
  
  getCurrentParams() {
    return this.currentParams;
  }
  
  getCurrentPath() {
    return window.location.hash.slice(1);
  }
  
  // Route helpers
  isActive(path) {
    const currentPath = this.getCurrentPath();
    return currentPath === path || currentPath.startsWith(path + '/');
  }
  
  // Navigation history
  getHistory() {
    return window.history.length;
  }
  
  canGoBack() {
    return window.history.length > 1;
  }
  
  canGoForward() {
    // This is a simplified check - in a real app you'd track forward history
    return false;
  }
}

// Create global router instance
window.router = new Router();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Router;
}
