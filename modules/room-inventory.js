/**
 * Room & Bed Inventory Module
 * Manages dormitory halls, floors, rooms, and bed inventory
 */

class RoomInventoryModule {
  constructor() {
    this.halls = [];
    this.floors = [];
    this.rooms = [];
    this.beds = [];
    this.currentView = 'halls';
    this.currentHall = null;
    this.currentRoom = null;
    
    this.init();
  }
  
  init() {
    this.loadData();
    this.setupEventListeners();
  }
  
  async loadData() {
    try {
      const [hallsRes, floorsRes, roomsRes, bedsRes] = await Promise.all([
        fetch('data/halls.json'),
        fetch('data/floors.json'),
        fetch('data/rooms.json'),
        fetch('data/beds.json')
      ]);
      
      this.halls = await hallsRes.json();
      this.floors = await floorsRes.json();
      this.rooms = await roomsRes.json();
      this.beds = await bedsRes.json();
      
      // Update app state
      window.appState.setState('halls', this.halls);
      window.appState.setState('floors', this.floors);
      window.appState.setState('rooms', this.rooms);
      window.appState.setState('beds', this.beds);
      
    } catch (error) {
      console.error('Failed to load room inventory data:', error);
      window.appState.addNotification({
        type: 'error',
        title: 'Data Load Error',
        message: 'Failed to load room inventory data.'
      });
    }
  }
  
  setupEventListeners() {
    // Listen for data changes
    window.appState.subscribe('halls', (halls) => {
      this.halls = halls;
      if (this.currentView === 'halls') {
        this.renderHalls();
      }
    });
  }
  
  // Main render methods
  renderHalls() {
    this.currentView = 'halls';
    this.renderHallsList();
  }
  
