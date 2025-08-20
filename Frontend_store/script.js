// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initNavbar();
    initScrollAnimations();
    initProductInteractions();
    initNewsletterForm();
    initSmoothScrolling();
    initParallaxEffects();
});

// Navbar functionality
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const navButtons = document.querySelectorAll('.nav-btn');
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 10px 30px rgba(74, 144, 226, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 10px 30px rgba(74, 144, 226, 0.1)';
        }
    });

    // Button click effects
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Add ripple effect
            createRippleEffect(e);
            
            // Handle specific button actions
            const buttonId = this.id;
            switch(buttonId) {
                case 'shopBtn':
                    smoothScrollTo('.products-section');
                    break;
                case 'loginBtn':
                    window.location.href = 'login.html';
                    break;
                case 'signupBtn':
                    window.location.href = 'signup.html';
                    break;
                case 'cartBtn':
                    window.location.href = 'cart.html';
                    break;
                case 'menuBtn':
                    toggleMobileMenu();
                    break;
            }
        });
    });
}

// Scroll animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.product-card, .section-header, .newsletter-content');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Product interactions
function initProductInteractions() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const image = card.querySelector('.product-image img');
        const overlay = card.querySelector('.product-overlay');
        const viewBtn = card.querySelector('.view-btn');
        
        // Hover effects
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-15px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
        
        // View button click
        if (viewBtn) {
            viewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                showProductModal(card);
            });
        }
        
        // Card click for quick view
        card.addEventListener('click', () => {
            showProductModal(card);
        });
    });
}

// Newsletter form
function initNewsletterForm() {
    const form = document.querySelector('.newsletter-form');
    const emailInput = document.querySelector('.email-input');
    const subscribeBtn = document.querySelector('.subscribe-btn');
    
    // If the newsletter elements are not present on this page, skip wiring
    if (!form || !emailInput || !subscribeBtn) {
        return;
    }
    
    subscribeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        if (validateEmail(email)) {
            showNotification('Thank you for subscribing!', 'success');
            emailInput.value = '';
            // Here you would typically send the email to your backend
        } else {
            showNotification('Please enter a valid email address.', 'error');
        }
    });
    
    // Enter key support
    emailInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            subscribeBtn.click();
        }
    });
}

// Smooth scrolling
function initSmoothScrolling() {
    const ctaButton = document.querySelector('.cta-button');
    
    if (ctaButton) {
        ctaButton.addEventListener('click', () => {
            smoothScrollTo('.products-section');
        });
    }
}

// Parallax effects
function initParallaxEffects() {
    const heroSection = document.querySelector('.hero-section');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        if (heroSection) {
            heroSection.style.transform = `translateY(${rate}px)`;
        }
    });
}

// Utility functions
function smoothScrollTo(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function createRippleEffect(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function showProductModal(productCard) {
    const productName = productCard.querySelector('h3').textContent;
    const productPrice = productCard.querySelector('.price').textContent;
    const productImage = productCard.querySelector('img').src;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'product-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <button class="modal-close">&times;</button>
            <div class="modal-body">
                <div class="modal-image">
                    <img src="${productImage}" alt="${productName}">
                </div>
                <div class="modal-info">
                    <h2>${productName}</h2>
                    <p class="modal-price">${productPrice}</p>
                    <p class="modal-description">This is a beautiful piece from our latest collection. Made with premium materials and designed for comfort and style.</p>
                    <div class="modal-actions">
                        <button class="add-to-cart-btn">Add to Cart</button>
                        <button class="buy-now-btn">Buy Now</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add modal styles
    addModalStyles();
    
    // Show modal with animation
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    const overlay = modal.querySelector('.modal-overlay');
    
    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.remove();
        }, 300);
    };
    
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    
    // Add to cart functionality
    const addToCartBtn = modal.querySelector('.add-to-cart-btn');
    addToCartBtn.addEventListener('click', () => {
        const product = {
            id: generateProductId(productName, productImage),
            name: productName,
            price: parsePrice(productPrice),
            image: productImage,
            quantity: 1
        };
        addItemToCart(product);
        showNotification(`${productName} added to cart!`, 'success');
        closeModal();
    });
    
    // Buy now functionality
    const buyNowBtn = modal.querySelector('.buy-now-btn');
    buyNowBtn.addEventListener('click', () => {
        showNotification(`Redirecting to checkout for ${productName}...`, 'success');
        closeModal();
    });
}

