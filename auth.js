// Pizza Plaza - Authentication JavaScript

// DOM Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
const eyeIcon = document.getElementById('eyeIcon');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const toast = document.getElementById('toast');

// Toggle Password Visibility
if (togglePassword && passwordInput && eyeIcon) {
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        eyeIcon.className = type === 'text' ? 'fas fa-eye-slash' : 'fas fa-eye';
    });
}

// Login Form Handler
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked;

        // Get stored users
        const users = JSON.parse(localStorage.getItem('pizzaUsers')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Login successful
            localStorage.setItem('pizzaUser', JSON.stringify({
                name: user.name,
                email: user.email,
                phone: user.phone
            }));

            showToast('Welcome back! Redirecting...');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            // Check if email exists with wrong password
            const emailExists = users.find(u => u.email === email);
            if (emailExists) {
                showError('Incorrect password. Please try again.');
            } else {
                showError('No account found with this email. Please sign up.');
            }
        }
    });
}

// Signup Form Handler
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;

        // Validation
        if (!fullName || !email || !phone || !password || !confirmPassword) {
            showError('Please fill in all fields.');
            return;
        }

        if (password !== confirmPassword) {
            showError('Passwords do not match.');
            return;
        }

        if (password.length < 6) {
            showError('Password must be at least 6 characters.');
            return;
        }

        if (!terms) {
            showError('Please accept the Terms of Service.');
            return;
        }

        // Check if email already exists
        const users = JSON.parse(localStorage.getItem('pizzaUsers')) || [];
        if (users.find(u => u.email === email)) {
            showError('An account with this email already exists.');
            return;
        }

        // Create new user
        const newUser = {
            name: fullName,
            email: email,
            phone: phone,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('pizzaUsers', JSON.stringify(users));

        // Auto login
        localStorage.setItem('pizzaUser', JSON.stringify({
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone
        }));

        showToast('Account created successfully!');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    });
}

// Show Error Message
function showError(message) {
    if (errorMessage && errorText) {
        errorText.textContent = message;
        errorMessage.classList.remove('hidden');
        
        // Shake animation
        errorMessage.classList.add('animate-shake');
        setTimeout(() => {
            errorMessage.classList.remove('animate-shake');
        }, 500);
    }
}

// Hide Error Message
function hideError() {
    if (errorMessage) {
        errorMessage.classList.add('hidden');
    }
}

// Show Toast
function showToast(message) {
    if (toast) {
        toast.classList.remove('translate-x-full');
        const toastMessage = document.getElementById('toast-message');
        if (toastMessage) {
            toastMessage.textContent = message;
        }
        
        setTimeout(() => {
            toast.classList.add('translate-x-full');
        }, 3000);
    }
}

// Clear error on input
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', hideError);
});

// Add CSS for shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    .animate-shake {
        animation: shake 0.3s ease-in-out;
    }
`;
document.head.appendChild(style);