/**
 * Data Table Component
 * Reusable table with sorting, filtering, pagination, and export functionality
 */

class DataTable {
  constructor(options = {}) {
    this.id = options.id || `table-${Date.now()}`;
    this.data = options.data || [];
    this.columns = options.columns || [];
    this.pageSize = options.pageSize || 20;
    this.sortable = options.sortable !== false;
    this.filterable = options.filterable !== false;
    this.searchable = options.searchable !== false;
    this.exportable = options.exportable !== false;
    this.selectable = options.selectable || false;
    this.actions = options.actions || [];
    this.onRowClick = options.onRowClick || null;
    this.onSelectionChange = options.onSelectionChange || null;
    this.onSort = options.onSort || null;
    this.onFilter = options.onFilter || null;
    this.onSearch = options.onSearch || null;
    
    this.currentPage = 1;
    this.currentSort = { column: null, direction: 'asc' };
    this.currentFilters = {};
    this.currentSearch = '';
    this.selectedRows = new Set();
    this.filteredData = [...this.data];
    
    this.element = null;
    this.tableElement = null;
    this.headerElement = null;
    this.bodyElement = null;
    this.footerElement = null;
    
    this.init();
  }
  
  init() {
    this.createElement();
    this.bindEvents();
    this.render();
  }
  
  createElement() {
    const container = document.createElement('div');
    container.className = 'data-table-container';
    container.id = this.id;
    
    // Header with controls
    const header = document.createElement('div');
    header.className = 'table-header';
    
    // Search
    if (this.searchable) {
      const searchContainer = document.createElement('div');
      searchContainer.className = 'table-search';
      
      const searchInput = document.createElement('input');
      searchInput.type = 'text';
      searchInput.className = 'form-input';
      searchInput.placeholder = 'Search...';
      searchInput.id = `${this.id}-search`;
      
      searchContainer.appendChild(searchInput);
      header.appendChild(searchContainer);
    }
    
    // Filters
    if (this.filterable) {
      const filterContainer = document.createElement('div');
      filterContainer.className = 'table-filters';
      filterContainer.id = `${this.id}-filters`;
      header.appendChild(filterContainer);
    }
    
    // Actions
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'table-actions';
    
    // Export button
    if (this.exportable) {
      const exportBtn = document.createElement('button');
      exportBtn.className = 'btn btn-secondary btn-sm';
      exportBtn.innerHTML = '📊 Export';
      exportBtn.onclick = () => this.exportData();
      actionsContainer.appendChild(exportBtn);
    }
    
    // Refresh button
    const refreshBtn = document.createElement('button');
    refreshBtn.className = 'btn btn-ghost btn-sm';
    refreshBtn.innerHTML = '🔄 Refresh';
    refreshBtn.onclick = () => this.refresh();
    actionsContainer.appendChild(refreshBtn);
    
    header.appendChild(actionsContainer);
    
    // Table container
    const tableContainer = document.createElement('div');
    tableContainer.className = 'table-container';
    
    const table = document.createElement('table');
    table.className = 'table';
    table.id = `${this.id}-table`;
    
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');
    
    table.appendChild(thead);
    table.appendChild(tbody);
    tableContainer.appendChild(table);
    
    // Footer with pagination
    const footer = document.createElement('div');
    footer.className = 'table-footer';
    footer.id = `${this.id}-footer`;
    
    container.appendChild(header);
    container.appendChild(tableContainer);
    container.appendChild(footer);
    
    this.element = container;
    this.tableElement = table;
    this.headerElement = header;
    this.bodyElement = tbody;
    this.footerElement = footer;
  }
  
