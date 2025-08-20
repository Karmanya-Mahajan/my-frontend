(function() {
	'use strict';

	const API_BASE_URL = `${window.location.origin}/api`;

	function show(msg, type) {
		if (typeof showNotification === 'function') {
			showNotification(msg, type);
		} else {
			// Fallback notification
			alert(`${type.toUpperCase()}: ${msg}`);
		}
	}

	function validateEmail(email) {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
	}

	// Forgot Password Form
	const forgotPasswordForm = document.getElementById('forgot-password-form');
	if (forgotPasswordForm) {
		forgotPasswordForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			
			const email = /** @type {HTMLInputElement} */(document.getElementById('forgot-email')).value.trim();
			
			if (!validateEmail(email)) {
				show('Please enter a valid email address.', 'error');
				return;
			}

			const submitButton = forgotPasswordForm.querySelector('button[type="submit"]');
			const originalText = submitButton.textContent;
			
			try {
				// Disable button and show loading state
				submitButton.disabled = true;
				submitButton.textContent = 'Sending...';

				const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({ email })
				});

				const data = await response.json();

				if (response.ok) {
					show(data.message || 'Password reset link sent successfully!', 'success');
					
					// Clear the form
					forgotPasswordForm.reset();
					
					// Show additional instructions
					setTimeout(() => {
						show('Please check your email and follow the instructions to reset your password.', 'info');
					}, 1000);
				} else {
					show(data.error || 'Failed to send reset link. Please try again.', 'error');
				}
			} catch (error) {
				console.error('Forgot password error:', error);
				show('Network error. Please check your connection and try again.', 'error');
			} finally {
				// Re-enable button
				submitButton.disabled = false;
				submitButton.textContent = originalText;
			}
		});
	}

	// Check if user is already logged in
	function checkAuthStatus() {
		const token = localStorage.getItem('rewear_token');
		if (token) {
			// User is already logged in, redirect to home
			window.location.href = 'index.html';
		}
	}

	// Check auth status on page load
	checkAuthStatus();
})();
