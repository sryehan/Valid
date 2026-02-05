// form-validation.js - Form Validation for VALID Journal

class FormValidator {
    constructor(formId, options = {}) {
        this.form = document.getElementById(formId);
        this.options = {
            showErrors: true,
            realTimeValidation: true,
            errorClass: 'error',
            errorMessageClass: 'error-message',
            ...options
        };
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        // Add validation attributes
        this.addValidationAttributes();
        
        // Add event listeners
        if (this.options.realTimeValidation) {
            this.setupRealTimeValidation();
        }
        
        // Override form submit
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
    
    addValidationAttributes() {
        // Add required attribute indicators
        this.form.querySelectorAll('[data-required]').forEach(element => {
            element.required = true;
        });
    }
    
    setupRealTimeValidation() {
        const inputs = this.form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Required validation
        if (field.required && !value) {
            isValid = false;
            errorMessage = field.dataset.requiredMessage || 'This field is required';
        }
        
        // Email validation
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = field.dataset.emailMessage || 'Please enter a valid email address';
            }
        }
        
        // URL validation
        if (field.type === 'url' && value) {
            try {
                new URL(value);
            } catch {
                isValid = false;
                errorMessage = field.dataset.urlMessage || 'Please enter a valid URL';
            }
        }
        
        // Pattern validation
        if (field.pattern && value) {
            const regex = new RegExp(field.pattern);
            if (!regex.test(value)) {
                isValid = false;
                errorMessage = field.dataset.patternMessage || 'Please match the requested format';
            }
        }
        
        // Min/Max length validation
        if (field.minLength && value.length < field.minLength) {
            isValid = false;
            errorMessage = field.dataset.minLengthMessage || 
                `Minimum length is ${field.minLength} characters`;
        }
        
        if (field.maxLength && value.length > field.maxLength) {
            isValid = false;
            errorMessage = field.dataset.maxLengthMessage || 
                `Maximum length is ${field.maxLength} characters`;
        }
        
        // File validation
        if (field.type === 'file' && field.files.length > 0) {
            const file = field.files[0];
            
            // File size validation
            const maxSize = field.dataset.maxSize || 10 * 1024 * 1024; // 10MB default
            if (file.size > maxSize) {
                isValid = false;
                errorMessage = field.dataset.sizeMessage || 
                    `File size must be less than ${(maxSize / 1024 / 1024).toFixed(0)}MB`;
            }
            
            // File type validation
            if (field.accept) {
                const acceptedTypes = field.accept.split(',').map(type => type.trim());
                const fileType = file.type;
                const fileName = file.name.toLowerCase();
                
                const isAccepted = acceptedTypes.some(type => {
                    if (type.startsWith('.')) {
                        return fileName.endsWith(type);
                    }
                    return fileType.match(type.replace('*', '.*'));
                });
                
                if (!isAccepted) {
                    isValid = false;
                    errorMessage = field.dataset.typeMessage || 
                        `File type must be: ${field.accept}`;
                }
            }
        }
        
        // Custom validation
        if (field.dataset.validate && value) {
            const customValidator = window[field.dataset.validate];
            if (typeof customValidator === 'function') {
                const result = customValidator(value, field);
                if (result !== true) {
                    isValid = false;
                    errorMessage = result || field.dataset.customMessage || 'Invalid value';
                }
            }
        }
        
        // Update field state
        if (!isValid && this.options.showErrors) {
            this.showError(field, errorMessage);
        } else {
            this.clearError(field);
            this.showSuccess(field);
        }
        
