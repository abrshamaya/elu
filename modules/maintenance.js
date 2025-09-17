/**
 * Maintenance Requests Module
 * Manages work orders, maintenance requests, and SLA tracking
 */

class MaintenanceModule {
  constructor() {
    this.workOrders = [];
    this.students = [];
    this.rooms = [];
    this.halls = [];
    this.currentView = 'maintenance';
    this.currentWorkOrder = null;
    this.filters = {
      status: '',
      priority: '',
      hall: '',
      assignedTo: ''
    };
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [workOrdersRes, studentsRes, roomsRes, hallsRes] = await Promise.all([
        fetch('data/workorders.json'),
        fetch('data/students.json'),
        fetch('data/rooms.json'),
        fetch('data/halls.json')
      ]);
      
      this.workOrders = await workOrdersRes.json();
      this.students = await studentsRes.json();
      this.rooms = await roomsRes.json();
      this.halls = await hallsRes.json();
      
      // Update app state
      window.appState.setState('workOrders', this.workOrders);
      window.appState.setState('students', this.students);
      window.appState.setState('rooms', this.rooms);
      window.appState.setState('halls', this.halls);
      
    } catch (error) {
      console.error('Failed to load maintenance data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load maintenance data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('workOrders', (workOrders) => {
      this.workOrders = workOrders;
      if (this.currentView === 'maintenance') {
        this.renderMaintenance();
      }
    });
  }
  
  // Main render methods
  renderMaintenance() {
    this.currentView = 'maintenance';
    this.renderMaintenanceDashboard();
  }
  
  renderNewWorkOrder() {
    this.currentView = 'new-workorder';
    this.renderNewWorkOrderForm();
  }
  
  renderWorkOrderDetail(workOrderId) {
    this.currentView = 'workorder-detail';
    this.currentWorkOrder = this.workOrders.find(w => w.id === workOrderId);
    if (this.currentWorkOrder) {
      this.renderWorkOrderDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderMaintenanceDashboard() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalWorkOrders = this.workOrders.length;
    const openWorkOrders = this.workOrders.filter(w => w.status === 'open').length;
    const inProgressWorkOrders = this.workOrders.filter(w => w.status === 'in-progress').length;
    const completedWorkOrders = this.workOrders.filter(w => w.status === 'completed').length;
    const overdueWorkOrders = this.workOrders.filter(w => this.isOverdue(w)).length;
    
    // Group work orders by status
    const workOrdersByStatus = {
      'open': this.workOrders.filter(w => w.status === 'open'),
      'in-progress': this.workOrders.filter(w => w.status === 'in-progress'),
      'completed': this.workOrders.filter(w => w.status === 'completed'),
      'cancelled': this.workOrders.filter(w => w.status === 'cancelled')
    };
    
    // Priority breakdown
    const priorityBreakdown = {
      'urgent': this.workOrders.filter(w => w.priority === 'urgent').length,
      'high': this.workOrders.filter(w => w.priority === 'high').length,
      'medium': this.workOrders.filter(w => w.priority === 'medium').length,
      'low': this.workOrders.filter(w => w.priority === 'low').length
    };
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Maintenance Requests</h1>
        <p class="page-subtitle">Manage work orders, maintenance requests, and SLA tracking</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.MaintenanceModule.renderNewWorkOrder()">
            <span class="btn-icon">➕</span>
            New Work Order
          </button>
          <button class="btn btn-secondary" onclick="window.MaintenanceModule.renderMaintenanceReports()">
            <span class="btn-icon">📊</span>
            Reports
          </button>
        </div>
      </div>
      
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">🔧</div>
          <div class="stat-content">
            <div class="stat-value">${totalWorkOrders}</div>
            <div class="stat-label">Total Work Orders</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📋</div>
          <div class="stat-content">
            <div class="stat-value">${openWorkOrders}</div>
            <div class="stat-label">Open</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚡</div>
          <div class="stat-content">
            <div class="stat-value">${inProgressWorkOrders}</div>
            <div class="stat-label">In Progress</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">${completedWorkOrders}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚠️</div>
          <div class="stat-content">
            <div class="stat-value">${overdueWorkOrders}</div>
            <div class="stat-label">Overdue</div>
          </div>
        </div>
      </div>
      
      <!-- Priority Overview -->
      <div class="card mb-6">
        <div class="card-header">
          <h3 class="card-title">Priority Overview</h3>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="priority-card urgent">
              <div class="priority-icon">🚨</div>
              <div class="priority-content">
                <div class="priority-count">${priorityBreakdown.urgent}</div>
                <div class="priority-label">Urgent</div>
              </div>
            </div>
            <div class="priority-card high">
              <div class="priority-icon">🔴</div>
              <div class="priority-content">
                <div class="priority-count">${priorityBreakdown.high}</div>
                <div class="priority-label">High</div>
              </div>
            </div>
            <div class="priority-card medium">
              <div class="priority-icon">🟡</div>
              <div class="priority-content">
                <div class="priority-count">${priorityBreakdown.medium}</div>
                <div class="priority-label">Medium</div>
              </div>
            </div>
            <div class="priority-card low">
              <div class="priority-icon">🟢</div>
              <div class="priority-content">
                <div class="priority-count">${priorityBreakdown.low}</div>
                <div class="priority-label">Low</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Work Orders by Status -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${Object.entries(workOrdersByStatus).map(([status, workOrders]) => `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${this.getStatusDisplayName(status)} (${workOrders.length})</h3>
            </div>
            <div class="card-body">
              ${workOrders.length === 0 ? `
                <div class="empty-state">
                  <div class="empty-icon">🔧</div>
                  <p class="empty-text">No ${status} work orders</p>
                </div>
              ` : `
                <div class="workorder-list">
                  ${workOrders.slice(0, 5).map(workOrder => this.renderWorkOrderCard(workOrder)).join('')}
                  ${workOrders.length > 5 ? `
                    <div class="text-center mt-4">
                      <button class="btn btn-sm btn-secondary" onclick="window.MaintenanceModule.viewAllWorkOrders('${status}')">
                        View All ${workOrders.length} Work Orders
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
  
  renderWorkOrderCard(workOrder) {
    const student = this.students.find(s => s.id === workOrder.reportedBy);
    const room = this.rooms.find(r => r.id === workOrder.roomId);
    const hall = this.halls.find(h => h.id === room?.hallId);
    const isOverdue = this.isOverdue(workOrder);
    
    return `
      <div class="workorder-card ${isOverdue ? 'overdue' : ''}">
        <div class="workorder-header">
          <div class="workorder-info">
            <h4 class="workorder-title">${workOrder.title}</h4>
            <p class="workorder-location">${hall?.name} - Room ${room?.roomNumber}</p>
          </div>
          <div class="workorder-status">
            <span class="badge ${this.getWorkOrderStatusBadgeClass(workOrder.status)}">${workOrder.status}</span>
            <span class="badge ${this.getPriorityBadgeClass(workOrder.priority)}">${workOrder.priority}</span>
          </div>
        </div>
        <div class="workorder-details">
          <div class="workorder-detail">
            <span class="detail-label">Reported by:</span>
            <span class="detail-value">${student?.firstName} ${student?.lastName}</span>
          </div>
          <div class="workorder-detail">
            <span class="detail-label">Created:</span>
            <span class="detail-value">${this.formatDate(workOrder.createdAt)}</span>
          </div>
          <div class="workorder-detail">
            <span class="detail-label">Due:</span>
            <span class="detail-value ${isOverdue ? 'overdue-text' : ''}">${this.formatDate(workOrder.dueDate)}</span>
          </div>
        </div>
        <div class="workorder-actions">
          <button class="btn btn-sm btn-primary" onclick="window.MaintenanceModule.renderWorkOrderDetail('${workOrder.id}')">
            View Details
          </button>
          ${workOrder.status === 'open' ? `
            <button class="btn btn-sm btn-secondary" onclick="window.MaintenanceModule.assignWorkOrder('${workOrder.id}')">
              Assign
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }
  
  // Utility methods
  getStatusDisplayName(status) {
    const names = {
      'open': 'Open Work Orders',
      'in-progress': 'In Progress',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    return names[status] || status;
  }
  
  getWorkOrderStatusBadgeClass(status) {
    const classes = {
      'open': 'badge-warning',
      'in-progress': 'badge-info',
      'completed': 'badge-success',
      'cancelled': 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
  
  getPriorityBadgeClass(priority) {
    const classes = {
      'urgent': 'badge-error',
      'high': 'badge-warning',
      'medium': 'badge-info',
      'low': 'badge-success'
    };
    return classes[priority] || 'badge-gray';
  }
  
  isOverdue(workOrder) {
    if (!workOrder.dueDate || workOrder.status === 'completed' || workOrder.status === 'cancelled') {
      return false;
    }
    
    const dueDate = new Date(workOrder.dueDate);
    const now = new Date();
    return now > dueDate;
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
        <h1 class="page-title">Work Order Not Found</h1>
        <p class="page-subtitle">The requested work order could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Work Order Not Found</h3>
          <p class="text-secondary mb-6">The work order you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.MaintenanceModule.renderMaintenance()">
            Back to Maintenance
          </button>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods
  renderNewWorkOrderForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New Work Order Form',
      message: 'Work order creation form will be implemented in the next version.'
    });
  }
  
  renderWorkOrderDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Work Order Details',
      message: 'Work order detail view will be implemented in the next version.'
    });
  }
  
  assignWorkOrder(workOrderId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Assign Work Order',
      message: 'Work order assignment functionality will be implemented in the next version.'
    });
  }
  
  renderMaintenanceReports() {
    window.appState.addNotification({
      type: 'info',
      title: 'Maintenance Reports',
      message: 'Maintenance reporting functionality will be implemented in the next version.'
    });
  }
  
  viewAllWorkOrders(status) {
    window.appState.addNotification({
      type: 'info',
      title: 'View All Work Orders',
      message: 'Filtered work order view will be implemented in the next version.'
    });
  }
}

// Create global instance
window.MaintenanceModule = new MaintenanceModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MaintenanceModule;
}