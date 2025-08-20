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

	function getTokenFromUrl() {
		const urlParams = new URLSearchParams(window.location.search);
		return urlParams.get('token');
	}

	// Auto-fill token from URL if present
	window.addEventListener('DOMContentLoaded', () => {
		const tokenInput = document.getElementById('verification-token');
		const token = getTokenFromUrl();
		if (token && tokenInput) {
			tokenInput.value = token;
		}
	});

	// Email Verification Form
	const verifyEmailForm = document.getElementById('verify-email-form');
	if (verifyEmailForm) {
		verifyEmailForm.addEventListener('submit', async (e) => {
			e.preventDefault();
			
			const token = /** @type {HTMLInputElement} */(document.getElementById('verification-token')).value.trim();
			
			if (!token) {
				show('Please enter the verification token from your email.', 'error');
				return;
			}

			const submitButton = verifyEmailForm.querySelector('button[type="submit"]');
			const originalText = submitButton.textContent;
			
			try {
				// Disable button and show loading state
				submitButton.disabled = true;
				submitButton.textContent = 'Verifying...';

				const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({ token })
				});

				const data = await response.json();

				if (response.ok) {
					show('Email verified successfully!', 'success');
					
					// Clear the form
					verifyEmailForm.reset();
					
					// Redirect to login page after a short delay
					setTimeout(() => {
						show('Redirecting to login page...', 'info');
						window.location.href = 'login.html';
					}, 2000);
				} else {
					show(data.error || 'Failed to verify email. Please try again.', 'error');
				}
			} catch (error) {
				console.error('Email verification error:', error);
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
