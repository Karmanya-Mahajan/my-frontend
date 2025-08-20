'use strict';

// Config
const TAX_RATE = 0.08; // 8%
const SHIPPING_FLAT = 6.99; // free over threshold
const FREE_SHIPPING_THRESHOLD = 100;
const CART_STORAGE_KEY = 'rewear_cart';
const PROMO_STORAGE_KEY = 'rewear_promo';

// Utils
function getCart() {
	try {
		const raw = localStorage.getItem(CART_STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch (_) {
		return [];
	}
}

function saveCart(cart) {
	localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getAppliedPromo() {
	try {
		const raw = localStorage.getItem(PROMO_STORAGE_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch (_) {
		return null;
	}
}

function saveAppliedPromo(promo) {
	if (promo) localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(promo));
	else localStorage.removeItem(PROMO_STORAGE_KEY);
}

function formatCurrency(value) {
	return `$${value.toFixed(2)}`;
}

function calcTotals(cart, promo) {
	const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
	const shipping = subtotal === 0 ? 0 : (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT);
	const discount = promo ? Math.min(subtotal * (promo.percentOff / 100), promo.maxOff || Infinity) : 0;
	const taxedBase = Math.max(subtotal - discount, 0);
	const tax = taxedBase * TAX_RATE;
	const total = taxedBase + tax + shipping;
	return { subtotal, shipping, tax, total, discount };
}

function renderCart() {
	const cart = getCart();
	const promo = getAppliedPromo();

	const cartCountEl = document.getElementById('cart-count');
	const itemsContainer = document.getElementById('cart-items-container');
	const emptyCartEl = document.getElementById('empty-cart');
	const subtotalEl = document.getElementById('subtotal');
	const shippingEl = document.getElementById('shipping');
	const taxEl = document.getElementById('tax');
	const totalEl = document.getElementById('total');
	const promoMsgEl = document.getElementById('promo-message');
	const checkoutBtn = document.getElementById('checkout-btn');

	// Count
	const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
	if (cartCountEl) cartCountEl.textContent = String(totalItems);

	// State views
	if (cart.length === 0) {
		if (itemsContainer) itemsContainer.innerHTML = '';
		if (emptyCartEl) emptyCartEl.style.display = 'block';
		if (checkoutBtn) checkoutBtn.disabled = true;
	} else {
		if (emptyCartEl) emptyCartEl.style.display = 'none';
		if (checkoutBtn) checkoutBtn.disabled = false;
		if (itemsContainer) itemsContainer.innerHTML = cart.map(renderCartItemHTML).join('');
	}

	// Totals
	const { subtotal, shipping, tax, total, discount } = calcTotals(cart, promo);
	if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
	if (shippingEl) shippingEl.textContent = formatCurrency(shipping);
	if (taxEl) taxEl.textContent = formatCurrency(tax);
	if (totalEl) totalEl.textContent = formatCurrency(total);

	if (promoMsgEl) {
		if (promo && discount > 0) {
			promoMsgEl.style.color = '#27ae60';
			promoMsgEl.textContent = `Promo applied: -${formatCurrency(discount)} (${promo.code})`;
		} else if (promo && discount === 0) {
			promoMsgEl.style.color = '#e67e22';
			promoMsgEl.textContent = 'Promo applied, but there is no discount on current subtotal.';
		} else {
			promoMsgEl.textContent = '';
		}
	}

	wireItemEvents();
}

function renderCartItemHTML(item) {
	return `
		<div class="cart-item" data-id="${item.id}">
			<div class="cart-item-image">
				<img src="${item.image}" alt="${escapeHtml(item.name)}">
			</div>
			<div class="cart-item-info">
				<h4>${escapeHtml(item.name)}</h4>
				<p>Unit Price: <strong>${formatCurrency(item.price)}</strong></p>
				<p>Item Total: <strong>${formatCurrency(item.price * item.quantity)}</strong></p>
			</div>
			<div class="cart-item-actions">
				<div class="quantity-control">
					<button class="qty-btn" data-action="decrease">−</button>
					<span class="qty-value">${item.quantity}</span>
					<button class="qty-btn" data-action="increase">+</button>
				</div>
				<button class="remove-item-btn" data-action="remove">Remove</button>
			</div>
		</div>
	`;
}

function wireItemEvents() {
	const itemsContainer = document.getElementById('cart-items-container');
	if (!itemsContainer) return;

	itemsContainer.querySelectorAll('.qty-btn').forEach(btn => {
		btn.addEventListener('click', e => {
			const action = btn.getAttribute('data-action');
			const itemEl = btn.closest('.cart-item');
			if (!itemEl) return;
			const id = itemEl.getAttribute('data-id');
			if (!id) return;
			if (action === 'increase') updateQuantity(id, 1);
			if (action === 'decrease') updateQuantity(id, -1);
		});
	});

	itemsContainer.querySelectorAll('[data-action="remove"]').forEach(btn => {
		btn.addEventListener('click', () => {
			const itemEl = btn.closest('.cart-item');
			if (!itemEl) return;
			const id = itemEl.getAttribute('data-id');
			removeItem(id);
		});
	});
}

function updateQuantity(id, delta) {
	const cart = getCart();
	const item = cart.find(i => i.id === id);
	if (!item) return;
	item.quantity = Math.max(1, item.quantity + delta);
	saveCart(cart);
	renderCart();
}

function removeItem(id) {
	let cart = getCart();
	cart = cart.filter(i => i.id !== id);
	saveCart(cart);
	renderCart();
}

function clearCart() {
	saveCart([]);
	saveAppliedPromo(null);
	renderCart();
}

function applyPromoCode() {
	const input = document.getElementById('promo-code');
	const msg = document.getElementById('promo-message');
	if (!input) return;
	const code = input.value.trim().toUpperCase();
	if (!code) {
		if (msg) msg.textContent = 'Enter a promo code.';
		return;
	}
	// Demo promos
	const promos = {
		'SAVE10': { code: 'SAVE10', percentOff: 10 },
		'SAVE20': { code: 'SAVE20', percentOff: 20, maxOff: 30 },
		'FREESHIP': { code: 'FREESHIP', percentOff: 0, freeShipping: true }
	};
	const promo = promos[code];
	if (!promo) {
		if (msg) {
			msg.style.color = '#e74c3c';
			msg.textContent = 'Invalid promo code.';
		}
		return;
	}
	saveAppliedPromo(promo);
	renderCart();
}

function proceedToCheckout() {
	// Redirect to payment page (to be implemented)
	window.location.href = 'payment.html';
}

function escapeHtml(str) {
	return String(str).replace(/[&<>"]+/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[s]));
}

// Expose global functions used by inline handlers
window.clearCart = clearCart;
window.applyPromoCode = applyPromoCode;
window.proceedToCheckout = proceedToCheckout;

// Initialize
window.addEventListener('DOMContentLoaded', () => {
	renderCart();
});
