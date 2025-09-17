/**
 * Reporting & Analytics Module
 * Manages data analysis, report generation, and analytics dashboard
 */

class ReportingModule {
  constructor() {
    this.reports = [];
    this.students = [];
    this.halls = [];
    this.assignments = [];
    this.workOrders = [];
    this.messages = [];
    this.accessCards = [];
    this.guestPasses = [];
    this.currentView = 'reports';
    this.currentReport = null;
    this.filters = {
      dateRange: '',
      hall: '',
      category: '',
      status: ''
    };
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [
        studentsRes, hallsRes, assignmentsRes, workOrdersRes,
        messagesRes, accessCardsRes, guestPassesRes
      ] = await Promise.all([
        fetch('data/students.json'),
        fetch('data/halls.json'),
        fetch('data/assignments.json'),
        fetch('data/work-orders.json'),
        fetch('data/messages.json'),
        fetch('data/access-cards.json'),
        fetch('data/guest-passes.json')
      ]);
      
      this.students = await studentsRes.json();
      this.halls = await hallsRes.json();
      this.assignments = await assignmentsRes.json();
      this.workOrders = await workOrdersRes.json();
      this.messages = await messagesRes.json();
      this.accessCards = await accessCardsRes.json();
      this.guestPasses = await guestPassesRes.json();
      
      // Update app state
      window.appState.setState('students', this.students);
      window.appState.setState('halls', this.halls);
      window.appState.setState('assignments', this.assignments);
      window.appState.setState('workOrders', this.workOrders);
      window.appState.setState('messages', this.messages);
      window.appState.setState('accessCards', this.accessCards);
      window.appState.setState('guestPasses', this.guestPasses);
      
    } catch (error) {
      console.error('Failed to load reporting data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load reporting data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('students', (students) => {
      this.students = students;
      if (this.currentView === 'reports') {
        this.renderAnalyticsOverview();
      }
    });
  }
  
  // Main render methods
  renderAnalyticsOverview() {
    this.currentView = 'reports';
    this.renderReportsDashboard();
  }
  
  renderReportsDashboard() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate comprehensive statistics
    const totalStudents = this.students.length;
    const totalHalls = this.halls.length;
    const totalRooms = this.halls.reduce((sum, hall) => sum + hall.floors.reduce((floorSum, floor) => floorSum + floor.rooms.length, 0), 0);
    const totalAssignments = this.assignments.length;
    const activeAssignments = this.assignments.filter(a => a.status === 'active').length;
    const pendingAssignments = this.assignments.filter(a => a.status === 'pending').length;
    
    const totalWorkOrders = this.workOrders.length;
    const openWorkOrders = this.workOrders.filter(w => w.status === 'open').length;
    const inProgressWorkOrders = this.workOrders.filter(w => w.status === 'in-progress').length;
    const completedWorkOrders = this.workOrders.filter(w => w.status === 'completed').length;
    
    const totalMessages = this.messages.length;
    const sentMessages = this.messages.filter(m => m.status === 'sent').length;
    const deliveredMessages = this.messages.filter(m => m.status === 'delivered').length;
    
    const totalAccessCards = this.accessCards.length;
    const activeAccessCards = this.accessCards.filter(c => c.status === 'active').length;
    const totalGuestPasses = this.guestPasses.length;
    const activeGuestPasses = this.guestPasses.filter(p => p.status === 'active').length;
    
    // Calculate occupancy rate
    const totalCapacity = this.halls.reduce((sum, hall) => sum + hall.capacity, 0);
    const occupancyRate = totalCapacity > 0 ? Math.round((activeAssignments / totalCapacity) * 100) : 0;
    
    // Calculate maintenance efficiency
    const maintenanceEfficiency = totalWorkOrders > 0 ? Math.round((completedWorkOrders / totalWorkOrders) * 100) : 0;
    
    // Calculate message delivery rate
    const messageDeliveryRate = totalMessages > 0 ? Math.round((deliveredMessages / totalMessages) * 100) : 0;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Reports & Analytics</h1>
        <p class="page-subtitle">Comprehensive data analysis and report generation</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.ReportingModule.renderReportBuilder()">
            <span class="btn-icon">📊</span>
            Report Builder
          </button>
          <button class="btn btn-secondary" onclick="window.ReportingModule.exportAllData()">
            <span class="btn-icon">📄</span>
            Export All Data
          </button>
        </div>
      </div>
      
      <!-- Key Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">${totalStudents}</div>
            <div class="stat-label">Total Students</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏢</div>
          <div class="stat-content">
            <div class="stat-value">${totalHalls}</div>
            <div class="stat-label">Residence Halls</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏠</div>
          <div class="stat-content">
            <div class="stat-value">${totalRooms}</div>
            <div class="stat-label">Total Rooms</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-value">${occupancyRate}%</div>
            <div class="stat-label">Occupancy Rate</div>
          </div>
        </div>
      </div>
      
      <!-- Performance Metrics -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div class="performance-card">
          <div class="performance-header">
            <h3 class="performance-title">Maintenance Efficiency</h3>
            <div class="performance-value">${maintenanceEfficiency}%</div>
          </div>
          <div class="performance-details">
            <div class="performance-detail">
              <span class="detail-label">Completed:</span>
              <span class="detail-value">${completedWorkOrders}</span>
            </div>
            <div class="performance-detail">
              <span class="detail-label">Total:</span>
              <span class="detail-value">${totalWorkOrders}</span>
            </div>
          </div>
          <div class="performance-bar">
            <div class="performance-fill" style="width: ${maintenanceEfficiency}%"></div>
          </div>
        </div>
        
        <div class="performance-card">
          <div class="performance-header">
            <h3 class="performance-title">Message Delivery</h3>
            <div class="performance-value">${messageDeliveryRate}%</div>
          </div>
          <div class="performance-details">
            <div class="performance-detail">
              <span class="detail-label">Delivered:</span>
              <span class="detail-value">${deliveredMessages}</span>
            </div>
            <div class="performance-detail">
              <span class="detail-label">Total:</span>
              <span class="detail-value">${totalMessages}</span>
            </div>
          </div>
          <div class="performance-bar">
            <div class="performance-fill" style="width: ${messageDeliveryRate}%"></div>
          </div>
        </div>
        
        <div class="performance-card">
          <div class="performance-header">
            <h3 class="performance-title">Access Management</h3>
            <div class="performance-value">${Math.round((activeAccessCards / totalAccessCards) * 100)}%</div>
          </div>
          <div class="performance-details">
            <div class="performance-detail">
              <span class="detail-label">Active Cards:</span>
              <span class="detail-value">${activeAccessCards}</span>
            </div>
            <div class="performance-detail">
              <span class="detail-label">Total Cards:</span>
              <span class="detail-value">${totalAccessCards}</span>
            </div>
          </div>
          <div class="performance-bar">
            <div class="performance-fill" style="width: ${Math.round((activeAccessCards / totalAccessCards) * 100)}%"></div>
          </div>
        </div>
      </div>
      
      <!-- Report Categories -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Housing Reports</h3>
          </div>
          <div class="card-body">
            <div class="report-category-list">
              <div class="report-category-item" onclick="window.ReportingModule.renderHousingReports()">
                <div class="report-category-icon">🏠</div>
                <div class="report-category-content">
                  <div class="report-category-name">Housing Analytics</div>
                  <div class="report-category-desc">Occupancy, assignments, and room utilization</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
              <div class="report-category-item" onclick="window.ReportingModule.generateOccupancyReport()">
                <div class="report-category-icon">📊</div>
                <div class="report-category-content">
                  <div class="report-category-name">Occupancy Report</div>
                  <div class="report-category-desc">Hall-by-hall occupancy analysis</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
              <div class="report-category-item" onclick="window.ReportingModule.generateAssignmentReport()">
                <div class="report-category-icon">📝</div>
                <div class="report-category-content">
                  <div class="report-category-name">Assignment Report</div>
                  <div class="report-category-desc">Student assignment status and trends</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Operations Reports</h3>
          </div>
          <div class="card-body">
            <div class="report-category-list">
              <div class="report-category-item" onclick="window.ReportingModule.renderMaintenanceReports()">
                <div class="report-category-icon">🔧</div>
                <div class="report-category-content">
                  <div class="report-category-name">Maintenance Reports</div>
                  <div class="report-category-desc">Work orders, SLA tracking, and efficiency</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
              <div class="report-category-item" onclick="window.ReportingModule.renderAccessReports()">
                <div class="report-category-icon">🔑</div>
                <div class="report-category-content">
                  <div class="report-category-name">Access Reports</div>
                  <div class="report-category-desc">Access cards and guest pass analytics</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
              <div class="report-category-item" onclick="window.ReportingModule.renderCommunicationsReports()">
                <div class="report-category-icon">💬</div>
                <div class="report-category-content">
                  <div class="report-category-name">Communications</div>
                  <div class="report-category-desc">Message delivery and engagement metrics</div>
                </div>
                <div class="report-category-arrow">→</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="quick-stat-card">
          <div class="quick-stat-icon">📋</div>
          <div class="quick-stat-content">
            <div class="quick-stat-value">${pendingAssignments}</div>
            <div class="quick-stat-label">Pending Assignments</div>
          </div>
        </div>
        <div class="quick-stat-card">
          <div class="quick-stat-icon">🔧</div>
          <div class="quick-stat-content">
            <div class="quick-stat-value">${openWorkOrders}</div>
            <div class="quick-stat-label">Open Work Orders</div>
          </div>
        </div>
        <div class="quick-stat-card">
          <div class="quick-stat-icon">⏳</div>
          <div class="quick-stat-content">
            <div class="quick-stat-value">${inProgressWorkOrders}</div>
            <div class="quick-stat-label">In Progress</div>
          </div>
        </div>
        <div class="quick-stat-card">
          <div class="quick-stat-icon">🎫</div>
          <div class="quick-stat-content">
            <div class="quick-stat-value">${activeGuestPasses}</div>
            <div class="quick-stat-label">Active Guest Passes</div>
          </div>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods for other views
  renderHousingReports() {
    window.appState.addNotification({
      type: 'info',
      title: 'Housing Reports',
      message: 'Housing reports will be implemented in the next version.'
    });
  }
  
  renderMaintenanceReports() {
    window.appState.addNotification({
      type: 'info',
      title: 'Maintenance Reports',
      message: 'Maintenance reports will be implemented in the next version.'
    });
  }
  
  renderAccessReports() {
    window.appState.addNotification({
      type: 'info',
      title: 'Access Reports',
      message: 'Access reports will be implemented in the next version.'
    });
  }
  
  renderCommunicationsReports() {
    window.appState.addNotification({
      type: 'info',
      title: 'Communications Reports',
      message: 'Communications reports will be implemented in the next version.'
    });
  }
  
  renderReportBuilder() {
    window.appState.addNotification({
      type: 'info',
      title: 'Report Builder',
      message: 'Advanced report builder will be implemented in the next version.'
    });
  }
  
  // Export methods
  exportAllData() {
    const allData = {
      students: this.students,
      halls: this.halls,
      assignments: this.assignments,
      workOrders: this.workOrders,
      messages: this.messages,
      accessCards: this.accessCards,
      guestPasses: this.guestPasses,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dormitory_data_export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    window.appState.addNotification({
      type: 'success',
      title: 'Export Complete',
      message: 'All data has been exported successfully.'
    });
  }
  
  // Placeholder methods
  generateOccupancyReport() {
    window.appState.addNotification({
      type: 'info',
      title: 'Occupancy Report',
      message: 'Occupancy report generation will be implemented in the next version.'
    });
  }
  
  generateAssignmentReport() {
    window.appState.addNotification({
      type: 'info',
      title: 'Assignment Report',
      message: 'Assignment report generation will be implemented in the next version.'
    });
  }
}

// Create global instance
window.ReportingModule = new ReportingModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ReportingModule;
}