  renderHallDetail(hallId) {
    this.currentView = 'hall-detail';
    this.currentHall = this.halls.find(h => h.id === hallId);
    if (this.currentHall) {
      this.renderHallDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderRoomDetail(roomId) {
    this.currentView = 'room-detail';
    this.currentRoom = this.rooms.find(r => r.id === roomId);
    if (this.currentRoom) {
      this.renderRoomDetailView();
    } else {
      this.renderNotFound();
    }
  }
  
  renderHallsList() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    // Calculate statistics
    const totalCapacity = this.halls.reduce((sum, hall) => sum + hall.capacity, 0);
    const totalRooms = this.rooms.length;
    const availableRooms = this.rooms.filter(r => r.status === 'available').length;
    const occupiedRooms = this.rooms.filter(r => r.status === 'assigned').length;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Dormitory Halls</h1>
        <p class="page-subtitle">Manage halls, floors, rooms, and bed inventory</p>
      </div>
      
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">🏢</div>
          <div class="stat-content">
            <div class="stat-value">${this.halls.length}</div>
            <div class="stat-label">Total Halls</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">${totalCapacity}</div>
            <div class="stat-label">Total Capacity</div>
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
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">${totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0}%</div>
            <div class="stat-label">Occupancy Rate</div>
          </div>
        </div>
      </div>
      
      <!-- Halls Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${this.halls.map(hall => {
          const hallRooms = this.rooms.filter(r => r.hallId === hall.id);
          const hallFloors = this.floors.filter(f => f.hallId === hall.id);
          const availableRooms = hallRooms.filter(r => r.status === 'available').length;
          const occupiedRooms = hallRooms.filter(r => r.status === 'assigned').length;
          const occupancyRate = hallRooms.length > 0 ? Math.round((occupiedRooms / hallRooms.length) * 100) : 0;
          
          return `
            <div class="hall-card">
              <div class="hall-card-header">
                <div class="hall-icon">🏢</div>
                <div class="hall-info">
                  <h3 class="hall-name">${hall.name}</h3>
                  <p class="hall-type">${hall.buildingType}</p>
                </div>
                <div class="hall-status">
                  <span class="status-badge ${occupancyRate > 90 ? 'status-full' : occupancyRate > 70 ? 'status-busy' : 'status-available'}">
                    ${occupancyRate}% Occupied
                  </span>
                </div>
              </div>
              
              <div class="hall-card-body">
                <p class="hall-description">${hall.description}</p>
                
                <div class="hall-stats">
                  <div class="hall-stat">
                    <span class="stat-label">Capacity</span>
                    <span class="stat-value">${hall.capacity} students</span>
                  </div>
                  <div class="hall-stat">
                    <span class="stat-label">Floors</span>
                    <span class="stat-value">${hall.floors}</span>
                  </div>
                  <div class="hall-stat">
                    <span class="stat-label">Rooms</span>
                    <span class="stat-value">${hallRooms.length}</span>
                  </div>
                  <div class="hall-stat">
                    <span class="stat-label">Available</span>
                    <span class="stat-value">${availableRooms}</span>
                  </div>
                </div>
                
                <div class="hall-amenities">
                  <span class="amenities-label">Amenities:</span>
                  <div class="amenities-list">
                    ${hall.amenities.map(amenity => `<span class="amenity-tag">${amenity}</span>`).join('')}
                  </div>
                </div>
              </div>
              
              <div class="hall-card-footer">
                <button class="btn btn-primary" onclick="window.RoomInventoryModule.renderHallDetail('${hall.id}')">
                  <span class="btn-icon">👁️</span>
                  View Details
                </button>
                <button class="btn btn-secondary" onclick="window.RoomInventoryModule.viewFloorPlan('${hall.id}')">
                  <span class="btn-icon">🗺️</span>
                  Floor Plan
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
  
  renderHallDetailView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const hall = this.currentHall;
    const hallFloors = this.floors.filter(f => f.hallId === hall.id);
    const hallRooms = this.rooms.filter(r => r.hallId === hall.id);
    const availableRooms = hallRooms.filter(r => r.status === 'available').length;
    const occupiedRooms = hallRooms.filter(r => r.status === 'assigned').length;
    const maintenanceRooms = hallRooms.filter(r => r.status === 'out-of-service').length;
    const occupancyRate = hallRooms.length > 0 ? Math.round((occupiedRooms / hallRooms.length) * 100) : 0;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">${hall.name}</h1>
            <p class="page-subtitle">${hall.description}</p>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-secondary" onclick="window.RoomInventoryModule.renderHalls()">
              ← Back to Halls
            </button>
            <button class="btn btn-primary" onclick="window.RoomInventoryModule.viewFloorPlan('${hall.id}')">
              🗺️ Floor Plan
            </button>
          </div>
        </div>
      </div>
      
      <!-- Hall Statistics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon">🏠</div>
          <div class="stat-content">
            <div class="stat-value">${hallRooms.length}</div>
            <div class="stat-label">Total Rooms</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-value">${availableRooms}</div>
            <div class="stat-label">Available</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-value">${occupiedRooms}</div>
            <div class="stat-label">Occupied</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔧</div>
          <div class="stat-content">
            <div class="stat-value">${maintenanceRooms}</div>
            <div class="stat-label">Maintenance</div>
          </div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Hall Information -->
        <div class="lg:col-span-2">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Hall Information</h3>
            </div>
            <div class="card-body">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="font-medium text-secondary">Building Type</label>
                  <p class="text-primary">${hall.buildingType}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Capacity</label>
                  <p class="text-primary">${hall.capacity} students</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Floors</label>
                  <p class="text-primary">${hall.floors}</p>
                </div>
                <div>
                  <label class="font-medium text-secondary">Year Built</label>
                  <p class="text-primary">${hall.yearBuilt}</p>
                </div>
                <div class="col-span-2">
                  <label class="font-medium text-secondary">Amenities</label>
                  <div class="amenities-list mt-2">
                    ${hall.amenities.map(amenity => `<span class="amenity-tag">${amenity}</span>`).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Floors -->
          <div class="card mt-6">
            <div class="card-header">
              <h3 class="card-title">Floors</h3>
            </div>
            <div class="card-body">
              <div class="grid grid-cols-1 gap-4">
                ${hallFloors.map(floor => {
                  const floorRooms = hallRooms.filter(r => r.floorId === floor.id);
                  const floorAvailable = floorRooms.filter(r => r.status === 'available').length;
                  const floorOccupied = floorRooms.filter(r => r.status === 'assigned').length;
                  const floorOccupancyRate = floorRooms.length > 0 ? Math.round((floorOccupied / floorRooms.length) * 100) : 0;
                  
                  return `
                    <div class="floor-card">
                      <div class="floor-header">
                        <div class="floor-info">
                          <h4 class="floor-name">Floor ${floor.floorNumber}</h4>
                          <p class="floor-details">${floorRooms.length} rooms • ${floor.capacity} capacity</p>
                        </div>
                        <div class="floor-status">
                          <span class="status-badge ${floorOccupancyRate > 90 ? 'status-full' : floorOccupancyRate > 70 ? 'status-busy' : 'status-available'}">
                            ${floorOccupancyRate}% Occupied
                          </span>
                        </div>
                      </div>
                      <div class="floor-stats">
                        <div class="floor-stat">
                          <span class="stat-label">Available</span>
                          <span class="stat-value">${floorAvailable}</span>
                        </div>
                        <div class="floor-stat">
                          <span class="stat-label">Occupied</span>
                          <span class="stat-value">${floorOccupied}</span>
                        </div>
                      </div>
                      <div class="floor-actions">
                        <button class="btn btn-sm btn-primary" onclick="window.RoomInventoryModule.viewFloorRooms('${floor.id}')">
                          View Rooms
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
        
        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Occupancy Chart -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Occupancy Overview</h3>
            </div>
            <div class="card-body">
              <div class="occupancy-chart">
                <div class="occupancy-bar">
                  <div class="occupancy-fill" style="width: ${occupancyRate}%"></div>
                </div>
                <div class="occupancy-text">
                  <span class="occupancy-rate">${occupancyRate}%</span>
                  <span class="occupancy-label">Occupied</span>
                </div>
              </div>
              <div class="occupancy-breakdown">
                <div class="breakdown-item">
                  <span class="breakdown-color available"></span>
                  <span class="breakdown-label">Available (${availableRooms})</span>
                </div>
                <div class="breakdown-item">
                  <span class="breakdown-color occupied"></span>
                  <span class="breakdown-label">Occupied (${occupiedRooms})</span>
                </div>
                <div class="breakdown-item">
                  <span class="breakdown-color maintenance"></span>
                  <span class="breakdown-label">Maintenance (${maintenanceRooms})</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Quick Actions -->
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Quick Actions</h3>
            </div>
            <div class="card-body">
              <div class="space-y-3">
                <button class="btn btn-primary w-full" onclick="window.RoomInventoryModule.viewAllRooms('${hall.id}')">
                  <span class="btn-icon">🏠</span>
                  View All Rooms
                </button>
                <button class="btn btn-secondary w-full" onclick="window.RoomInventoryModule.viewFloorPlan('${hall.id}')">
                  <span class="btn-icon">🗺️</span>
                  Floor Plan
                </button>
                <button class="btn btn-secondary w-full" onclick="window.RoomInventoryModule.exportHallData('${hall.id}')">
                  <span class="btn-icon">📊</span>
                  Export Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  renderRoomDetailView() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    const room = this.currentRoom;
    const hall = this.halls.find(h => h.id === room.hallId);
    const floor = this.floors.find(f => f.id === room.floorId);
    const roomBeds = this.beds.filter(b => b.roomId === room.id);
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Room ${room.roomNumber}</h1>
            <p class="page-subtitle">${hall.name} - Floor ${floor.floorNumber}</p>
          </div>
          <button class="btn btn-secondary" onclick="window.RoomInventoryModule.renderHallDetail('${room.hallId}')">
            ← Back to Hall
          </button>
        </div>
      </div>
      
      <div class="grid grid-cols-1 gap-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Room Information</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="font-medium text-secondary">Room Type</label>
                <p class="text-primary">${room.roomType}</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Capacity</label>
                <p class="text-primary">${room.capacity} students</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Square Footage</label>
                <p class="text-primary">${room.squareFootage} sq ft</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Rate</label>
                <p class="text-primary">$${room.rate}/semester</p>
              </div>
              <div>
                <label class="font-medium text-secondary">Status</label>
                <p><span class="badge ${this.getRoomStatusBadgeClass(room.status)}">${room.status}</span></p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Beds</h3>
          </div>
          <div class="card-body">
            <div class="grid grid-cols-1 gap-4">
              ${roomBeds.map(bed => `
                <div class="border rounded-lg p-4">
                  <div class="flex justify-between items-center">
                    <div>
                      <h4 class="font-semibold">Bed ${bed.bedNumber}</h4>
                      <p class="text-sm text-secondary">Type: ${bed.bedType} | Status: <span class="badge ${this.getBedStatusBadgeClass(bed.status)}">${bed.status}</span></p>
                    </div>
                    <div class="flex gap-2">
                      <button class="btn btn-sm btn-secondary" onclick="window.RoomInventoryModule.viewBedDetails('${bed.id}')">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  renderNotFound() {
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Not Found</h1>
        <p class="page-subtitle">The requested item could not be found.</p>
      </div>
      
      <div class="card">
        <div class="card-body text-center">
          <div class="text-4xl mb-4">❌</div>
          <h3 class="text-xl font-semibold mb-2">Item Not Found</h3>
          <p class="text-secondary mb-6">The item you're looking for doesn't exist or you don't have permission to view it.</p>
          <button class="btn btn-primary" onclick="window.RoomInventoryModule.renderHalls()">
            Back to Halls
          </button>
        </div>
      </div>
    `;
  }
  
  // Additional methods
  viewFloorRooms(floorId) {
    const floor = this.floors.find(f => f.id === floorId);
    const floorRooms = this.rooms.filter(r => r.floorId === floorId);
    const hall = this.halls.find(h => h.id === floor.hallId);
    
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">Floor ${floor.floorNumber} - ${hall.name}</h1>
            <p class="page-subtitle">Room inventory for Floor ${floor.floorNumber}</p>
          </div>
          <button class="btn btn-secondary" onclick="window.RoomInventoryModule.renderHallDetail('${hall.id}')">
            ← Back to Hall
          </button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Rooms on Floor ${floor.floorNumber}</h3>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${floorRooms.map(room => {
              const roomBeds = this.beds.filter(b => b.roomId === room.id);
              const availableBeds = roomBeds.filter(b => b.status === 'available').length;
              const occupiedBeds = roomBeds.filter(b => b.status === 'assigned').length;
              
              return `
                <div class="room-card">
                  <div class="room-header">
                    <h4 class="room-number">Room ${room.roomNumber}</h4>
                    <span class="badge ${this.getRoomStatusBadgeClass(room.status)}">${room.status}</span>
                  </div>
                  <div class="room-info">
                    <div class="room-detail">
                      <span class="detail-label">Type:</span>
                      <span class="detail-value">${room.roomType}</span>
                    </div>
                    <div class="room-detail">
                      <span class="detail-label">Capacity:</span>
                      <span class="detail-value">${room.capacity} students</span>
                    </div>
                    <div class="room-detail">
                      <span class="detail-label">Rate:</span>
                      <span class="detail-value">$${room.rate}/semester</span>
                    </div>
                    <div class="room-detail">
                      <span class="detail-label">Beds:</span>
                      <span class="detail-value">${occupiedBeds}/${roomBeds.length} occupied</span>
                    </div>
                  </div>
                  <div class="room-actions">
                    <button class="btn btn-sm btn-primary" onclick="window.RoomInventoryModule.renderRoomDetail('${room.id}')">
                      View Details
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }
  
  viewAllRooms(hallId) {
    const hall = this.halls.find(h => h.id === hallId);
    const hallRooms = this.rooms.filter(r => r.hallId === hallId);
    
    const content = document.getElementById('route-content');
    if (!content) return;
    
    content.innerHTML = `
      <div class="page-header">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="page-title">All Rooms - ${hall.name}</h1>
            <p class="page-subtitle">Complete room inventory for ${hall.name}</p>
          </div>
          <button class="btn btn-secondary" onclick="window.RoomInventoryModule.renderHallDetail('${hallId}')">
            ← Back to Hall
          </button>
        </div>
      </div>
      
      <div class="card">
        <div class="card-header">
          <div class="flex justify-between items-center">
            <h3 class="card-title">Room Inventory</h3>
            <div class="flex gap-2">
              <button class="btn btn-sm btn-secondary" onclick="window.RoomInventoryModule.exportRoomData('${hallId}')">
                Export CSV
              </button>
            </div>
          </div>
        </div>
        <div class="card-body">
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Floor</th>
                  <th>Type</th>
                  <th>Capacity</th>
                  <th>Rate</th>
                  <th>Status</th>
                  <th>Beds</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${hallRooms.map(room => {
                  const floor = this.floors.find(f => f.id === room.floorId);
                  const roomBeds = this.beds.filter(b => b.roomId === room.id);
                  const availableBeds = roomBeds.filter(b => b.status === 'available').length;
                  const occupiedBeds = roomBeds.filter(b => b.status === 'assigned').length;
                  
                  return `
                    <tr>
                      <td>${room.roomNumber}</td>
                      <td>${floor.floorNumber}</td>
                      <td>${room.roomType}</td>
                      <td>${room.capacity}</td>
                      <td>$${room.rate}</td>
                      <td><span class="badge ${this.getRoomStatusBadgeClass(room.status)}">${room.status}</span></td>
                      <td>${occupiedBeds}/${roomBeds.length}</td>
                      <td>
                        <button class="btn btn-sm btn-primary" onclick="window.RoomInventoryModule.renderRoomDetail('${room.id}')">
                          View
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
  
  viewFloorPlan(hallId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Floor Plan Coming Soon',
      message: 'Interactive floor plans will be available in the next version.'
    });
  }
  
  exportHallData(hallId) {
    const hall = this.halls.find(h => h.id === hallId);
    const hallRooms = this.rooms.filter(r => r.hallId === hallId);
    const hallFloors = this.floors.filter(f => f.hallId === hallId);
    
    const data = {
      hall: hall,
      floors: hallFloors,
      rooms: hallRooms,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${hall.name.replace(/\s+/g, '_')}_data.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    window.appState.addNotification({
      type: 'success',
      title: 'Export Complete',
      message: `Hall data for ${hall.name} has been exported.`
    });
  }
  
  exportRoomData(hallId) {
    const hall = this.halls.find(h => h.id === hallId);
    const hallRooms = this.rooms.filter(r => r.hallId === hallId);
    
    const csvData = [
      ['Room Number', 'Floor', 'Type', 'Capacity', 'Rate', 'Status', 'Square Footage', 'ADA Accessible'],
      ...hallRooms.map(room => {
        const floor = this.floors.find(f => f.id === room.floorId);
        return [
          room.roomNumber,
          floor.floorNumber,
          room.roomType,
          room.capacity,
          room.rate,
          room.status,
          room.squareFootage,
          room.adaAccessible ? 'Yes' : 'No'
        ];
      })
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${hall.name.replace(/\s+/g, '_')}_rooms.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    window.appState.addNotification({
      type: 'success',
      title: 'Export Complete',
      message: `Room data for ${hall.name} has been exported as CSV.`
    });
  }
  
  viewBedDetails(bedId) {
    window.appState.addNotification({
      type: 'info',
      title: 'Feature Coming Soon',
      message: 'Bed details view will be implemented in the next version.'
    });
  }
  
  // Utility methods
  getRoomStatusBadgeClass(status) {
    const classes = {
      'available': 'badge-success',
      'assigned': 'badge-info',
      'on-hold': 'badge-warning',
      'out-of-service': 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
  
  getBedStatusBadgeClass(status) {
    const classes = {
      'available': 'badge-success',
      'assigned': 'badge-info',
      'on-hold': 'badge-warning',
      'out-of-service': 'badge-error'
    };
    return classes[status] || 'badge-gray';
  }
}

// Create global instance
window.RoomInventoryModule = new RoomInventoryModule();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RoomInventoryModule;
}
