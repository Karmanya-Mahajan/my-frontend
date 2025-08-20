(function() {
	'use strict';

	const API_BASE_URL = `${window.location.origin}/api`;
	const USER_KEY = 'rewear_user';
	const TOKEN_KEY = 'rewear_token';

	// API helper functions
	async function apiRequest(endpoint, options = {}) {
		const token = localStorage.getItem(TOKEN_KEY);
		
		const config = {
			headers: {
				'Content-Type': 'application/json',
				...options.headers
			},
			...options
		};

		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}

		try {
			const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || 'Request failed');
			}

			return data;
		} catch (error) {
			console.error('API request failed:', error);
			throw error;
		}
	}

	function saveUser(user, token) {
		localStorage.setItem(USER_KEY, JSON.stringify(user));
		if (token) {
			localStorage.setItem(TOKEN_KEY, token);
		}
	}

	function getUser() {
		try {
			const raw = localStorage.getItem(USER_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch (_) {
			return null;
		}
	}

	function getToken() {
		return localStorage.getItem(TOKEN_KEY);
	}

	function clearAuth() {
		localStorage.removeItem(USER_KEY);
		localStorage.removeItem(TOKEN_KEY);
	}

	function isAuthenticated() {
		return !!getToken();
	}

	function validateEmail(email) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
	}

	function show(msg, type) {
		if (typeof showNotification === 'function') {
			showNotification(msg, type);
		} else {
			// Fallback notification
			alert(`${type.toUpperCase()}: ${msg}`);
		}
	}

	// Check authentication status on page load
	async function checkAuthStatus() {
		if (isAuthenticated()) {
			try {
				const data = await apiRequest('/auth/me');
				saveUser(data.user, getToken());
			} catch (error) {
				// Token is invalid, clear auth
				clearAuth();
				if (window.location.pathname.includes('index.html')) {
					window.location.href = 'login.html';
				}
			}
		}
	}

	// LOGIN
	const loginForm = document.getElementById('login-form');
	if (loginForm) {
		loginForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			
			const email = /** @type {HTMLInputElement} */(document.getElementById('login-email')).value.trim();
			const password = /** @type {HTMLInputElement} */(document.getElementById('login-password')).value;
			
			if (!validateEmail(email)) {
				show('Please enter a valid email.', 'error');
				return;
			}
			if (!password) {
				show('Please enter your password.', 'error');
				return;
			}

			try {
				const data = await apiRequest('/auth/login', {
					method: 'POST',
					body: JSON.stringify({ email, password })
				});

				saveUser(data.user, data.token);
				show('Logged in successfully!', 'success');
				
				setTimeout(() => { 
					window.location.href = 'index.html'; 
				}, 600);
			} catch (error) {
				show(error.message || 'Login failed. Please try again.', 'error');
			}
		});
	}

	// SIGNUP
	const signupForm = document.getElementById('signup-form');
	if (signupForm) {
		signupForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			
			const name = /** @type {HTMLInputElement} */(document.getElementById('signup-name')).value.trim();
			const email = /** @type {HTMLInputElement} */(document.getElementById('signup-email')).value.trim();
			const password = /** @type {HTMLInputElement} */(document.getElementById('signup-password')).value;
			
			if (!name) { 
				show('Please enter your name.', 'error'); 
				return; 
			}
			if (!validateEmail(email)) { 
				show('Please enter a valid email.', 'error'); 
				return; 
			}
			if (!password || password.length < 8) { 
				show('Password must be at least 8 characters.', 'error'); 
				return; 
			}

			try {
				const data = await apiRequest('/auth/register', {
					method: 'POST',
					body: JSON.stringify({ name, email, password })
				});

				saveUser(data.user, data.token);
				show('Account created! You can now log in.', 'success');
				
				setTimeout(() => { 
					window.location.href = 'index.html'; 
				}, 800);
			} catch (error) {
				show(error.message || 'Registration failed. Please try again.', 'error');
			}
		});
	}

	// Google OAuth
	const googleButtons = document.querySelectorAll('.btn-outline[data-provider="google"]');
	googleButtons.forEach(button => {
		button.addEventListener('click', () => {
			window.location.href = `${API_BASE_URL}/auth/google`;
		});
	});

	// Apple OAuth (placeholder)
	const appleButtons = document.querySelectorAll('.btn-outline[data-provider="apple"]');
	appleButtons.forEach(button => {
		button.addEventListener('click', () => {
			show('Apple Sign-In is not yet implemented.', 'info');
		});
	});

	// Logout functionality
	async function logout() {
		try {
			await apiRequest('/auth/logout', { method: 'POST' });
		} catch (error) {
			console.error('Logout API call failed:', error);
		} finally {
			clearAuth();
			window.location.href = 'login.html';
		}
	}

	// Wire nav buttons if present
	document.addEventListener('click', (e) => {
		const t = e.target;
		if (!(t instanceof HTMLElement)) return;
		
		if (t.id === 'loginBtn') window.location.href = 'login.html';
		if (t.id === 'signupBtn') window.location.href = 'signup.html';
		if (t.id === 'logoutBtn') logout();
	});

	// Check auth status on page load
	checkAuthStatus();

	// Export functions for use in other scripts
	window.auth = {
		isAuthenticated,
		getUser,
		getToken,
		logout,
		apiRequest
	};
})();

