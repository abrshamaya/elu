/**
 * Mock API Service
 * Simulates backend API calls with localStorage persistence
 */

class MockAPI {
  constructor() {
    this.baseURL = '/api';
    this.delay = 300; // Simulate network delay
    this.offlineQueue = [];
    this.isOnline = navigator.onLine;
    
    this.init();
  }
  
  init() {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processOfflineQueue();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
    
    // Subscribe to app state changes
    window.appState.subscribe('isOnline', (isOnline) => {
      this.isOnline = isOnline;
    });
  }
  
  // Generic request method
  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      body = null,
      headers = {},
      delay = this.delay
    } = options;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Check if offline
    if (!this.isOnline) {
      return this.handleOfflineRequest(endpoint, options);
    }
    
    try {
      // Parse endpoint
      const [resource, id, action] = endpoint.split('/').filter(Boolean);
      
      switch (method) {
        case 'GET':
          return this.handleGet(resource, id, action);
        case 'POST':
          return this.handlePost(resource, body);
        case 'PUT':
          return this.handlePut(resource, id, body);
        case 'DELETE':
          return this.handleDelete(resource, id);
        default:
          throw new Error(`Unsupported method: ${method}`);
      }
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }
  
  // HTTP method handlers
  async handleGet(resource, id, action) {
    const data = this.getData(resource);
    
    if (action) {
      // Handle special actions like 'search', 'filter', etc.
      return this.handleAction(resource, action, { id });
    }
    
    if (id) {
      const item = data.find(item => item.id === id);
      if (!item) {
        throw new Error(`${resource} with id ${id} not found`);
      }
      return { data: item };
    }
    
    return { data };
  }
  
  async handlePost(resource, body) {
    const data = this.getData(resource);
    const newItem = {
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...body
    };
    
    data.push(newItem);
    this.saveData(resource, data);
    
    // Log audit event
    window.appState.logAuditEvent(`${resource}.create`, {
      id: newItem.id,
      data: newItem
    });
    
    return { data: newItem };
  }
  
  async handlePut(resource, id, body) {
    const data = this.getData(resource);
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error(`${resource} with id ${id} not found`);
    }
    
    const updatedItem = {
      ...data[index],
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    data[index] = updatedItem;
    this.saveData(resource, data);
    
    // Log audit event
    window.appState.logAuditEvent(`${resource}.update`, {
      id,
      data: updatedItem
    });
    
    return { data: updatedItem };
  }
  
  async handleDelete(resource, id) {
    const data = this.getData(resource);
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error(`${resource} with id ${id} not found`);
    }
    
    const deletedItem = data[index];
    data.splice(index, 1);
    this.saveData(resource, data);
    
    // Log audit event
    window.appState.logAuditEvent(`${resource}.delete`, {
      id,
      data: deletedItem
    });
    
    return { data: deletedItem };
  }
  
  // Action handlers
  async handleAction(resource, action, params) {
    const data = this.getData(resource);
    
    switch (action) {
      case 'search':
        return this.searchData(data, params.query);
      case 'filter':
        return this.filterData(data, params.filters);
      case 'paginate':
        return this.paginateData(data, params.page, params.size);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }
  
  // Data management
  getData(resource) {
    const key = `api_${resource}`;
    const stored = localStorage.getItem(key);
    
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error(`Failed to parse ${resource} data:`, error);
        return [];
      }
    }
    
    // Try to load from app state
    const stateData = window.appState.getState(resource);
    if (stateData && Array.isArray(stateData)) {
      return stateData;
    }
    
    return [];
  }
  
  saveData(resource, data) {
    const key = `api_${resource}`;
    localStorage.setItem(key, JSON.stringify(data));
    
    // Update app state
    window.appState.setState(resource, data);
  }
  
  // Utility methods
  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  searchData(data, query) {
    if (!query) return { data };
    
    const searchTerm = query.toLowerCase();
    const filtered = data.filter(item => {
      return Object.values(item).some(value => {
        if (typeof value === 'string') {
          return value.toLowerCase().includes(searchTerm);
        }
        if (typeof value === 'number') {
          return value.toString().includes(searchTerm);
        }
        return false;
      });
    });
    
    return { data: filtered };
  }
  
  filterData(data, filters) {
    if (!filters || Object.keys(filters).length === 0) {
      return { data };
    }
    
    const filtered = data.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (value === null || value === undefined || value === '') {
          return true;
        }
        
        const itemValue = item[key];
        
        if (Array.isArray(value)) {
          return value.includes(itemValue);
        }
        
        if (typeof value === 'string') {
          return itemValue && itemValue.toString().toLowerCase().includes(value.toLowerCase());
        }
        
        return itemValue === value;
      });
    });
    
    return { data: filtered };
  }
  
  paginateData(data, page = 1, size = 20) {
    const start = (page - 1) * size;
    const end = start + size;
    const paginated = data.slice(start, end);
    
    return {
      data: paginated,
      pagination: {
        page,
        size,
        total: data.length,
        pages: Math.ceil(data.length / size)
      }
    };
  }
  
  // Offline handling
  handleOfflineRequest(endpoint, options) {
    const request = { endpoint, options, timestamp: Date.now() };
    this.offlineQueue.push(request);
    
    // Store in localStorage for persistence
    localStorage.setItem('offline_queue', JSON.stringify(this.offlineQueue));
    
    throw new Error('Request queued for when connection is restored');
  }
  
  async processOfflineQueue() {
    if (this.offlineQueue.length === 0) return;
    
    const queue = [...this.offlineQueue];
    this.offlineQueue = [];
    
    for (const request of queue) {
      try {
        await this.request(request.endpoint, request.options);
      } catch (error) {
        console.error('Failed to process offline request:', error);
        // Re-queue failed requests
        this.offlineQueue.push(request);
      }
    }
    
    // Update localStorage
    localStorage.setItem('offline_queue', JSON.stringify(this.offlineQueue));
  }
  
  // Specific API endpoints
  async getStudents(filters = {}) {
    return this.request('students', { method: 'GET' });
  }
  
  async getStudent(id) {
    return this.request(`students/${id}`, { method: 'GET' });
  }
  
  async createStudent(studentData) {
    return this.request('students', { method: 'POST', body: studentData });
  }
  
  async updateStudent(id, updates) {
    return this.request(`students/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteStudent(id) {
    return this.request(`students/${id}`, { method: 'DELETE' });
  }
  
  // Applications
  async getApplications(filters = {}) {
    return this.request('applications', { method: 'GET' });
  }
  
  async getApplication(id) {
    return this.request(`applications/${id}`, { method: 'GET' });
  }
  
  async createApplication(applicationData) {
    return this.request('applications', { method: 'POST', body: applicationData });
  }
  
  async updateApplication(id, updates) {
    return this.request(`applications/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteApplication(id) {
    return this.request(`applications/${id}`, { method: 'DELETE' });
  }
  
  // Halls
  async getHalls() {
    return this.request('halls', { method: 'GET' });
  }
  
  async getHall(id) {
    return this.request(`halls/${id}`, { method: 'GET' });
  }
  
  async createHall(hallData) {
    return this.request('halls', { method: 'POST', body: hallData });
  }
  
  async updateHall(id, updates) {
    return this.request(`halls/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteHall(id) {
    return this.request(`halls/${id}`, { method: 'DELETE' });
  }
  
  // Rooms
  async getRooms(hallId = null) {
    const endpoint = hallId ? `rooms?hallId=${hallId}` : 'rooms';
    return this.request(endpoint, { method: 'GET' });
  }
  
  async getRoom(id) {
    return this.request(`rooms/${id}`, { method: 'GET' });
  }
  
  async createRoom(roomData) {
    return this.request('rooms', { method: 'POST', body: roomData });
  }
  
  async updateRoom(id, updates) {
    return this.request(`rooms/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteRoom(id) {
    return this.request(`rooms/${id}`, { method: 'DELETE' });
  }
  
  // Beds
  async getBeds(roomId = null) {
    const endpoint = roomId ? `beds?roomId=${roomId}` : 'beds';
    return this.request(endpoint, { method: 'GET' });
  }
  
  async getBed(id) {
    return this.request(`beds/${id}`, { method: 'GET' });
  }
  
  async createBed(bedData) {
    return this.request('beds', { method: 'POST', body: bedData });
  }
  
  async updateBed(id, updates) {
    return this.request(`beds/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteBed(id) {
    return this.request(`beds/${id}`, { method: 'DELETE' });
  }
  
  // Assignments
  async getAssignments(filters = {}) {
    return this.request('assignments', { method: 'GET' });
  }
  
  async getAssignment(id) {
    return this.request(`assignments/${id}`, { method: 'GET' });
  }
  
  async createAssignment(assignmentData) {
    return this.request('assignments', { method: 'POST', body: assignmentData });
  }
  
  async updateAssignment(id, updates) {
    return this.request(`assignments/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteAssignment(id) {
    return this.request(`assignments/${id}`, { method: 'DELETE' });
  }
  
  // Work Orders
  async getWorkOrders(filters = {}) {
    return this.request('workorders', { method: 'GET' });
  }
  
  async getWorkOrder(id) {
    return this.request(`workorders/${id}`, { method: 'GET' });
  }
  
  async createWorkOrder(workOrderData) {
    return this.request('workorders', { method: 'POST', body: workOrderData });
  }
  
  async updateWorkOrder(id, updates) {
    return this.request(`workorders/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteWorkOrder(id) {
    return this.request(`workorders/${id}`, { method: 'DELETE' });
  }
  
  // Incidents
  async getIncidents(filters = {}) {
    return this.request('incidents', { method: 'GET' });
  }
  
  async getIncident(id) {
    return this.request(`incidents/${id}`, { method: 'GET' });
  }
  
  async createIncident(incidentData) {
    return this.request('incidents', { method: 'POST', body: incidentData });
  }
  
  async updateIncident(id, updates) {
    return this.request(`incidents/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteIncident(id) {
    return this.request(`incidents/${id}`, { method: 'DELETE' });
  }
  
  // Messages
  async getMessages(filters = {}) {
    return this.request('messages', { method: 'GET' });
  }
  
  async getMessage(id) {
    return this.request(`messages/${id}`, { method: 'GET' });
  }
  
  async createMessage(messageData) {
    return this.request('messages', { method: 'POST', body: messageData });
  }
  
  async updateMessage(id, updates) {
    return this.request(`messages/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteMessage(id) {
    return this.request(`messages/${id}`, { method: 'DELETE' });
  }
  
  // Templates
  async getTemplates() {
    return this.request('templates', { method: 'GET' });
  }
  
  async getTemplate(id) {
    return this.request(`templates/${id}`, { method: 'GET' });
  }
  
  async createTemplate(templateData) {
    return this.request('templates', { method: 'POST', body: templateData });
  }
  
  async updateTemplate(id, updates) {
    return this.request(`templates/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteTemplate(id) {
    return this.request(`templates/${id}`, { method: 'DELETE' });
  }
  
  // Access Cards
  async getAccessCards() {
    return this.request('accesscards', { method: 'GET' });
  }
  
  async getAccessCard(id) {
    return this.request(`accesscards/${id}`, { method: 'GET' });
  }
  
  async createAccessCard(cardData) {
    return this.request('accesscards', { method: 'POST', body: cardData });
  }
  
  async updateAccessCard(id, updates) {
    return this.request(`accesscards/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteAccessCard(id) {
    return this.request(`accesscards/${id}`, { method: 'DELETE' });
  }
  
  // Guest Passes
  async getGuestPasses() {
    return this.request('guestpasses', { method: 'GET' });
  }
  
  async getGuestPass(id) {
    return this.request(`guestpasses/${id}`, { method: 'GET' });
  }
  
  async createGuestPass(passData) {
    return this.request('guestpasses', { method: 'POST', body: passData });
  }
  
  async updateGuestPass(id, updates) {
    return this.request(`guestpasses/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteGuestPass(id) {
    return this.request(`guestpasses/${id}`, { method: 'DELETE' });
  }
  
  // Move-ins
  async getMoveIns(filters = {}) {
    return this.request('moveins', { method: 'GET' });
  }
  
  async getMoveIn(id) {
    return this.request(`moveins/${id}`, { method: 'GET' });
  }
  
  async createMoveIn(moveInData) {
    return this.request('moveins', { method: 'POST', body: moveInData });
  }
  
  async updateMoveIn(id, updates) {
    return this.request(`moveins/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteMoveIn(id) {
    return this.request(`moveins/${id}`, { method: 'DELETE' });
  }
  
  // Condition Reports
  async getConditions(filters = {}) {
    return this.request('conditions', { method: 'GET' });
  }
  
  async getCondition(id) {
    return this.request(`conditions/${id}`, { method: 'GET' });
  }
  
  async createCondition(conditionData) {
    return this.request('conditions', { method: 'POST', body: conditionData });
  }
  
  async updateCondition(id, updates) {
    return this.request(`conditions/${id}`, { method: 'PUT', body: updates });
  }
  
  async deleteCondition(id) {
    return this.request(`conditions/${id}`, { method: 'DELETE' });
  }
  
  // Bulk operations
  async bulkUpdate(resource, updates) {
    const promises = updates.map(({ id, data }) => 
      this.updateResource(resource, id, data)
    );
    
    return Promise.all(promises);
  }
  
  async bulkDelete(resource, ids) {
    const promises = ids.map(id => this.deleteResource(resource, id));
    
    return Promise.all(promises);
  }
  
  // Generic resource methods
  async getResource(resource, id = null) {
    const endpoint = id ? `${resource}/${id}` : resource;
    return this.request(endpoint, { method: 'GET' });
  }
  
  async createResource(resource, data) {
    return this.request(resource, { method: 'POST', body: data });
  }
  
  async updateResource(resource, id, data) {
    return this.request(`${resource}/${id}`, { method: 'PUT', body: data });
  }
  
  async deleteResource(resource, id) {
    return this.request(`${resource}/${id}`, { method: 'DELETE' });
  }
  
  // Export data
  async exportData(resource, format = 'json') {
    const data = this.getData(resource);
    
    switch (format) {
      case 'csv':
        return this.convertToCSV(data);
      case 'json':
        return JSON.stringify(data, null, 2);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }
  
  convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }
}

// Create global API instance
window.api = new MockAPI();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MockAPI;
}