  bindEvents() {
    // Search
    if (this.searchable) {
      const searchInput = document.getElementById(`${this.id}-search`);
      if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
          clearTimeout(searchTimeout);
          searchTimeout = setTimeout(() => {
            this.setSearch(e.target.value);
          }, 300);
        });
      }
    }
  }
  
  render() {
    this.renderHeader();
    this.renderBody();
    this.renderFooter();
  }
  
  renderHeader() {
    const thead = this.tableElement.querySelector('thead');
    thead.innerHTML = '';
    
    const headerRow = document.createElement('tr');
    
    // Selection column
    if (this.selectable) {
      const th = document.createElement('th');
      th.className = 'table-checkbox';
      th.innerHTML = '<input type="checkbox" class="select-all">';
      th.onclick = (e) => {
        if (e.target.type === 'checkbox') {
          this.toggleSelectAll(e.target.checked);
        }
      };
      headerRow.appendChild(th);
    }
    
    // Data columns
    this.columns.forEach(column => {
      const th = document.createElement('th');
      th.className = 'table-header-cell';
      
      if (column.sortable !== false && this.sortable) {
        th.className += ' sortable';
        th.onclick = () => this.sort(column.key);
      }
      
      th.innerHTML = `
        <span class="header-content">${column.title}</span>
        <span class="sort-indicator"></span>
      `;
      
      headerRow.appendChild(th);
    });
    
    // Actions column
    if (this.actions.length > 0) {
      const th = document.createElement('th');
      th.className = 'table-actions-header';
      th.textContent = 'Actions';
      headerRow.appendChild(th);
    }
    
    thead.appendChild(headerRow);
  }
  
  renderBody() {
    this.bodyElement.innerHTML = '';
    
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const pageData = this.filteredData.slice(startIndex, endIndex);
    
    if (pageData.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = this.columns.length + (this.selectable ? 1 : 0) + (this.actions.length > 0 ? 1 : 0);
      cell.className = 'text-center text-secondary';
      cell.textContent = 'No data available';
      row.appendChild(cell);
      this.bodyElement.appendChild(row);
      return;
    }
    
    pageData.forEach((rowData, index) => {
      const row = document.createElement('tr');
      row.className = 'table-row';
      row.dataset.index = startIndex + index;
      
      if (this.selectedRows.has(startIndex + index)) {
        row.classList.add('selected');
      }
      
      // Selection column
      if (this.selectable) {
        const td = document.createElement('td');
        td.className = 'table-checkbox';
        td.innerHTML = '<input type="checkbox" class="row-select">';
        td.onclick = (e) => {
          if (e.target.type === 'checkbox') {
            this.toggleRowSelection(startIndex + index, e.target.checked);
          }
        };
        row.appendChild(td);
      }
      
      // Data columns
      this.columns.forEach(column => {
        const td = document.createElement('td');
        td.className = 'table-cell';
        
        let content = this.getCellContent(rowData, column);
        
        if (column.render) {
          content = column.render(rowData, column, startIndex + index);
        }
        
        td.innerHTML = content;
        row.appendChild(td);
      });
      
      // Actions column
      if (this.actions.length > 0) {
        const td = document.createElement('td');
        td.className = 'table-actions-cell';
        
        const actionsContainer = document.createElement('div');
        actionsContainer.className = 'table-actions';
        
        this.actions.forEach(action => {
          const button = document.createElement('button');
          button.className = `btn btn-sm ${action.class || 'btn-ghost'}`;
          button.textContent = action.text;
          button.onclick = (e) => {
            e.stopPropagation();
            action.onClick(rowData, startIndex + index);
          };
          actionsContainer.appendChild(button);
        });
        
        td.appendChild(actionsContainer);
        row.appendChild(td);
      }
      
      // Row click handler
      if (this.onRowClick) {
        row.onclick = (e) => {
          if (!e.target.closest('button') && !e.target.closest('input')) {
            this.onRowClick(rowData, startIndex + index);
          }
        };
      }
      
      this.bodyElement.appendChild(row);
    });
  }
  
  renderFooter() {
    this.footerElement.innerHTML = '';
    
    const totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    
    if (totalPages <= 1) return;
    
    const pagination = document.createElement('div');
    pagination.className = 'table-pagination';
    
    // Page info
    const pageInfo = document.createElement('div');
    pageInfo.className = 'page-info';
    pageInfo.textContent = `Page ${this.currentPage} of ${totalPages} (${this.filteredData.length} items)`;
    pagination.appendChild(pageInfo);
    
    // Page size selector
    const pageSizeContainer = document.createElement('div');
    pageSizeContainer.className = 'page-size';
    
    const pageSizeSelect = document.createElement('select');
    pageSizeSelect.className = 'form-select';
    pageSizeSelect.innerHTML = `
      <option value="10">10 per page</option>
      <option value="20" selected>20 per page</option>
      <option value="50">50 per page</option>
      <option value="100">100 per page</option>
    `;
    pageSizeSelect.value = this.pageSize;
    pageSizeSelect.onchange = (e) => {
      this.setPageSize(parseInt(e.target.value));
    };
    
    pageSizeContainer.appendChild(pageSizeSelect);
    pagination.appendChild(pageSizeContainer);
    
    // Pagination controls
    const controls = document.createElement('div');
    controls.className = 'pagination-controls';
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'btn btn-sm btn-secondary';
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = this.currentPage === 1;
    prevBtn.onclick = () => this.setPage(this.currentPage - 1);
    controls.appendChild(prevBtn);
    
    // Page numbers
    const pageNumbers = document.createElement('div');
    pageNumbers.className = 'page-numbers';
    
    const startPage = Math.max(1, this.currentPage - 2);
    const endPage = Math.min(totalPages, this.currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.className = `btn btn-sm ${i === this.currentPage ? 'btn-primary' : 'btn-ghost'}`;
      pageBtn.textContent = i;
      pageBtn.onclick = () => this.setPage(i);
      pageNumbers.appendChild(pageBtn);
    }
    
    controls.appendChild(pageNumbers);
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-sm btn-secondary';
    nextBtn.textContent = 'Next';
    nextBtn.disabled = this.currentPage === totalPages;
    nextBtn.onclick = () => this.setPage(this.currentPage + 1);
    controls.appendChild(nextBtn);
    
    pagination.appendChild(controls);
    this.footerElement.appendChild(pagination);
  }
  
  getCellContent(rowData, column) {
    const value = this.getNestedValue(rowData, column.key);
    
    if (column.type === 'date') {
      return new Date(value).toLocaleDateString();
    }
    
    if (column.type === 'datetime') {
      return new Date(value).toLocaleString();
    }
    
    if (column.type === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    if (column.type === 'badge') {
      const badgeClass = this.getBadgeClass(value, column.badgeMap);
      return `<span class="badge ${badgeClass}">${value}</span>`;
    }
    
    if (column.type === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value);
    }
    
    return value || '';
  }
  
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }
  
  getBadgeClass(value, badgeMap) {
    if (!badgeMap) return 'badge-gray';
    
    const mapping = badgeMap[value];
    if (typeof mapping === 'string') {
      return mapping;
    }
    
    return 'badge-gray';
  }
  
  // Data management
  setData(data) {
    this.data = data;
    this.filteredData = [...data];
    this.selectedRows.clear();
    this.currentPage = 1;
    this.render();
  }
  
  addRow(rowData) {
    this.data.push(rowData);
    this.filteredData = [...this.data];
    this.render();
  }
  
  updateRow(index, updates) {
    if (this.data[index]) {
      this.data[index] = { ...this.data[index], ...updates };
      this.filteredData = [...this.data];
      this.render();
    }
  }
  
  removeRow(index) {
    this.data.splice(index, 1);
    this.filteredData = [...this.data];
    this.render();
  }
  
  // Sorting
  sort(columnKey) {
    if (this.currentSort.column === columnKey) {
      this.currentSort.direction = this.currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.currentSort.column = columnKey;
      this.currentSort.direction = 'asc';
    }
    
    this.filteredData.sort((a, b) => {
      const aVal = this.getNestedValue(a, columnKey);
      const bVal = this.getNestedValue(b, columnKey);
      
      let comparison = 0;
      if (aVal < bVal) comparison = -1;
      if (aVal > bVal) comparison = 1;
      
      return this.currentSort.direction === 'desc' ? -comparison : comparison;
    });
    
    this.currentPage = 1;
    this.render();
    
    if (this.onSort) {
      this.onSort(this.currentSort);
    }
  }
  
  // Filtering
  setFilter(columnKey, value) {
    if (value === null || value === undefined || value === '') {
      delete this.currentFilters[columnKey];
    } else {
      this.currentFilters[columnKey] = value;
    }
    
    this.applyFilters();
  }
  
  applyFilters() {
    this.filteredData = this.data.filter(row => {
      return Object.entries(this.currentFilters).every(([key, value]) => {
        const rowValue = this.getNestedValue(row, key);
        
        if (Array.isArray(value)) {
          return value.includes(rowValue);
        }
        
        if (typeof value === 'string') {
          return rowValue && rowValue.toString().toLowerCase().includes(value.toLowerCase());
        }
        
        return rowValue === value;
      });
    });
    
    this.currentPage = 1;
    this.render();
    
    if (this.onFilter) {
      this.onFilter(this.currentFilters);
    }
  }
  
  clearFilters() {
    this.currentFilters = {};
    this.filteredData = [...this.data];
    this.currentPage = 1;
    this.render();
  }
  
  // Search
  setSearch(query) {
    this.currentSearch = query.toLowerCase();
    
    if (!this.currentSearch) {
      this.applyFilters();
      return;
    }
    
    this.filteredData = this.data.filter(row => {
      return Object.values(row).some(value => {
        if (value && typeof value === 'string') {
          return value.toLowerCase().includes(this.currentSearch);
        }
        return false;
      });
    });
    
    this.currentPage = 1;
    this.render();
    
    if (this.onSearch) {
      this.onSearch(this.currentSearch);
    }
  }
  
  // Pagination
  setPage(page) {
    const totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    if (page >= 1 && page <= totalPages) {
      this.currentPage = page;
      this.render();
    }
  }
  
  setPageSize(size) {
    this.pageSize = size;
    this.currentPage = 1;
    this.render();
  }
  
  // Selection
  toggleSelectAll(checked) {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    
    for (let i = startIndex; i < endIndex && i < this.filteredData.length; i++) {
      if (checked) {
        this.selectedRows.add(i);
      } else {
        this.selectedRows.delete(i);
      }
    }
    
    this.render();
    this.notifySelectionChange();
  }
  
  toggleRowSelection(index, checked) {
    if (checked) {
      this.selectedRows.add(index);
    } else {
      this.selectedRows.delete(index);
    }
    
    this.render();
    this.notifySelectionChange();
  }
  
  getSelectedRows() {
    return Array.from(this.selectedRows).map(index => this.filteredData[index]);
  }
  
  clearSelection() {
    this.selectedRows.clear();
    this.render();
    this.notifySelectionChange();
  }
  
  notifySelectionChange() {
    if (this.onSelectionChange) {
      this.onSelectionChange(this.getSelectedRows());
    }
  }
  
  // Export
  exportData(format = 'csv') {
    const data = this.filteredData;
    
    if (format === 'csv') {
      this.exportCSV(data);
    } else if (format === 'json') {
      this.exportJSON(data);
    }
  }
  
  exportCSV(data) {
    if (data.length === 0) return;
    
    const headers = this.columns.map(col => col.title);
    const csvRows = [headers.join(',')];
    
    data.forEach(row => {
      const values = this.columns.map(col => {
        const value = this.getNestedValue(row, col.key);
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      });
      csvRows.push(values.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    this.downloadFile(csvContent, `${this.id}.csv`, 'text/csv');
  }
  
  exportJSON(data) {
    const jsonContent = JSON.stringify(data, null, 2);
    this.downloadFile(jsonContent, `${this.id}.json`, 'application/json');
  }
  
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    
    URL.revokeObjectURL(url);
  }
  
  // Utility
  refresh() {
    this.render();
  }
  
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataTable;
}
