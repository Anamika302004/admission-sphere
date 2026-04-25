// ==================== AUTHENTICATION ====================
class AuthPage {
    constructor() {
        this.form = null;
        this.isSignUp = window.location.pathname.includes('signup');
    }

    init() {
        this.form = document.getElementById(this.isSignUp ? 'signup-form' : 'signin-form');
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        if (this.isSignUp) {
            await this.handleSignUp();
        } else {
            await this.handleSignIn();
        }
    }

    async handleSignUp() {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const terms = document.getElementById('terms').checked;

        // Validation
        if (!this.validateSignUp(name, email, password, confirmPassword, terms)) {
            return;
        }

        const button = this.form.querySelector('button');
        button.classList.add('loading');
        button.disabled = true;

        try {
            // Simulate network request
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Mock successful registration
            localStorage.setItem('user', JSON.stringify({ name, email }));
            Utils.setAuthToken('mock-jwt-token-12345');
            Utils.showAlert('Account created successfully!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            console.error('Sign up error:', error);
            Utils.showAlert('An error occurred. Please try again.', 'error');
        } finally {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    async handleSignIn() {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Validation
        if (!this.validateSignIn(email, password)) {
            return;
        }

        const button = this.form.querySelector('button');
        button.classList.add('loading');
        button.disabled = true;

        try {
            // Simulate network request
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Allow any email/password to login successfully for the mock vanilla frontend
            localStorage.setItem('user', JSON.stringify({ email }));
            Utils.setAuthToken('mock-jwt-token-67890');
            Utils.showAlert('Signed in successfully!', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            console.error('Sign in error:', error);
            Utils.showAlert('An error occurred. Please try again.', 'error');
        } finally {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    validateSignUp(name, email, password, confirmPassword, terms) {
        let isValid = true;

        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

        if (!name) {
            document.getElementById('name-error').textContent = 'Name is required';
            isValid = false;
        }

        if (!this.isValidEmail(email)) {
            document.getElementById('email-error').textContent = 'Please enter a valid email';
            isValid = false;
        }

        if (password.length < 6) {
            document.getElementById('password-error').textContent = 'Password must be at least 6 characters';
            isValid = false;
        }

        if (password !== confirmPassword) {
            document.getElementById('confirm-password-error').textContent = 'Passwords do not match';
            isValid = false;
        }

        if (!terms) {
            Utils.showAlert('Please accept the terms and conditions', 'error');
            isValid = false;
        }

        return isValid;
    }

    validateSignIn(email, password) {
        let isValid = true;

        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');

        if (!this.isValidEmail(email)) {
            document.getElementById('email-error').textContent = 'Please enter a valid email';
            isValid = false;
        }

        if (!password) {
            document.getElementById('password-error').textContent = 'Password is required';
            isValid = false;
        }

        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Initialize
const authPage = new AuthPage();
document.addEventListener('DOMContentLoaded', () => {
    authPage.init();
});