function addModalStyles() {
    if (!document.getElementById('modal-styles')) {
        const style = document.createElement('style');
        style.id = 'modal-styles';
        style.textContent = `
            .product-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 2000;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .product-modal.show {
                opacity: 1;
                visibility: visible;
            }
            
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(5px);
            }
            
            .modal-content {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0.9);
                background: white;
                border-radius: 20px;
                max-width: 800px;
                width: 90%;
                max-height: 90vh;
                overflow: hidden;
                transition: transform 0.3s ease;
            }
            
            .product-modal.show .modal-content {
                transform: translate(-50%, -50%) scale(1);
            }
            
            .modal-close {
                position: absolute;
                top: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.9);
                border: none;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                font-size: 24px;
                cursor: pointer;
                z-index: 10;
                transition: all 0.3s ease;
            }
            
            .modal-close:hover {
                background: white;
                transform: scale(1.1);
            }
            
            .modal-body {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0;
            }
            
            .modal-image img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            
            .modal-info {
                padding: 40px;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }
            
            .modal-info h2 {
                font-size: 2rem;
                margin-bottom: 1rem;
                color: #2c3e50;
            }
            
            .modal-price {
                font-size: 1.5rem;
                color: #4a90e2;
                font-weight: 600;
                margin-bottom: 1rem;
            }
            
            .modal-description {
                color: #7f8c8d;
                line-height: 1.6;
                margin-bottom: 2rem;
            }
            
            .modal-actions {
                display: flex;
                gap: 1rem;
            }
            
            .add-to-cart-btn, .buy-now-btn {
                padding: 12px 24px;
                border: none;
                border-radius: 25px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .add-to-cart-btn {
                background: white;
                color: #4a90e2;
                border: 2px solid #4a90e2;
            }
            
            .buy-now-btn {
                background: linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%);
                color: white;
            }
            
            .add-to-cart-btn:hover, .buy-now-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 20px rgba(74, 144, 226, 0.3);
            }
            
            @media (max-width: 768px) {
                .modal-body {
                    grid-template-columns: 1fr;
                }
                
                .modal-info {
                    padding: 20px;
                }
                
                .modal-actions {
                    flex-direction: column;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function toggleMobileMenu() {
    // Create mobile menu if it doesn't exist
    let mobileMenu = document.querySelector('.mobile-menu');
    
    if (!mobileMenu) {
        mobileMenu = document.createElement('div');
        mobileMenu.className = 'mobile-menu';
        mobileMenu.innerHTML = `
            <div class="mobile-menu-overlay"></div>
            <div class="mobile-menu-content">
                <div class="mobile-menu-header">
                    <h3>Menu</h3>
                    <button class="mobile-menu-close">&times;</button>
                </div>
                <div class="mobile-menu-items">
                    <a href="index.html" class="mobile-menu-item" data-link="home">Home</a>
                    <a href="index.html#products" class="mobile-menu-item" data-link="shop">Shop</a>
                    <a href="cart.html" class="mobile-menu-item" data-link="cart">Cart</a>
                    <a href="login.html" class="mobile-menu-item" data-link="login">Login</a>
                    <a href="signup.html" class="mobile-menu-item" data-link="signup">Sign Up</a>
                    <a href="#" class="mobile-menu-item" data-link="about">About</a>
                    <a href="#" class="mobile-menu-item" data-link="contact">Contact</a>
                </div>
            </div>
        `;
        
        document.body.appendChild(mobileMenu);
        addMobileMenuStyles();
        
        // Close functionality
        const closeBtn = mobileMenu.querySelector('.mobile-menu-close');
        const overlay = mobileMenu.querySelector('.mobile-menu-overlay');
        
        const closeMobileMenu = () => {
            mobileMenu.classList.remove('show');
        };
        
        closeBtn.addEventListener('click', closeMobileMenu);
        overlay.addEventListener('click', closeMobileMenu);
        
        // Menu item clicks
        const menuItems = mobileMenu.querySelectorAll('.mobile-menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                // Let anchors navigate normally; just close menu first
                closeMobileMenu();
            });
        });
    }
    
    mobileMenu.classList.toggle('show');
}

function addMobileMenuStyles() {
    if (!document.getElementById('mobile-menu-styles')) {
        const style = document.createElement('style');
        style.id = 'mobile-menu-styles';
        style.textContent = `
            .mobile-menu {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 1500;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .mobile-menu.show {
                opacity: 1;
                visibility: visible;
            }
            
            .mobile-menu-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(5px);
            }
            
            .mobile-menu-content {
                position: absolute;
                top: 0;
                right: 0;
                width: 300px;
                height: 100%;
                background: white;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                box-shadow: -5px 0 20px rgba(0, 0, 0, 0.1);
            }
            
            .mobile-menu.show .mobile-menu-content {
                transform: translateX(0);
            }
            
            .mobile-menu-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .mobile-menu-header h3 {
                color: #4a90e2;
                margin: 0;
            }
            
            .mobile-menu-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #7f8c8d;
            }
            
            .mobile-menu-items {
                padding: 20px 0;
            }
            
            .mobile-menu-item {
                display: block;
                padding: 15px 20px;
                color: #2c3e50;
                text-decoration: none;
                border-bottom: 1px solid #f0f0f0;
                transition: all 0.3s ease;
            }
            
            .mobile-menu-item:hover {
                background: #f8f9fa;
                color: #4a90e2;
                padding-left: 25px;
            }
        `;
        document.head.appendChild(style);
    }
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Add notification styles if not already added
    if (!document.getElementById('notification-styles')) {
        addNotificationStyles();
    }
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideNotification(notification);
    }, 5000);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        hideNotification(notification);
    });
}

function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        notification.remove();
    }, 300);
}

function addNotificationStyles() {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 3000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        }
        
        .notification.show {
            opacity: 1;
            transform: translateX(0);
        }
        
        .notification-content {
            background: white;
            border-radius: 10px;
            padding: 15px 20px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            gap: 15px;
            min-width: 300px;
        }
        
        .notification-message {
            flex: 1;
            color: #2c3e50;
        }
        
        .notification-close {
            background: none;
            border: none;
            font-size: 20px;
            cursor: pointer;
            color: #7f8c8d;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .notification-close:hover {
            color: #2c3e50;
        }
        
        .notification-success .notification-content {
            border-left: 4px solid #27ae60;
        }
        
        .notification-error .notification-content {
            border-left: 4px solid #e74c3c;
        }
        
        .notification-info .notification-content {
            border-left: 4px solid #3498db;
        }
    `;
    document.head.appendChild(style);
}

