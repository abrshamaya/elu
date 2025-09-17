/**
 * Form Component
 * Reusable form system with validation, autosave, and accessibility features
 */

class Form {
  constructor(options = {}) {
    this.id = options.id || `form-${Date.now()}`;
    this.fields = options.fields || [];
    this.data = options.data || {};
    this.validation = options.validation || {};
    this.autosave = options.autosave || false;
    this.autosaveDelay = options.autosaveDelay || 2000;
    this.onSubmit = options.onSubmit || null;
    this.onChange = options.onChange || null;
    this.onValidate = options.onValidate || null;
    
    this.element = null;
    this.fieldElements = new Map();
    this.errors = {};
    this.isValid = true;
    this.isSubmitting = false;
    this.autosaveTimer = null;
    
    this.init();
  }
  
  init() {
    this.createElement();
    this.bindEvents();
    this.render();
  }
  
  createElement() {
    const form = document.createElement('form');
    form.className = 'form';
    form.id = this.id;
    form.setAttribute('novalidate', 'true'); // We handle validation manually
    
    this.element = form;
  }
  
  bindEvents() {
    // Form submission
    this.element.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
    
    // Field changes
    this.element.addEventListener('input', (e) => {
      if (e.target.matches('input, select, textarea')) {
        this.handleFieldChange(e.target);
      }
    });
    
    this.element.addEventListener('change', (e) => {
      if (e.target.matches('input, select, textarea')) {
        this.handleFieldChange(e.target);
      }
    });
    
    // Autosave
    if (this.autosave) {
      this.element.addEventListener('input', (e) => {
        if (e.target.matches('input, select, textarea')) {
          this.scheduleAutosave();
        }
      });
    }
  }
  
  render() {
    this.element.innerHTML = '';
    
    this.fields.forEach(field => {
      const fieldElement = this.createFieldElement(field);
      this.element.appendChild(fieldElement);
      this.fieldElements.set(field.name, fieldElement);
    });
    
    // Submit button
    const submitContainer = document.createElement('div');
    submitContainer.className = 'form-actions';
    
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = 'Submit';
    submitBtn.disabled = this.isSubmitting;
    
    submitContainer.appendChild(submitBtn);
    this.element.appendChild(submitContainer);
  }
  
  createFieldElement(field) {
    const container = document.createElement('div');
    container.className = 'form-group';
    
    // Label
    const label = document.createElement('label');
    label.className = 'form-label';
    label.setAttribute('for', `${this.id}-${field.name}`);
    label.textContent = field.label;
    
    if (field.required) {
      label.classList.add('required');
    }
    
    container.appendChild(label);
    
    // Field
    let fieldElement;
    
    switch (field.type) {
      case 'text':
      case 'email':
      case 'password':
      case 'number':
      case 'tel':
      case 'url':
        fieldElement = this.createInputField(field);
        break;
      case 'textarea':
        fieldElement = this.createTextareaField(field);
        break;
      case 'select':
        fieldElement = this.createSelectField(field);
        break;
      case 'checkbox':
        fieldElement = this.createCheckboxField(field);
        break;
      case 'radio':
        fieldElement = this.createRadioField(field);
        break;
      case 'file':
        fieldElement = this.createFileField(field);
        break;
      case 'date':
      case 'datetime-local':
        fieldElement = this.createDateField(field);
        break;
      default:
        fieldElement = this.createInputField(field);
    }
    
    container.appendChild(fieldElement);
    
    // Help text
    if (field.help) {
      const help = document.createElement('div');
      help.className = 'form-help';
      help.textContent = field.help;
      container.appendChild(help);
    }
    
    // Error message
    const error = document.createElement('div');
    error.className = 'form-error';
    error.id = `${this.id}-${field.name}-error`;
    container.appendChild(error);
    
    return container;
  }
  
  createInputField(field) {
    const input = document.createElement('input');
    input.type = field.type || 'text';
    input.id = `${this.id}-${field.name}`;
    input.name = field.name;
    input.className = 'form-input';
    input.value = this.data[field.name] || '';
    input.placeholder = field.placeholder || '';
    input.disabled = field.disabled || false;
    input.required = field.required || false;
    
    if (field.min !== undefined) input.min = field.min;
    if (field.max !== undefined) input.max = field.max;
    if (field.step !== undefined) input.step = field.step;
    if (field.pattern) input.pattern = field.pattern;
    
    return input;
  }
  
  createTextareaField(field) {
    const textarea = document.createElement('textarea');
    textarea.id = `${this.id}-${field.name}`;
    textarea.name = field.name;
    textarea.className = 'form-textarea';
    textarea.value = this.data[field.name] || '';
    textarea.placeholder = field.placeholder || '';
    textarea.disabled = field.disabled || false;
    textarea.required = field.required || false;
    textarea.rows = field.rows || 3;
    
    return textarea;
  }
  
