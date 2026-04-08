/**
 * MindCare Pro - Mental Health Support System
 * Frontend Authentication & Login Module
 * Professional therapeutic conversation platform
 */

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const config = {
    apiBaseUrl: API_BASE_URL,
    tokenStorage: 'authToken',
    userStorage: 'currentUser',
};

// DOM Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const signupModal = document.getElementById('signupModal');
const signupLink = document.getElementById('signupLink');
const closeSignup = document.getElementById('closeSignup');
const togglePassword = document.getElementById('togglePassword');
const errorBanner = document.getElementById('errorBanner');
const successBanner = document.getElementById('successBanner');
const loginBtn = document.getElementById('loginBtn');

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Show error message
 */
function showError(message, fieldId = null) {
    if (fieldId) {
        const errorElement = document.getElementById(fieldId);
        if (errorElement) {
            errorElement.textContent = message;
        }
    } else {
        errorBanner.textContent = message;
        errorBanner.classList.add('show');
        setTimeout(() => errorBanner.classList.remove('show'), 5000);
    }
}

/**
 * Show success message
 */
function showSuccess(message) {
    successBanner.textContent = message;
    successBanner.classList.add('show');
    setTimeout(() => successBanner.classList.remove('show'), 4000);
}

/**
 * Clear all error messages
 */
function clearErrors() {
    errorBanner.classList.remove('show');
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    successBanner.classList.remove('show');
}

/**
 * Email validation
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Password validation
 */
function isValidPassword(password) {
    return password.length >= 8;
}

/**
 * Set loading state on button
 */
function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

/**
 * Store authentication token
 */
function storeAuthToken(token, user) {
    localStorage.setItem(config.tokenStorage, token);
    localStorage.setItem(config.userStorage, JSON.stringify(user));
}

/**
 * Get stored authentication token
 */
function getAuthToken() {
    return localStorage.getItem(config.tokenStorage);
}

/**
 * Get stored user data
 */
function getStoredUser() {
    const user = localStorage.getItem(config.userStorage);
    return user ? JSON.parse(user) : null;
}

/**
 * Clear authentication
 */
function clearAuth() {
    localStorage.removeItem(config.tokenStorage);
    localStorage.removeItem(config.userStorage);
}

/**
 * Check if user is already logged in
 */
function checkAuthStatus() {
    const token = getAuthToken();
    const user = getStoredUser();

    if (token && user) {
        console.log('User already logged in:', user);
        redirectToDashboard(user);
    }
}

/**
 * Redirect to appropriate dashboard based on role
 */
function redirectToDashboard(user) {
    if (user.role === 'patient') {
        window.location.href = 'mind-free-theme.html';
        return;
    }
    const dashboardMap = {
        therapist: '/dashboard/therapist',
        admin: '/dashboard/admin'
    };
    const dashboardUrl = dashboardMap[user.role] || '/dashboard';
    window.location.href = dashboardUrl;
}

/**
 * Make API call with authentication
 */
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        }
    };

    // Add token to headers if available
    const token = getAuthToken();
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }

    // Add request body
    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `API Error: ${response.status}`);
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ============================================
// LOGIN FUNCTIONALITY
// ============================================

/**
 * Handle login form submission
 */
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    // Get form values
    const role = document.getElementById('role').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;

    // Validation
    let isValid = true;

    if (!role) {
        showError('Please select your role', 'roleError');
        isValid = false;
    }

    if (!email) {
        showError('Email is required', 'emailError');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showError('Please enter a valid email address', 'emailError');
        isValid = false;
    }

    if (!password) {
        showError('Password is required', 'passwordError');
        isValid = false;
    }

    if (!isValid) return;

    // Attempt login
    setButtonLoading(loginBtn, true);

    try {
        const response = await apiCall('/auth/login', 'POST', {
            role,
            email,
            password,
        });

        if (response.success) {
            showSuccess('Login successful! Redirecting...');
            
            // Store auth data
            storeAuthToken(response.token, {
                id: response.user.id,
                email: response.user.email,
                fullName: response.user.fullName,
                role: response.user.role,
                avatar: response.user.avatar,
            });

            // Redirect after brief delay
            setTimeout(() => {
                redirectToDashboard(response.user);
            }, 1500);
        }
    } catch (error) {
        showError(error.message || 'Login failed. Please try again.');
        console.error('Login error:', error);
    } finally {
        setButtonLoading(loginBtn, false);
    }
});

// ============================================
// PASSWORD VISIBILITY TOGGLE
// ============================================

