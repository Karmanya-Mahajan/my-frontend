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

	function validatePassword(password) {
		return password.length >= 8;
	}

	function getTokenFromUrl() {
		const urlParams = new URLSearchParams(window.location.search);
		return urlParams.get('token');
	}

	// Auto-fill token from URL if present
	window.addEventListener('DOMContentLoaded', () => {
		const tokenInput = document.getElementById('reset-token');
		const token = getTokenFromUrl();
		if (token && tokenInput) {
			tokenInput.value = token;
		}
	});

	// Reset Password Form
	const resetPasswordForm = document.getElementById('reset-password-form');
	if (resetPasswordForm) {
		resetPasswordForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			
			const token = /** @type {HTMLInputElement} */(document.getElementById('reset-token')).value.trim();
			const newPassword = /** @type {HTMLInputElement} */(document.getElementById('new-password')).value;
			const confirmPassword = /** @type {HTMLInputElement} */(document.getElementById('confirm-password')).value;
			
			// Validation
			if (!token) {
				show('Please enter the reset token from your email.', 'error');
				return;
			}

			if (!validatePassword(newPassword)) {
				show('Password must be at least 8 characters long.', 'error');
				return;
			}

			if (newPassword !== confirmPassword) {
				show('Passwords do not match.', 'error');
				return;
			}

			const submitButton = resetPasswordForm.querySelector('button[type="submit"]');
			const originalText = submitButton.textContent;
			
			try {
				// Disable button and show loading state
				submitButton.disabled = true;
				submitButton.textContent = 'Resetting...';

				const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({ token, password: newPassword })
				});

				const data = await response.json();

				if (response.ok) {
					show('Password reset successfully!', 'success');
					
					// Clear the form
					resetPasswordForm.reset();
					
					// Redirect to login page after a short delay
					setTimeout(() => {
						show('Redirecting to login page...', 'info');
						window.location.href = 'login.html';
					}, 2000);
				} else {
					show(data.error || 'Failed to reset password. Please try again.', 'error');
				}
			} catch (error) {
				console.error('Reset password error:', error);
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
