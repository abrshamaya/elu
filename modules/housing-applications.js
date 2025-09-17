/**
 * Housing Applications & Eligibility Module
 * Manages student housing applications, eligibility rules, and admin review
 */

class HousingApplicationsModule {
  constructor() {
    this.applications = [];
    this.students = [];
    this.halls = [];
    this.currentView = 'list';
    this.currentApplication = null;
    this.filters = {
      status: '',
      academicYear: '',
      semester: '',
      priority: ''
    };
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [applicationsRes, studentsRes, hallsRes] = await Promise.all([
        fetch('data/applications.json'),
        fetch('data/students.json'),
        fetch('data/halls.json')
      ]);
      
      this.applications = await applicationsRes.json();
      this.students = await studentsRes.json();
      this.halls = await hallsRes.json();
      
      // Update app state
      window.appState.setState('applications', this.applications);
      window.appState.setState('students', this.students);
      window.appState.setState('halls', this.halls);
      
    } catch (error) {
      console.error('Failed to load housing applications data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load housing applications data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('applications', (applications) => {
      this.applications = applications;
      if (this.currentView === 'list') {
        this.renderApplicationsList();
      }
    });
  }
  
  // Main render methods
  render() {
    this.currentView = 'list';
    this.renderApplicationsList();
  }
  
  renderNew() {
    this.currentView = 'new';
    this.renderNewApplicationForm();
  }
  
  renderDetail(applicationId) {
    this.currentView = 'detail';
    this.currentApplication = this.applications.find(app => app.id === applicationId);
    if (this.currentApplication) {
      this.renderApplicationDetail();
    } else {
      this.renderNotFound();
    }
  }
  
  renderApplicationsList() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const user = window.auth.getCurrentUser();
    const isAdmin = user && ['admin', 'director', 'ra'].includes(user.role);
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Housing Applications</h1>
            <p class="page-subtitle">Manage student housing applications and eligibility</p>
          </div>
          <div class="flex gap-4">
            ${isAdmin ? `
              <button class="btn btn-primary" onclick="window.HousingApplicationsModule.renderNew()">
                <span>📝</span> New Application
              </button>
            ` : `
              <button class="btn btn-primary" onclick="window.HousingApplicationsModule.renderNew()">
                <span>📝</span> Apply for Housing
              </button>
            `}
            <button class="btn btn-secondary" onclick="window.HousingApplicationsModule.exportApplications()">
              <span>📊</span> Export
            </button>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-header">
          <div class="flex justify-between items-center">
            <h3 class="card-title">Applications</h3>
            <div class="flex gap-2">
              <select class="form-select" id="status-filter" onchange="window.HousingApplicationsModule.setFilter('status', this.value)">
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="waitlist">Waitlist</option>
              </select>
              <select class="form-select" id="priority-filter" onchange="window.HousingApplicationsModule.setFilter('priority', this.value)">
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
              <input type="text" class="form-input" placeholder="Search applications..." id="search-input" onkeyup="window.HousingApplicationsModule.searchApplications(this.value)">
            </div>
          </div>
        </div>
        <div class="card-body">
          <div id="applications-table-container"></div>
        </div>
      </div>
    `;
    
    this.renderApplicationsTable();
  }
  
  renderApplicationsTable() {
    const container = document.getElementById('applications-table-container');
    if (!container) return;
    
    const filteredApplications = this.getFilteredApplications();
    
    const table = new DataTable({
      data: filteredApplications,
      columns: [
        {
          key: 'id',
          title: 'ID',
          type: 'text'
        },
        {
          key: 'studentId',
          title: 'Student',
          render: (data) => {
            const student = this.students.find(s => s.id === data.studentId);
            return student ? `${student.firstName} ${student.lastName}` : data.studentId;
          }
        },
        {
          key: 'academicYear',
          title: 'Academic Year',
          type: 'text'
        },
        {
          key: 'semester',
          title: 'Semester',
          type: 'text'
        },
        {
          key: 'status',
          title: 'Status',
          type: 'badge',
          badgeMap: {
            'pending': 'badge-warning',
            'approved': 'badge-success',
            'rejected': 'badge-error',
            'waitlist': 'badge-info'
          }
        },
        {
          key: 'priority',
          title: 'Priority',
          type: 'badge',
          badgeMap: {
            'high': 'badge-error',
            'normal': 'badge-info',
            'low': 'badge-gray'
          }
        },
        {
          key: 'submittedAt',
          title: 'Submitted',
          type: 'datetime'
        },
        {
          key: 'deposit.status',
          title: 'Deposit',
          type: 'badge',
          badgeMap: {
            'paid': 'badge-success',
            'pending': 'badge-warning',
            'refunded': 'badge-gray'
          }
        }
      ],
      actions: [
        {
          text: 'View',
          class: 'btn btn-sm btn-primary',
          onClick: (data) => this.renderDetail(data.id)
        },
        {
          text: 'Edit',
          class: 'btn btn-sm btn-secondary',
          onClick: (data) => this.editApplication(data.id)
        }
      ],
      onRowClick: (data) => this.renderDetail(data.id)
    });
    
    container.innerHTML = '';
    container.appendChild(table.element);
  }
  
  renderNewApplicationForm() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const user = window.auth.getCurrentUser();
    const isAdmin = user && ['admin', 'director', 'ra'].includes(user.role);
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">${isAdmin ? 'New Application' : 'Apply for Housing'}</h1>
            <p class="page-subtitle">${isAdmin ? 'Create a new housing application' : 'Submit your housing application'}</p>
          </div>
          <button class="btn btn-secondary" onclick="window.HousingApplicationsModule.render()">
            ← Back to Applications
          </button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <form id="application-form" class="form">
            <div class="form-row">
              <div class="form-group">
                <label for="studentId" class="form-label required">Student</label>
                <select id="studentId" name="studentId" class="form-select" required>
                  <option value="">Select a student</option>
                  ${this.students.map(student => `
                    <option value="${student.id}">${student.firstName} ${student.lastName} (${student.studentId})</option>
                  `).join('')}
                </select>
              </div>
              
              <div class="form-group">
                <label for="academicYear" class="form-label required">Academic Year</label>
                <select id="academicYear" name="academicYear" class="form-select" required>
                  <option value="">Select academic year</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2025-2026">2025-2026</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="semester" class="form-label required">Semester</label>
                <select id="semester" name="semester" class="form-select" required>
                  <option value="">Select semester</option>
                  <option value="Fall">Fall</option>
                  <option value="Spring">Spring</option>
                  <option value="Summer">Summer</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="applicationType" class="form-label required">Application Type</label>
                <select id="applicationType" name="applicationType" class="form-select" required>
                  <option value="">Select type</option>
                  <option value="new">New Student</option>
                  <option value="returning">Returning Student</option>
                  <option value="transfer">Transfer Student</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="priority" class="form-label">Priority</label>
                <select id="priority" name="priority" class="form-select">
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="low">Low</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="depositAmount" class="form-label">Deposit Amount</label>
                <input type="number" id="depositAmount" name="depositAmount" class="form-input" value="500" min="0" step="0.01">
              </div>
            </div>
            
            <h3 class="text-lg font-semibold mb-4">Room Preferences</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="hallPreferences" class="form-label">Hall Preferences</label>
                <select id="hallPreferences" name="hallPreferences" class="form-select" multiple>
                  ${this.halls.map(hall => `
                    <option value="${hall.id}">${hall.name}</option>
                  `).join('')}
                </select>
                <div class="form-help">Hold Ctrl/Cmd to select multiple halls</div>
              </div>
              
              <div class="form-group">
                <label for="roomTypePreferences" class="form-label">Room Type Preferences</label>
                <select id="roomTypePreferences" name="roomTypePreferences" class="form-select" multiple>
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="apartment">Apartment</option>
                </select>
                <div class="form-help">Hold Ctrl/Cmd to select multiple types</div>
              </div>
            </div>
            
            <div class="form-group">
              <label for="specialRequests" class="form-label">Special Requests</label>
              <textarea id="specialRequests" name="specialRequests" class="form-textarea" rows="3" placeholder="Any special requests or accommodations needed..."></textarea>
            </div>
            
            <h3 class="text-lg font-semibold mb-4">Accommodations</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-checkbox">
                  <input type="checkbox" id="adaRequired" name="adaRequired">
                  <span class="form-checkbox-label">ADA Accommodations Required</span>
                </label>
              </div>
              
              <div class="form-group">
                <label for="medicalAccommodations" class="form-label">Medical Accommodations</label>
                <textarea id="medicalAccommodations" name="medicalAccommodations" class="form-textarea" rows="2" placeholder="Describe any medical accommodations needed..."></textarea>
              </div>
            </div>
            
            <div class="form-group">
              <label for="dietaryRestrictions" class="form-label">Dietary Restrictions</label>
              <input type="text" id="dietaryRestrictions" name="dietaryRestrictions" class="form-input" placeholder="e.g., Vegetarian, Gluten-free, etc.">
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" onclick="window.HousingApplicationsModule.render()">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary">
                Submit Application
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    
    this.setupFormHandlers();
  }
  
  setupFormHandlers() {
    const form = document.getElementById('application-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const applicationData = {
        studentId: formData.get('studentId'),
        academicYear: formData.get('academicYear'),
        semester: formData.get('semester'),
        applicationType: formData.get('applicationType'),
        priority: formData.get('priority') || 'normal',
        preferences: {
          hallPreferences: Array.from(form.querySelector('#hallPreferences').selectedOptions).map(opt => opt.value),
          roomTypePreferences: Array.from(form.querySelector('#roomTypePreferences').selectedOptions).map(opt => opt.value),
          floorPreferences: ['any'],
          roommatePreferences: {
            hasRoommate: false,
            roommateId: null,
            roommateName: null
          },
          specialRequests: formData.get('specialRequests') || ''
        },
        accommodations: {
          adaRequired: formData.has('adaRequired'),
          medicalAccommodations: formData.get('medicalAccommodations') ? [formData.get('medicalAccommodations')] : [],
          dietaryRestrictions: formData.get('dietaryRestrictions') ? formData.get('dietaryRestrictions').split(',').map(s => s.trim()) : [],
          otherNeeds: []
        },
        deposit: {
          amount: parseFloat(formData.get('depositAmount')) || 500,
          status: 'pending',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        status: 'pending',
        submittedAt: new Date().toISOString()
      };
      
      try {
        await this.createApplication(applicationData);
        window.appState.addNotification({
          type: 'success',
          title: 'Application Submitted',
          message: 'Your housing application has been submitted successfully.'
        });
        this.render();
      } catch (error) {
        window.appState.addNotification({
          type: 'error',
          title: 'Submission Failed',
          message: error.message || 'Failed to submit application.'
        });
      }
    });
  }
  
  renderApplicationDetail() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const app = this.currentApplication;
    const student = this.students.find(s => s.id === app.studentId);
    const user = window.auth.getCurrentUser();
    const isAdmin = user && ['admin', 'director', 'ra'].includes(user.role);
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Application ${app.id}</h1>
            <p class="page-subtitle">${student ? `${student.firstName} ${student.lastName}` : 'Unknown Student'}</p>
          </div>
          <div class="flex gap-4">
            <button class="btn btn-secondary" onclick="window.HousingApplicationsModule.render()">
              ← Back to Applications
            </button>
            ${isAdmin ? `
              <button class="btn btn-primary" onclick="window.HousingApplicationsModule.editApplication('${app.id}')">
                Edit Application
              </button>
            ` : ''}
          </div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 gap-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Application Details</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="font-medium text-secondary">Application ID</label>
                <p class="text-primary">${app.id}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Status</label>
                <p><span class="badge ${this.getStatusBadgeClass(app.status)}">${app.status}</span></p>
              </div>
              <div>
                <label class="font-medium text-secondary">Academic Year</label>
                <p class="text-primary">${app.academicYear}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Semester</label>
                <p class="text-primary">${app.semester}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Application Type</label>
                <p class="text-primary">${app.applicationType}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Priority</label>
                <p><span class="badge ${this.getPriorityBadgeClass(app.priority)}">${app.priority}</span></p>
              </div>
              <div>
                <label class="font-medium text-secondary">Submitted</label>
                <p class="text-primary">${new Date(app.submittedAt).toLocaleString()}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Reviewed</label>
                <p class="text-primary">${app.reviewedAt ? new Date(app.reviewedAt).toLocaleString() : 'Not reviewed'}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Student Information</h3>
          </div>
          <div class="card-body">
            ${student ? `
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="font-medium text-secondary">Name</label>
                  <p class="text-primary">${student.firstName} ${student.lastName}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Student ID</label>
                  <p class="text-primary">${student.studentId}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Email</label>
                  <p class="text-primary">${student.email}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Class Year</label>
                  <p class="text-primary">${student.classYear}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Major</label>
                  <p class="text-primary">${student.major}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">GPA</label>
                  <p class="text-primary">${student.gpa}</p>
                </div>
              </div>
            ` : '<p class="text-secondary">Student information not found</p>'}
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Room Preferences</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="font-medium text-secondary">Hall Preferences</label>
                <p class="text-primary">${app.preferences.hallPreferences.map(id => {
                  const hall = this.halls.find(h => h.id === id);
                  return hall ? hall.name : id;
                }).join(', ') || 'None specified'}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Room Type Preferences</label>
                <p class="text-primary">${app.preferences.roomTypePreferences.join(', ') || 'None specified'}</p>
              </div>
              <div class="col-span-2">
                <label class="font-medium text-secondary">Special Requests</label>
                <p class="text-primary">${app.preferences.specialRequests || 'None'}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Accommodations</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="font-medium text-secondary">ADA Required</label>
                <p class="text-primary">${app.accommodations.adaRequired ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Medical Accommodations</label>
                <p class="text-primary">${app.accommodations.medicalAccommodations.join(', ') || 'None'}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Dietary Restrictions</label>
                <p class="text-primary">${app.accommodations.dietaryRestrictions.join(', ') || 'None'}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Deposit Information</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="font-medium text-secondary">Amount</label>
                <p class="text-primary">$${app.deposit.amount}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Status</label>
                <p><span class="badge ${this.getDepositStatusBadgeClass(app.deposit.status)}">${app.deposit.status}</span></p>
              </div>
              <div>
                <label class="font-medium text-secondary">Due Date</label>
                <p class="text-primary">${new Date(app.deposit.dueDate).toLocaleDateString()}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Paid Date</label>
                <p class="text-primary">${app.deposit.paidAt ? new Date(app.deposit.paidAt).toLocaleDateString() : 'Not paid'}</p>
              </div>
            </div>
          </div>
        </div>
        
        ${isAdmin ? `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Admin Actions</h3>
            </div>
            <div class="card-body">
              <div class="flex gap-4">
                <button class="btn btn-success" onclick="window.HousingApplicationsModule.approveApplication('${app.id}')">
                  Approve
                </button>
                <button class="btn btn-warning" onclick="window.HousingApplicationsModule.waitlistApplication('${app.id}')">
                  Waitlist
                </button>
                <button class="btn btn-error" onclick="window.HousingApplicationsModule.rejectApplication('${app.id}')">
                  Reject
                </button>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Application Not Found</h1>
        <p class="page-subtitle">The requested application could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Application Not Found</h3>
          <p class="text-secondary mb-6">The application you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.HousingApplicationsModule.render()">
            Back to Applications
          </button>
        </div>
      </div>
    `;
  }
  
  // Data management methods
  async createApplication(applicationData) {
    const newApplication = {
      id: `app-${Date.now()}`,
      ...applicationData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Add to local data
    this.applications.push(newApplication);
    
    // Update app state
    window.appState.setState('applications', this.applications);
    
    // Log audit event
    window.appState.logAuditEvent('applications.create', {
      applicationId: newApplication.id,
      studentId: newApplication.studentId
    });
    
    return newApplication;
  }
  
  async updateApplication(applicationId, updates) {
    const index = this.applications.findIndex(app => app.id === applicationId);
    if (index === -1) {
      throw new Error('Application not found');
    }
    
    this.applications[index] = {
      ...this.applications[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    // Update app state
    window.appState.setState('applications', this.applications);
    
    // Log audit event
    window.appState.logAuditEvent('applications.update', {
      applicationId,
      updates
    });
    
    return this.applications[index];
  }
  
  async approveApplication(applicationId) {
    await this.updateApplication(applicationId, {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
      reviewedBy: window.auth.getCurrentUser()?.id
    });
    
    window.appState.addNotification({
      type: 'success',
      title: 'Application Approved',
      message: 'The application has been approved.'
    });
    
    this.renderDetail(applicationId);
  }
  
  async waitlistApplication(applicationId) {
    await this.updateApplication(applicationId, {
      status: 'waitlist',
      reviewedAt: new Date().toISOString(),
      reviewedBy: window.auth.getCurrentUser()?.id
    });
    
    window.appState.addNotification({
      type: 'warning',
      title: 'Application Waitlisted',
      message: 'The application has been placed on the waitlist.'
    });
    
    this.renderDetail(applicationId);
  }
  
  async rejectApplication(applicationId) {
    await this.updateApplication(applicationId, {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
      reviewedBy: window.auth.getCurrentUser()?.id
    });
    
    window.appState.addNotification({
      type: 'error',
      title: 'Application Rejected',
      message: 'The application has been rejected.'
    });
    
    this.renderDetail(applicationId);
  }
  
  editApplication(applicationId) {
    // TODO: Implement edit functionality
    window.appState.addNotification({
      type: 'info',
      title: 'Edit Feature',
      message: 'Edit functionality will be implemented in the next version.'
    });
  }
  
  // Filter and search methods
  getFilteredApplications() {
    let filtered = [...this.applications];
    
    // Apply filters
    if (this.filters.status) {
      filtered = filtered.filter(app => app.status === this.filters.status);
    }
    
    if (this.filters.priority) {
      filtered = filtered.filter(app => app.priority === this.filters.priority);
    }
    
    if (this.filters.academicYear) {
      filtered = filtered.filter(app => app.academicYear === this.filters.academicYear);
    }
    
    if (this.filters.semester) {
      filtered = filtered.filter(app => app.semester === this.filters.semester);
    }
    
    return filtered;
  }
  
  setFilter(key, value) {
    this.filters[key] = value;
    this.renderApplicationsTable();
  }
  
  searchApplications(query) {
    if (!query) {
      this.renderApplicationsTable();
      return;
    }
    
    const filtered = this.getFilteredApplications().filter(app => {
      const student = this.students.find(s => s.id === app.studentId);
      const studentName = student ? `${student.firstName} ${student.lastName}` : '';
      
      return (
        app.id.toLowerCase().includes(query.toLowerCase()) ||
        studentName.toLowerCase().includes(query.toLowerCase()) ||
        app.academicYear.toLowerCase().includes(query.toLowerCase()) ||
        app.semester.toLowerCase().includes(query.toLowerCase())
      );
    });
    
    const container = document.getElementById('applications-table-container');
    if (!container) return;
    
    // Update table with filtered data
    const table = container.querySelector('.data-table-container');
    if (table && table._dataTable) {
      table._dataTable.setData(filtered);
    }
  }
  
  exportApplications() {
    const filteredApplications = this.getFilteredApplications();
    const csvData = this.convertToCSV(filteredApplications);
    this.downloadCSV(csvData, 'housing-applications.csv');
  }
  
  convertToCSV(data) {
    if (data.length === 0) return '';
    
    const headers = ['ID', 'Student', 'Academic Year', 'Semester', 'Status', 'Priority', 'Submitted', 'Deposit Status'];
    const csvRows = [headers.join(',')];
    
    data.forEach(app => {
      const student = this.students.find(s => s.id === app.studentId);
      const studentName = student ? `${student.firstName} ${student.lastName}` : app.studentId;
      
      const values = [
        app.id,
        studentName,
        app.academicYear,
        app.semester,
        app.status,
        app.priority,
        new Date(app.submittedAt).toLocaleDateString(),
        app.deposit.status
      ];
      
      csvRows.push(values.map(v => `"${v}"`).join(','));
    });
    
    return csvRows.join('\n');
  }
  
  downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    
    URL.revokeObjectURL(url);
  }
  
  // Utility methods
  getStatusBadgeClass(status) {
    const classes = {
      'pending': 'badge-warning',
      'approved': 'badge-success',
      'rejected': 'badge-error',
      'waitlist': 'badge-info'
    };
    return classes[status] || 'badge-gray';
  }
  
  getPriorityBadgeClass(priority) {
    const classes = {
      'high': 'badge-error',
      'normal': 'badge-info',
      'low': 'badge-gray'
    };
    return classes[priority] || 'badge-gray';
  }
  
  getDepositStatusBadgeClass(status) {
    const classes = {
      'paid': 'badge-success',
      'pending': 'badge-warning',
      'refunded': 'badge-gray'
    };
    return classes[status] || 'badge-gray';
  }
}

// Create global instance
window.HousingApplicationsModule = new HousingApplicationsModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HousingApplicationsModule;
}
