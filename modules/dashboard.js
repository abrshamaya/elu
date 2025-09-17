/**
 * Dashboard Module
 * Main dashboard with charts and analytics overview
 */

class DashboardModule {
  constructor() {
    this.data = {};
    
    this.init();
  }
  
  init() {
    this.loadData();
  }
  
  async loadData() {
    try {
      // Load all data for dashboard
      const [studentsRes, applicationsRes, assignmentsRes, workOrdersRes, incidentsRes] = await Promise.all([
        fetch('data/students.json'),
        fetch('data/applications.json'),
        fetch('data/assignments.json'),
        fetch('data/workorders.json'),
        fetch('data/incidents.json')
      ]);
      
      this.data.students = await studentsRes.json();
      this.data.applications = await applicationsRes.json();
      this.data.assignments = await assignmentsRes.json();
      this.data.workOrders = await workOrdersRes.json();
      this.data.incidents = await incidentsRes.json();
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }
  
  render() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const stats = this.calculateStats();
    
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
                <div class="stat-value">${stats.totalStudents}</div>
                <div class="stat-label">Total Students</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">${stats.occupancyRate}%</div>
                <div class="stat-label">Occupancy Rate</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">${stats.pendingApplications}</div>
                <div class="stat-label">Pending Applications</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">${stats.openWorkOrders}</div>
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
  
  calculateStats() {
    const totalStudents = this.data.students?.length || 0;
    const totalAssignments = this.data.assignments?.length || 0;
    const occupancyRate = totalStudents > 0 ? Math.round((totalAssignments / totalStudents) * 100) : 0;
    const pendingApplications = this.data.applications?.filter(app => app.status === 'pending').length || 0;
    const openWorkOrders = this.data.workOrders?.filter(wo => wo.status !== 'completed').length || 0;
    
    return {
      totalStudents,
      occupancyRate,
      pendingApplications,
      openWorkOrders
    };
  }
}

window.DashboardModule = new DashboardModule();