togglePassword.addEventListener('click', (e) => {
    e.preventDefault();
    const passwordInput = document.getElementById('password');
    const isPassword = passwordInput.type === 'password';
    
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePassword.classList.toggle('active');
});

// ============================================
// SIGNUP MODAL
// ============================================

signupLink.addEventListener('click', (e) => {
    e.preventDefault();
    signupModal.classList.add('show');
});

closeSignup.addEventListener('click', () => {
    signupModal.classList.remove('show');
});

signupModal.addEventListener('click', (e) => {
    if (e.target === signupModal) {
        signupModal.classList.remove('show');
    }
});

/**
 * Handle signup form submission
 */
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    // Get form values
    const signupRole = document.getElementById('signupRole').value;
    const fullname = document.getElementById('fullname').value;
    const signupEmail = document.getElementById('signupEmail').value;
    const signupPassword = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const termsAccepted = document.querySelector('input[name="terms"]').checked;

    // Validation
    let isValid = true;
    const signupError = document.getElementById('signupError');

    if (!signupRole) {
        showError('Please select account type');
        isValid = false;
    }

    if (!fullname || fullname.length < 3) {
        showError('Full name must be at least 3 characters');
        isValid = false;
    }

    if (!signupEmail || !isValidEmail(signupEmail)) {
        showError('Please enter a valid email address');
        isValid = false;
    }

    if (!signupPassword || !isValidPassword(signupPassword)) {
        showError('Password must be at least 8 characters');
        isValid = false;
    }

    if (signupPassword !== confirmPassword) {
        showError('Passwords do not match');
        isValid = false;
    }

    if (!termsAccepted) {
        showError('Please accept the Terms of Service');
        isValid = false;
    }

    if (!isValid) return;

    // Attempt signup
    const signupBtn = signupForm.querySelector('button[type="submit"]');
    setButtonLoading(signupBtn, true);

    try {
        const response = await apiCall('/auth/signup', 'POST', {
            role: signupRole,
            fullName: fullname,
            email: signupEmail,
            password: signupPassword,
        });

        if (response.success) {
            showSuccess('Account created successfully! Logging you in...');
            
            // Store auth data
            storeAuthToken(response.token, {
                id: response.user.id,
                email: response.user.email,
                fullName: response.user.fullName,
                role: response.user.role,
            });

            // Close modal and redirect
            setTimeout(() => {
                signupModal.classList.remove('show');
                if (response.user.role === 'patient') {
                    window.location.href = 'mind-free-theme.html';
                } else {
                    redirectToDashboard(response.user);
                }
            }, 1500);
        }
    } catch (error) {
        showError(error.message || 'Signup failed. Please try again.');
        console.error('Signup error:', error);
    } finally {
        setButtonLoading(signupBtn, false);
    }
});

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    checkAuthStatus();

    // Real-time email validation
    const emailInput = document.getElementById('email');
    emailInput.addEventListener('change', () => {
        if (emailInput.value) {
            if (!isValidEmail(emailInput.value)) {
                showError('Please enter a valid email address', 'emailError');
            } else {
                document.getElementById('emailError').textContent = '';
            }
        }
    });

    // Real-time password validation
    const passwordInput = document.getElementById('password');
    passwordInput.addEventListener('input', () => {
        if (passwordInput.value && !isValidPassword(passwordInput.value)) {
            showError('Password must be at least 8 characters', 'passwordError');
        } else {
            document.getElementById('passwordError').textContent = '';
        }
    });

    console.log('MindCare Pro - Login Module Initialized');
});

// ============================================
// DEMO MODE - For testing without backend
// ============================================

window.demoLogin = function(role = 'patient') {
    clearErrors();
    setButtonLoading(loginBtn, true);

    setTimeout(() => {
        const demoUser = {
            id: '1',
            email: `demo-${role}@mindcare.com`,
            fullName: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
            role: role,
            avatar: 'https://via.placeholder.com/150',
        };

        storeAuthToken('demo-token-' + Date.now(), demoUser);
        showSuccess(`Demo login as ${role}!`);
        
        setTimeout(() => {
            redirectToDashboard(demoUser);
        }, 1000);

        setButtonLoading(loginBtn, false);
    }, 1000);
};

// Helper for testing
window.logout = function() {
    clearAuth();
    window.location.reload();
};

console.log('Login system ready. For demo: demoLogin("patient"), demoLogin("therapist"), demoLogin("admin")');
