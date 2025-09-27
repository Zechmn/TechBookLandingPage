/**
 * Tech Book Club Website JavaScript
 * Handles interactive functionality for the website including navigation,
 * modals, smooth scrolling, and form handling
 */

// DOM Elements
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const modal = document.getElementById('subscriptionModal');
const subscriptionForm = document.getElementById('subscriptionForm');

/**
 * Initialize the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeModal();
    initializeForm();
    initializeScrollBehavior();
});

/**
 * Navigation functionality
 * Handles mobile menu toggle and smooth scrolling
 */
function initializeNavigation() {
    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', toggleMobileMenu);
        
        // Close mobile menu when clicking on nav links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
            closeMobileMenu();
        }
    });
}

/**
 * Toggle mobile navigation menu
 */
function toggleMobileMenu() {
    const isActive = navMenu.classList.contains('active');
    
    if (isActive) {
        closeMobileMenu();
    } else {
        openMobileMenu();
    }
}

/**
 * Open mobile navigation menu
 */
function openMobileMenu() {
    navMenu.classList.add('active');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = 'hidden';
}

/**
 * Close mobile navigation menu
 */
function closeMobileMenu() {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    
    // Restore body scroll
    document.body.style.overflow = '';
}

/**
 * Scroll to a specific section with smooth animation
 * @param {string} sectionId - The ID of the section to scroll to
 */
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const headerHeight = document.querySelector('.header').offsetHeight;
        const sectionTop = section.offsetTop - headerHeight - 16;
        
        window.scrollTo({
            top: sectionTop,
            behavior: 'smooth'
        });
    }
    
    // Close mobile menu if open
    closeMobileMenu();
}

/**
 * Initialize smooth scrolling behavior for anchor links
 */
function initializeScrollBehavior() {
    // Handle nav link clicks for smooth scrolling
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', updateActiveNavLink);
}

/**
 * Update active navigation link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const headerHeight = document.querySelector('.header').offsetHeight;
    
    let currentSection = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - headerHeight - 50;
        const sectionHeight = section.offsetHeight;
        
        if (window.pageYOffset >= sectionTop && 
            window.pageYOffset < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

/**
 * Modal functionality
 * Handles opening, closing, and interaction with subscription modal
 */
function initializeModal() {
    if (modal) {
        // Close modal when clicking overlay
        const overlay = modal.querySelector('.modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', closeModal);
        }
        
        // Close modal when pressing Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
                closeModal();
            }
        });
    }
}

/**
 * Open subscription modal for a specific plan
 * @param {string} planName - The name of the subscription plan
 */
function openModal(planName) {
    if (!modal) return;
    
    const modalTitle = document.getElementById('modalTitle');
    const planInput = document.getElementById('plan');
    
    // Store the element that triggered the modal for focus return
    const activeElement = document.activeElement;
    if (activeElement && activeElement.id) {
        modal.dataset.returnFocus = activeElement.id;
    } else {
        modal.dataset.returnFocus = '';
        modal.returnFocusElement = activeElement;
    }
    
    // Set modal title and plan based on the selected plan
    const planData = {
        'starter': { title: 'Subscribe to Starter Plan', plan: 'Starter - $19/month' },
        'pro': { title: 'Subscribe to Pro Plan', plan: 'Pro - $29/month' },
        'enterprise': { title: 'Enterprise Plan', plan: 'Enterprise - Custom Pricing' }
    };
    
    const data = planData[planName] || planData['starter'];
    
    if (modalTitle) modalTitle.textContent = data.title;
    if (planInput) planInput.value = data.plan;
    
    // Show modal with proper accessibility
    modal.removeAttribute('hidden');
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modalTitle');
    
    // Set up focus trap
    setupFocusTrap(modal);
    
    // Focus on first input
    const firstInput = modal.querySelector('input[type="text"]');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
}

/**
 * Close subscription modal
 */
function closeModal() {
    if (!modal) return;
    
    // Hide modal
    modal.setAttribute('hidden', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.removeAttribute('role');
    modal.removeAttribute('aria-modal');
    modal.removeAttribute('aria-labelledby');
    
    // Remove focus trap
    removeFocusTrap(modal);
    
    // Restore focus to the element that opened the modal
    const returnFocusId = modal.dataset.returnFocus;
    if (returnFocusId) {
        const returnElement = document.getElementById(returnFocusId);
        if (returnElement) {
            returnElement.focus();
        }
    } else if (modal.returnFocusElement && modal.returnFocusElement.focus) {
        modal.returnFocusElement.focus();
        delete modal.returnFocusElement;
    }
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Reset form and clear any validation errors
    if (subscriptionForm) {
        subscriptionForm.reset();
        clearAllFormErrors();
    }
}

/**
 * Set up focus trap for modal accessibility
 * @param {HTMLElement} element - The modal element
 */
function setupFocusTrap(element) {
    const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusableElement = focusableElements[0];
    const lastFocusableElement = focusableElements[focusableElements.length - 1];
    
    function handleKeyDown(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstFocusableElement) {
                    lastFocusableElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastFocusableElement) {
                    firstFocusableElement.focus();
                    e.preventDefault();
                }
            }
        }
    }
    
    element.addEventListener('keydown', handleKeyDown);
    element.focusTrapHandler = handleKeyDown;
}

/**
 * Remove focus trap from modal
 * @param {HTMLElement} element - The modal element
 */
function removeFocusTrap(element) {
    if (element.focusTrapHandler) {
        element.removeEventListener('keydown', element.focusTrapHandler);
        delete element.focusTrapHandler;
    }
}

/**
 * Form handling functionality
 * Handles form validation and submission
 */
