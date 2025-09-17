# ELU Dormitory Management System

A comprehensive, responsive dormitory management web application built with vanilla HTML, CSS, and JavaScript. This system provides complete housing management functionality for educational institutions.

## 🏠 Features

### Core Modules

1. **Housing Applications & Eligibility** ✅
   - Application forms with validation
   - Admin review and approval workflow
   - Eligibility rules and priority flags
   - Special accommodations support
   - Deposit management (UI only)
   - Waitlist functionality

2. **Room & Bed Inventory** ✅
   - Hall management with detailed information
   - Floor-by-floor room organization
   - Room attributes (ADA, ensuite, quiet, substance-free)
   - Bed inventory with status tracking
   - Real-time availability counters

3. **Assignments & Room Selection** 🚧
   - Admin assignment console
   - Student self-selection interface
   - Roommate group management
   - Preference matching algorithms
   - Constraint checking (class year, gender rules, caps)

4. **Check-in / Check-out & Room Condition** 🚧
   - Move-in slot booking system
   - QR code check-in simulator
   - Condition report with photo annotations
   - Express checkout process
   - Damage tracking and assessment

5. **Maintenance Requests (Work Orders)** 🚧
   - Submit and track maintenance tickets
   - SLA badge system
   - Status pipeline management
   - Parts and labor tracking
   - Bulk outage notifications

6. **Conduct & Incident Reporting** 🚧
   - RA incident forms
   - Case dashboard and tracking
   - Sanctions management
   - Appeals process
   - Evidence upload simulation

7. **Communications** 🚧
   - Targeted messaging system
   - Template management
   - Delivery tracking and analytics
   - Multi-channel support (Email/SMS/Push)
   - Mail-merge functionality

8. **Access & Identity** 🚧
   - Card provisioning console
   - Lost card workflow
   - Guest pass generator
   - Auto-provision on assignment
   - Temporary access management

9. **Reporting & Analytics** 🚧
   - Dashboard with key metrics
   - Report builder interface
   - Occupancy and yield analysis
   - Work-order SLA tracking
   - Incident heatmaps
   - Message analytics

## 🚀 Quick Start

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (for development)

### Installation

1. **Clone or download the repository**
   ```bash
   git clone <repository-url>
   cd elu-dormitory-management
   ```

2. **Start a local web server**
   
   **Option 1: Using Python**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```
   
   **Option 2: Using Node.js**
   ```bash
   npx serve .
   ```
   
   **Option 3: Using PHP**
   ```bash
   php -S localhost:8000
   ```

3. **Open your browser**
   Navigate to `http://localhost:8000`

## 👥 Test Users

The system includes pre-configured test users for different roles:

| Username | Password | Role | Description |
|----------|----------|------|-------------|
| `admin` | `admin123` | Admin | System Administrator - Full access |
| `director` | `director123` | Director | Housing Director - Management access |
| `ra` | `ra123` | RA | Resident Assistant - Limited access |
| `facilities` | `facilities123` | Facilities | Facilities Staff - Maintenance access |
| `student` | `student123` | Student | Student - Self-service access |

### Role Permissions

- **Admin**: Full system access, user management, all modules
- **Director**: Housing management, applications, assignments, incidents, communications
- **RA**: Check-in/check-out, incident reporting, communications
- **Facilities**: Maintenance requests, room inventory
- **Student**: Applications, room selection, maintenance requests

## 🏗️ Architecture

### Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Variables and utility classes
- **State Management**: Custom state management with pub/sub pattern
- **Routing**: Hash-based client-side routing
- **Data Storage**: localStorage with JSON data files
- **Authentication**: Role-based access control system

### Project Structure

```
elu-dormitory-management/
├── index.html                 # Main application entry point
├── styles/
│   └── app.css               # Complete design system and styles
├── scripts/
│   ├── state.js              # Central state management
│   ├── auth.js               # Authentication and authorization
│   ├── api.mock.js           # Mock API service
│   ├── router.js             # Client-side routing
│   └── app.js                # Main application logic
├── components/
│   ├── modal.js              # Modal dialog system
│   ├── toast.js              # Toast notification system
│   ├── table.js              # Data table component
│   ├── form.js               # Form component with validation
│   └── notification.js       # In-app notification system
├── modules/
│   ├── dashboard.js           # Main dashboard
│   ├── housing-applications.js # Housing applications module ✅
│   ├── room-inventory.js      # Room inventory module ✅
│   ├── assignments.js         # Assignments module 🚧
│   ├── checkin-checkout.js   # Check-in/check-out module 🚧
│   ├── maintenance.js        # Maintenance module 🚧
│   ├── conduct-incidents.js  # Conduct incidents module 🚧
│   ├── communications.js     # Communications module 🚧
│   ├── access-identity.js    # Access management module 🚧
│   └── reporting.js          # Reporting module 🚧
├── data/
│   ├── students.json         # Student data
│   ├── applications.json     # Housing applications
│   ├── halls.json           # Dormitory halls
│   ├── floors.json          # Floor information
│   ├── rooms.json           # Room inventory
│   ├── beds.json            # Bed inventory
│   ├── assignments.json     # Room assignments
│   ├── workorders.json      # Maintenance work orders
│   ├── incidents.json       # Conduct incidents
│   ├── messages.json        # Communications
│   ├── templates.json       # Message templates
│   ├── accesscards.json     # Access cards
│   ├── guestpasses.json     # Guest passes
│   ├── moveins.json         # Move-in records
│   ├── conditions.json      # Room condition reports
│   └── audit.json           # Audit trail
└── README.md                 # This file
```