  createSelectField(field) {
    const select = document.createElement('select');
    select.id = `${this.id}-${field.name}`;
    select.name = field.name;
    select.className = 'form-select';
    select.disabled = field.disabled || false;
    select.required = field.required || false;
    
    // Add options
    if (field.options) {
      field.options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option.value;
        optionElement.textContent = option.label;
        optionElement.selected = option.value === this.data[field.name];
        select.appendChild(optionElement);
      });
    }
    
    return select;
  }
  
  createCheckboxField(field) {
    const container = document.createElement('div');
    container.className = 'form-checkbox';
    
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = `${this.id}-${field.name}`;
    input.name = field.name;
    input.checked = this.data[field.name] || false;
    input.disabled = field.disabled || false;
    
    const label = document.createElement('label');
    label.className = 'form-checkbox-label';
    label.setAttribute('for', `${this.id}-${field.name}`);
    label.textContent = field.label;
    
    container.appendChild(input);
    container.appendChild(label);
    
    return container;
  }
  
  createRadioField(field) {
    const container = document.createElement('div');
    container.className = 'form-radio-group';
    
    if (field.options) {
      field.options.forEach((option, index) => {
        const radioContainer = document.createElement('div');
        radioContainer.className = 'form-radio';
        
        const input = document.createElement('input');
        input.type = 'radio';
        input.id = `${this.id}-${field.name}-${index}`;
        input.name = field.name;
        input.value = option.value;
        input.checked = option.value === this.data[field.name];
        input.disabled = field.disabled || false;
        
        const label = document.createElement('label');
        label.className = 'form-radio-label';
        label.setAttribute('for', `${this.id}-${field.name}-${index}`);
        label.textContent = option.label;
        
        radioContainer.appendChild(input);
        radioContainer.appendChild(label);
        container.appendChild(radioContainer);
      });
    }
    
    return container;
  }
  
  createFileField(field) {
    const container = document.createElement('div');
    container.className = 'form-file';
    
    const input = document.createElement('input');
    input.type = 'file';
    input.id = `${this.id}-${field.name}`;
    input.name = field.name;
    input.className = 'form-input';
    input.accept = field.accept || '';
    input.multiple = field.multiple || false;
    input.disabled = field.disabled || false;
    input.required = field.required || false;
    
    // File preview
    const preview = document.createElement('div');
    preview.className = 'file-preview';
    preview.id = `${this.id}-${field.name}-preview`;
    
    input.addEventListener('change', (e) => {
      this.handleFileChange(e.target, preview);
    });
    
    container.appendChild(input);
    container.appendChild(preview);
    
    return container;
  }
  
  createDateField(field) {
    const input = document.createElement('input');
    input.type = field.type || 'date';
    input.id = `${this.id}-${field.name}`;
    input.name = field.name;
    input.className = 'form-input';
    input.value = this.data[field.name] || '';
    input.disabled = field.disabled || false;
    input.required = field.required || false;
    
    return input;
  }
  
  handleFieldChange(element) {
    const fieldName = element.name;
    const value = this.getFieldValue(element);
    
    // Update data
    this.data[fieldName] = value;
    
    // Validate field
    this.validateField(fieldName, value);
    
    // Clear autosave timer
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }
    
    // Schedule autosave
    if (this.autosave) {
      this.autosaveTimer = setTimeout(() => {
        this.performAutosave();
      }, this.autosaveDelay);
    }
    
    // Callback
    if (this.onChange) {
      this.onChange(fieldName, value, this.data);
    }
  }
  
  getFieldValue(element) {
    if (element.type === 'checkbox') {
      return element.checked;
    }
    
    if (element.type === 'file') {
      return element.files;
    }
    
    if (element.type === 'radio') {
      const checked = this.element.querySelector(`input[name="${element.name}"]:checked`);
      return checked ? checked.value : null;
    }
    
    return element.value;
  }
  
  handleFileChange(input, preview) {
    preview.innerHTML = '';
    
    if (input.files.length === 0) return;
    
    Array.from(input.files).forEach(file => {
      const fileItem = document.createElement('div');
      fileItem.className = 'file-item';
      
      const fileName = document.createElement('div');
      fileName.className = 'file-name';
      fileName.textContent = file.name;
      
      const fileSize = document.createElement('div');
      fileSize.className = 'file-size';
      fileSize.textContent = this.formatFileSize(file.size);
      
      fileItem.appendChild(fileName);
      fileItem.appendChild(fileSize);
      preview.appendChild(fileItem);
    });
  }
  
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  validateField(fieldName, value) {
    const field = this.fields.find(f => f.name === fieldName);
    if (!field) return;
    
    const errors = [];
    
    // Required validation
    if (field.required && (!value || value === '')) {
      errors.push(`${field.label} is required`);
    }
    
    // Type-specific validation
    if (value && field.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors.push('Please enter a valid email address');
      }
    }
    
    if (value && field.type === 'url') {
      try {
        new URL(value);
      } catch {
        errors.push('Please enter a valid URL');
      }
    }
    
    if (value && field.type === 'number') {
      const num = parseFloat(value);
      if (isNaN(num)) {
        errors.push('Please enter a valid number');
      } else {
        if (field.min !== undefined && num < field.min) {
          errors.push(`Value must be at least ${field.min}`);
        }
        if (field.max !== undefined && num > field.max) {
          errors.push(`Value must be at most ${field.max}`);
        }
      }
    }
    
    // Pattern validation
    if (value && field.pattern) {
      const regex = new RegExp(field.pattern);
      if (!regex.test(value)) {
        errors.push(field.patternMessage || 'Invalid format');
      }
    }
    
    // Custom validation
    if (field.validate && typeof field.validate === 'function') {
      const customError = field.validate(value, this.data);
      if (customError) {
        errors.push(customError);
      }
    }
    
    // Update errors
    if (errors.length > 0) {
      this.errors[fieldName] = errors;
    } else {
      delete this.errors[fieldName];
    }
    
    this.updateFieldError(fieldName, errors);
  }
  
  updateFieldError(fieldName, errors) {
    const errorElement = document.getElementById(`${this.id}-${fieldName}-error`);
    if (errorElement) {
      errorElement.textContent = errors.length > 0 ? errors[0] : '';
      errorElement.style.display = errors.length > 0 ? 'block' : 'none';
    }
    
    const fieldElement = this.fieldElements.get(fieldName);
    if (fieldElement) {
      const input = fieldElement.querySelector('input, select, textarea');
      if (input) {
        input.classList.toggle('error', errors.length > 0);
      }
    }
  }
  
  validate() {
    this.errors = {};
    this.isValid = true;
    
    this.fields.forEach(field => {
      const element = this.element.querySelector(`[name="${field.name}"]`);
      if (element) {
        const value = this.getFieldValue(element);
        this.validateField(field.name, value);
      }
    });
    
    this.isValid = Object.keys(this.errors).length === 0;
    
    if (this.onValidate) {
      this.onValidate(this.isValid, this.errors);
    }
    
    return this.isValid;
  }
  
  handleSubmit() {
    if (this.isSubmitting) return;
    
    this.isSubmitting = true;
    
    // Update submit button
    const submitBtn = this.element.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }
    
    // Validate form
    if (!this.validate()) {
      this.isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
      }
      return;
    }
    
    // Submit
    if (this.onSubmit) {
      this.onSubmit(this.data)
        .then(() => {
          this.isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit';
          }
        })
        .catch(error => {
          this.isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit';
          }
          console.error('Form submission error:', error);
        });
    }
  }
  
  performAutosave() {
    // Save to localStorage
    const key = `form_autosave_${this.id}`;
    localStorage.setItem(key, JSON.stringify(this.data));
    
    // Dispatch event
    this.element.dispatchEvent(new CustomEvent('form:autosave', {
      detail: { data: this.data }
    }));
  }
  
  loadAutosave() {
    const key = `form_autosave_${this.id}`;
    const saved = localStorage.getItem(key);
    
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.setData(data);
        return true;
      } catch (error) {
        console.error('Failed to load autosave:', error);
      }
    }
    
    return false;
  }
  
  clearAutosave() {
    const key = `form_autosave_${this.id}`;
    localStorage.removeItem(key);
  }
  
  // Public methods
  setData(data) {
    this.data = { ...data };
    
    this.fields.forEach(field => {
      const element = this.element.querySelector(`[name="${field.name}"]`);
      if (element) {
        if (element.type === 'checkbox') {
          element.checked = this.data[field.name] || false;
        } else if (element.type === 'radio') {
          const checked = this.element.querySelector(`input[name="${field.name}"][value="${this.data[field.name]}"]`);
          if (checked) {
            checked.checked = true;
          }
        } else {
          element.value = this.data[field.name] || '';
        }
      }
    });
  }
  
  getData() {
    return { ...this.data };
  }
  
  reset() {
    this.data = {};
    this.errors = {};
    this.isValid = true;
    
    this.fields.forEach(field => {
      const element = this.element.querySelector(`[name="${field.name}"]`);
      if (element) {
        if (element.type === 'checkbox') {
          element.checked = false;
        } else if (element.type === 'radio') {
          const checked = this.element.querySelector(`input[name="${field.name}"]:checked`);
          if (checked) {
            checked.checked = false;
          }
        } else {
          element.value = '';
        }
      }
    });
    
    this.clearErrors();
  }
  
  clearErrors() {
    this.errors = {};
    this.fields.forEach(field => {
      this.updateFieldError(field.name, []);
    });
  }
  
  setFieldValue(fieldName, value) {
    this.data[fieldName] = value;
    
    const element = this.element.querySelector(`[name="${fieldName}"]`);
    if (element) {
      if (element.type === 'checkbox') {
        element.checked = value;
      } else if (element.type === 'radio') {
        const checked = this.element.querySelector(`input[name="${fieldName}"][value="${value}"]`);
        if (checked) {
          checked.checked = true;
        }
      } else {
        element.value = value;
      }
    }
  }
  
  getFieldValue(fieldName) {
    return this.data[fieldName];
  }
  
  destroy() {
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }
    
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Form;
}