// Add ripple effect styles
const rippleStyles = document.createElement('style');
rippleStyles.textContent = `
    .nav-btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyles);

// Performance optimization: Throttle scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Apply throttling to scroll events
window.addEventListener('scroll', throttle(() => {
    // Scroll-based animations can go here
}, 16)); // 60fps

// ============================
// Cart Utilities (localStorage)
// ============================
function getCart() {
    try {
        const raw = localStorage.getItem('rewear_cart');
        return raw ? JSON.parse(raw) : [];
    } catch (_) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem('rewear_cart', JSON.stringify(cart));
}

function addItemToCart(product) {
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += product.quantity || 1;
    } else {
        cart.push({ ...product, quantity: product.quantity || 1 });
    }
    saveCart(cart);
}

function parsePrice(priceText) {
    // Accept formats like "$59.99" or 59.99
    if (typeof priceText === 'number') return priceText;
    const cleaned = String(priceText).replace(/[^0-9.]/g, '');
    const value = parseFloat(cleaned);
    return isNaN(value) ? 0 : value;
}

function generateProductId(name, imageUrl) {
    const base = `${name}|${imageUrl}`.toLowerCase();
    let hash = 0;
    for (let i = 0; i < base.length; i++) {
        hash = ((hash << 5) - hash) + base.charCodeAt(i);
        hash |= 0;
    }
    return `p_${Math.abs(hash)}`;
}