## 🎨 Design System

### CSS Variables

The application uses a comprehensive CSS variable system for consistent theming:

```css
:root {
  /* Colors */
  --primary-50: #eff6ff;
  --primary-600: #2563eb;
  --primary-900: #1e3a8a;
  
  /* Typography */
  --font-family: 'Inter', sans-serif;
  --font-size-base: 1rem;
  
  /* Spacing */
  --space-4: 1rem;
  --space-6: 1.5rem;
  
  /* Components */
  --radius-md: 0.375rem;
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}
```

### Dark Mode Support

The application includes automatic dark mode support with `data-theme="dark"` attribute:

```css
[data-theme="dark"] {
  --bg-primary: var(--gray-900);
  --text-primary: var(--gray-100);
  --border-primary: var(--gray-700);
}
```

### Responsive Design

- Mobile-first approach
- Breakpoints: 640px, 768px, 1024px, 1280px
- Flexible grid system
- Touch-friendly interface

## 🔧 Development

### Adding New Modules

1. Create a new module file in `modules/`
2. Implement the module class with required methods
3. Add routing in `app.js`
4. Create corresponding data files in `data/`
5. Update navigation permissions in `auth.js`

### State Management

The application uses a centralized state management system:

```javascript
// Subscribe to state changes
window.appState.subscribe('applications', (applications) => {
  // Handle applications data change
});

// Update state
window.appState.setState('applications', newApplications);

// Update multiple properties
window.appState.updateState({
  'applications': newApplications,
  'students': newStudents
});
```

### Component System

Reusable components are available globally:

```javascript
// Modal
const modal = new Modal({
  title: 'Confirm Action',
  content: 'Are you sure?',
  onClose: () => console.log('Closed')
});
modal.open();

// Toast
window.toastManager.success('Success!', 'Operation completed');

// Data Table
const table = new DataTable({
  data: applications,
  columns: [
    { key: 'id', title: 'ID' },
    { key: 'status', title: 'Status', type: 'badge' }
  ]
});
```

## 📊 Data Models

### Student
```javascript
{
  id: "student-001",
  studentId: "2024001",
  firstName: "Emma",
  lastName: "Williams",
  email: "emma.williams@student.elu.edu",
  classYear: "2024",
  major: "Computer Science",
  gpa: 3.8,
  status: "active"
}
```

### Application
```javascript
{
  id: "app-001",
  studentId: "student-001",
  academicYear: "2024-2025",
  semester: "Fall",
  status: "pending",
  priority: "normal",
  preferences: {
    hallPreferences: ["hall-002", "hall-001"],
    roomTypePreferences: ["suite", "double"]
  },
  accommodations: {
    adaRequired: false,
    dietaryRestrictions: ["Vegetarian"]
  }
}
```

### Work Order
```javascript
{
  id: "wo-001",
  title: "Broken door lock",
  description: "Room 201 door lock is not working properly",
  category: "maintenance",
  priority: "high",
  status: "in-progress",
  hallId: "hall-001",
  roomId: "room-004",
  reportedBy: "student-001",
  assignedTo: "facilities-001"
}
```

## 🔒 Security Features

- Role-based access control
- Route protection
- Input validation and sanitization
- Audit logging for all actions
- Secure data handling

## ♿ Accessibility

- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Focus management
- Skip links
- ARIA labels and roles

## 🚀 Performance

- Lazy loading for routes
- Virtual scrolling for large tables
- Debounced search inputs
- Efficient state updates
- Minimal DOM manipulation
- Optimized asset loading

## 📱 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the documentation
- Review the sample data files for examples

## 🔄 Version History

- **v1.0.0** - Initial release with Housing Applications and Room Inventory modules
- **v0.9.0** - Core architecture and design system
- **v0.8.0** - Basic routing and authentication
- **v0.7.0** - Component system and state management

---

**Note**: This is a demonstration application built with vanilla web technologies. In a production environment, consider implementing proper backend services, database integration, and additional security measures.