function initializeForm() {
    if (subscriptionForm) {
        subscriptionForm.addEventListener('submit', handleFormSubmission);
        
        // Add real-time validation
        const inputs = subscriptionForm.querySelectorAll('input[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', validateInput);
            input.addEventListener('input', clearValidationError);
        });
    }
}

/**
 * Handle form submission
 * @param {Event} event - The form submission event
 */
function handleFormSubmission(event) {
    event.preventDefault();
    
    const formData = new FormData(subscriptionForm);
    const data = Object.fromEntries(formData.entries());
    
    // Validate form data
    if (!validateForm(data)) {
        return;
    }
    
    // Simulate form submission
    submitSubscription(data);
}

/**
 * Validate entire form
 * @param {Object} data - The form data to validate
 * @returns {boolean} - True if form is valid
 */
function validateForm(data) {
    let isValid = true;
    
    // Validate required fields
    const requiredFields = ['name', 'email'];
    requiredFields.forEach(field => {
        if (!data[field] || !data[field].trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Validate email format
    if (data.email && !isValidEmail(data.email)) {
        showFieldError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate individual input field
 * @param {Event} event - The input blur event
 */
function validateInput(event) {
    const input = event.target;
    const value = input.value.trim();
    
    // Clear previous errors
    clearFieldError(input.name);
    
    // Check if required field is empty
    if (input.hasAttribute('required') && !value) {
        showFieldError(input.name, 'This field is required');
        return false;
    }
    
    // Validate email
    if (input.type === 'email' && value && !isValidEmail(value)) {
        showFieldError(input.name, 'Please enter a valid email address');
        return false;
    }
    
    return true;
}

/**
 * Clear validation error on input
 * @param {Event} event - The input event
 */
function clearValidationError(event) {
    const input = event.target;
    clearFieldError(input.name);
}

/**
 * Show field validation error
 * @param {string} fieldName - The name of the field
 * @param {string} message - The error message
 */
function showFieldError(fieldName, message) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    if (!field) return;
    
    // Remove existing error
    clearFieldError(fieldName);
    
    // Create unique error ID
    const errorId = `${fieldName}-error`;
    
    // Add error styling and accessibility attributes
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', errorId);
    
    // Create error message element
    const errorElement = document.createElement('span');
    errorElement.id = errorId;
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    errorElement.setAttribute('role', 'alert');
    errorElement.setAttribute('aria-live', 'polite');
    
    // Insert error message after field
    field.parentNode.appendChild(errorElement);
}

/**
 * Clear field validation error
 * @param {string} fieldName - The name of the field
 */
function clearFieldError(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    if (!field) return;
    
    field.classList.remove('error');
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

/**
 * Clear all form validation errors
 */
function clearAllFormErrors() {
    const fields = subscriptionForm.querySelectorAll('input[required]');
    fields.forEach(field => {
        clearFieldError(field.name);
    });
}

/**
 * Validate email format
 * @param {string} email - The email to validate
 * @returns {boolean} - True if email is valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Submit subscription form (simulated)
 * @param {Object} data - The form data to submit
 */
function submitSubscription(data) {
    // Show loading state
    const submitButton = subscriptionForm.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Subscribing...';
    submitButton.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Show success message
        showSuccessMessage(`Thank you, ${data.name}! Your subscription to ${data.plan} has been processed. Check your email for confirmation.`);
        
        // Reset button
        submitButton.textContent = originalText;
        submitButton.disabled = false;
        
        // Close modal after short delay
        setTimeout(() => {
            closeModal();
        }, 2000);
        
        // Log subscription data (in real app, this would be sent to server)
        console.log('Subscription data:', data);
        
    }, 1500);
}

/**
 * Show success message
 * @param {string} message - The success message to display
 */
function showSuccessMessage(message) {
    // Create success message element
    const successElement = document.createElement('div');
    successElement.className = 'success-message';
    successElement.innerHTML = `
        <div class="success-content">
            <span class="success-icon">✓</span>
            <p>${message}</p>
        </div>
    `;
    
    // Add success styles
    const style = document.createElement('style');
    style.textContent = `
        .success-message {
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--color-accent);
            color: white;
            padding: var(--grid-unit) calc(var(--grid-unit) * 2);
            border-radius: var(--border-radius);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
            z-index: 3000;
            animation: slideInRight 0.3s ease-out;
        }
        
        .success-content {
            display: flex;
            align-items: center;
            gap: var(--grid-unit);
        }
        
        .success-icon {
            font-weight: bold;
            font-size: 1.2rem;
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    
    if (!document.querySelector('#success-styles')) {
        style.id = 'success-styles';
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(successElement);
    
    // Remove after 5 seconds
    setTimeout(() => {
        successElement.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => {
            if (successElement.parentNode) {
                successElement.parentNode.removeChild(successElement);
            }
        }, 300);
    }, 5000);
}

/**
 * Utility function to debounce function calls
 * @param {Function} func - The function to debounce
 * @param {number} wait - The delay in milliseconds
 * @returns {Function} - The debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Add CSS for error states
 */
const errorStyles = document.createElement('style');
errorStyles.textContent = `
    .form-input.error {
        border-color: #EF4444;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    
    .field-error {
        color: #EF4444;
        font-size: 0.875rem;
        margin-top: calc(var(--grid-unit) / 2);
        display: block;
    }
    
    .nav-link.active {
        color: var(--color-primary);
        font-weight: 600;
    }
`;
document.head.appendChild(errorStyles);

// Export functions for potential testing or external use
window.TechBookClub = {
    scrollToSection,
    openModal,
    closeModal,
    toggleMobileMenu
};