        return isValid;
    }
    
    showError(field, message) {
        this.clearError(field);
        
        field.classList.add(this.options.errorClass);
        
        if (this.options.showErrors) {
            const errorElement = document.createElement('div');
            errorElement.className = this.options.errorMessageClass;
            errorElement.textContent = message;
            errorElement.style.color = '#e74c3c';
            errorElement.style.fontSize = '0.875rem';
            errorElement.style.marginTop = '5px';
            
            field.parentNode.appendChild(errorElement);
            field.errorElement = errorElement;
        }
    }
    
    clearError(field) {
        field.classList.remove(this.options.errorClass);
        
        if (field.errorElement) {
            field.errorElement.remove();
            field.errorElement = null;
        }
    }
    
    showSuccess(field) {
        field.classList.remove(this.options.errorClass);
        field.classList.add('valid');
    }
    
    validateAll() {
        const fields = this.form.querySelectorAll('input, textarea, select');
        let isValid = true;
        
        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    handleSubmit(e) {
        e.preventDefault();
        
        if (this.validateAll()) {
            // Form is valid, proceed with submission
            this.submitForm();
        } else {
            // Scroll to first error
            const firstError = this.form.querySelector(`.${this.options.errorClass}`);
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
        }
    }
    
    submitForm() {
        // Prepare form data
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }
        
        // Show loading state
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : '';
        
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            submitBtn.disabled = true;
        }
        
        // Simulate API call (replace with actual endpoint)
        console.log('Form data:', data);
        
        setTimeout(() => {
            // Show success message
            this.showSuccessMessage();
            
            // Reset button state
            if (submitBtn) {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
            
            // Reset form after successful submission
            this.form.reset();
        }, 2000);
    }
    
    showSuccessMessage() {
        // Remove existing success messages
        const existingMessages = this.form.querySelectorAll('.success-message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create success message
        const successMessage = document.createElement('div');
        successMessage.className = 'success-message alert alert-success';
        successMessage.style.backgroundColor = 'rgba(46, 204, 113, 0.1)';
        successMessage.style.borderLeft = '4px solid #2ecc71';
        successMessage.style.padding = '15px';
        successMessage.style.marginTop = '20px';
        successMessage.style.borderRadius = '4px';
        successMessage.innerHTML = `
            <strong><i class="fas fa-check-circle"></i> Success!</strong>
            <p>Your submission has been received successfully. You will receive a confirmation email shortly.</p>
        `;
        
        this.form.appendChild(successMessage);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            successMessage.style.opacity = '0';
            setTimeout(() => successMessage.remove(), 300);
        }, 5000);
    }
    
    resetForm() {
        this.form.reset();
        this.form.querySelectorAll('.error-message, .success-message').forEach(el => el.remove());
        this.form.querySelectorAll('.error, .valid').forEach(el => {
            el.classList.remove('error', 'valid');
        });
    }
}

// Custom validators
window.validators = {
    // Password strength validator
    validatePassword: function(password) {
        if (password.length < 8) return 'Password must be at least 8 characters long';
        if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
        if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
        if (!/\d/.test(password)) return 'Password must contain at least one number';
        return true;
    },
    
    // ORCID validator
    validateOrcid: function(orcid) {
        const orcidRegex = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
        if (!orcidRegex.test(orcid)) return 'Please enter a valid ORCID ID (format: XXXX-XXXX-XXXX-XXXX)';
        return true;
    },
    
    // DOI validator
    validateDOI: function(doi) {
        const doiRegex = /^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i;
        if (!doiRegex.test(doi)) return 'Please enter a valid DOI';
        return true;
    },
    
    // Video duration validator (for proof of process)
    validateVideoDuration: function(file) {
        return new Promise((resolve) => {
            if (!file) return resolve(true);
            
            const video = document.createElement('video');
            video.preload = 'metadata';
            
            video.onloadedmetadata = function() {
                window.URL.revokeObjectURL(video.src);
                const duration = video.duration;
                
                if (duration < 300) { // 5 minutes minimum
                    resolve('Video must be at least 5 minutes long');
                } else if (duration > 600) { // 10 minutes maximum
                    resolve('Video must not exceed 10 minutes');
                } else {
                    resolve(true);
                }
            };
            
            video.onerror = function() {
                resolve('Unable to read video metadata');
            };
            
            video.src = URL.createObjectURL(file);
        });
    }
};

// Initialize form validators when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Auto-initialize forms with data-validate attribute
    document.querySelectorAll('form[data-validate]').forEach(form => {
        const formId = form.id || `form-${Math.random().toString(36).substr(2, 9)}`;
        if (!form.id) form.id = formId;
        
        new FormValidator(formId, {
            showErrors: true,
            realTimeValidation: true
        });
    });
});

// Export FormValidator class
window.FormValidator = FormValidator;