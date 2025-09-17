/**
 * Assignments & Room Selection Module
 * Manages room assignments, student selection processes, and admin console
 */

class AssignmentsModule {
  constructor() {
    this.assignments = [];
    this.students = [];
    this.rooms = [];
    this.halls = [];
    this.applications = [];
    this.currentView = 'assignments';
    this.currentAssignment = null;
    this.selectionPeriod = null;
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [assignmentsRes, studentsRes, roomsRes, hallsRes, applicationsRes] = await Promise.all([
        fetch('data/assignments.json'),
        fetch('data/students.json'),
        fetch('data/rooms.json'),
        fetch('data/halls.json'),
        fetch('data/applications.json')
      ]);
      
      this.assignments = await assignmentsRes.json();
      this.students = await studentsRes.json();
      this.rooms = await roomsRes.json();
      this.halls = await hallsRes.json();
      this.applications = await applicationsRes.json();
      
      // Update app state
      window.appState.setState('assignments', this.assignments);
      window.appState.setState('students', this.students);
      window.appState.setState('rooms', this.rooms);
      window.appState.setState('halls', this.halls);
      window.appState.setState('applications', this.applications);
      
    } catch (error) {
      console.error('Failed to load assignments data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load assignments data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('assignments', (assignments) => {
      this.assignments = assignments;
      if (this.currentView === 'assignments') {
        this.renderAssignments();
      }
    });
  }
  
  // Main render methods
  renderAssignments() {
    this.currentView = 'assignments';
    this.renderAssignmentsList();
  }
  
  renderNewAssignment() {
    this.currentView = 'new-assignment';
    this.renderNewAssignmentForm();
  }
  
  renderAssignmentDetail(assignmentId) {
    this.currentView = 'assignment-detail';
    this.currentAssignment = this.assignments.find(a => a.id === assignmentId);
    if (this.currentAssignment) {
      this.renderAssignmentDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderRoomSelection() {
    this.currentView = 'room-selection';
    this.renderRoomSelectionView();
  }
  
  renderAssignmentsList() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalAssignments = this.assignments.length;
    const activeAssignments = this.assignments.filter(a => a.status === 'active').length;
    const pendingAssignments = this.assignments.filter(a => a.status === 'pending').length;
    const completedAssignments = this.assignments.filter(a => a.status === 'completed').length;
    
    // Group assignments by status
    const assignmentsByStatus = {
      'active': this.assignments.filter(a => a.status === 'active'),
      'pending': this.assignments.filter(a => a.status === 'pending'),
      'completed': this.assignments.filter(a => a.status === 'completed'),
      'cancelled': this.assignments.filter(a => a.status === 'cancelled')
    };
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Room Assignments</h1>
        <p class="page-subtitle">Manage student room assignments and selection processes</p>
        <div class="flex gap-2 mt-4">
          <button class="btn btn-primary" onclick="window.AssignmentsModule.renderNewAssignment()">
            <span class="btn-icon">➕</span>
            New Assignment
          </button>
          <button class="btn btn-secondary" onclick="window.AssignmentsModule.renderRoomSelection()">
            <span class="btn-icon">🏠</span>
            Room Selection
          </button>
        </div>
      </div>
      
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">📋</div>
          <div class="stat-content">
            <div class="stat-value">${totalAssignments}</div>
            <div class="stat-label">Total Assignments</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">${activeAssignments}</div>
            <div class="stat-label">Active</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⏳</div>
          <div class="stat-content">
            <div class="stat-value">${pendingAssignments}</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-content">
            <div class="stat-value">${completedAssignments}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
      </div>
      
      <!-- Assignments by Status -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${Object.entries(assignmentsByStatus).map(([status, assignments]) => `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${this.getStatusDisplayName(status)} (${assignments.length})</h3>
            </div>
            <div class="card-body">
              ${assignments.length === 0 ? `
                <div class="empty-state">
                  <div class="empty-icon">📝</div>
                  <p class="empty-text">No ${status} assignments</p>
                </div>
              ` : `
                <div class="assignment-list">
                  ${assignments.slice(0, 5).map(assignment => this.renderAssignmentCard(assignment)).join('')}
                  ${assignments.length > 5 ? `
                    <div class="text-center mt-4">
                      <button class="btn btn-sm btn-secondary" onclick="window.AssignmentsModule.viewAllAssignments('${status}')">
                        View All ${assignments.length} Assignments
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
  
  renderAssignmentCard(assignment) {
    const student = this.students.find(s => s.id === assignment.studentId);
    const room = this.rooms.find(r => r.id === assignment.roomId);
    const hall = this.halls.find(h => h.id === room?.hallId);
    
    return `
      <div class="assignment-card">
        <div class="assignment-header">
          <div class="assignment-info">
            <h4 class="assignment-student">${student?.firstName} ${student?.lastName}</h4>
            <p class="assignment-room">${hall?.name} - Room ${room?.roomNumber}</p>
          </div>
          <span class="badge ${this.getAssignmentStatusBadgeClass(assignment.status)}">${assignment.status}</span>
        </div>
        <div class="assignment-details">
          <div class="assignment-detail">
            <span class="detail-label">Academic Year:</span>
            <span class="detail-value">${assignment.academicYear}</span>
          </div>
          <div class="assignment-detail">
            <span class="detail-label">Semester:</span>
            <span class="detail-value">${assignment.semester}</span>
          </div>
          <div class="assignment-detail">
            <span class="detail-label">Assigned:</span>
            <span class="detail-value">${this.formatDate(assignment.assignedDate)}</span>
          </div>
        </div>
        <div class="assignment-actions">
          <button class="btn btn-sm btn-primary" onclick="window.AssignmentsModule.renderAssignmentDetail('${assignment.id}')">
            View Details
          </button>
        </div>
      </div>
    `;
  }
  
  // Utility methods
  getStatusDisplayName(status) {
    const names = {
      'active': 'Active Assignments',
      'pending': 'Pending Assignments',
      'completed': 'Completed Assignments',
      'cancelled': 'Cancelled Assignments'
    };
    return names[status] || status;
  }
  
  getAssignmentStatusBadgeClass(status) {
    const classes = {
      'active': 'badge-success',
      'pending': 'badge-warning',
      'completed': 'badge-info',
      'cancelled': 'badge-error'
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
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Assignment Not Found</h1>
        <p class="page-subtitle">The requested assignment could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Assignment Not Found</h3>
          <p class="text-secondary mb-6">The assignment you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.AssignmentsModule.renderAssignments()">
            Back to Assignments
          </button>
        </div>
      </div>
    `;
  }
  
  // Placeholder methods
  renderNewAssignmentForm() {
    window.appState.addNotification({
      type: 'info',
      title: 'New Assignment Form',
      message: 'Assignment creation form will be implemented in the next version.'
    });
  }
  
  renderRoomSelectionView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Room Selection',
      message: 'Room selection interface will be implemented in the next version.'
    });
  }
  
  renderAssignmentDetailView() {
    window.appState.addNotification({
      type: 'info',
      title: 'Assignment Details',
      message: 'Assignment detail view will be implemented in the next version.'
    });
  }
  
  viewAllAssignments(status) {
    window.appState.addNotification({
      type: 'info',
      title: 'View All Assignments',
      message: 'Filtered assignment view will be implemented in the next version.'
    });
  }
}

// Create global instance
window.AssignmentsModule = new AssignmentsModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AssignmentsModule;
}