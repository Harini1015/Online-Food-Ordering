/* ==================== STATE MANAGEMENT ==================== */
let cart = [];
const DELIVERY_FEE = 248;

/* ==================== DOM ELEMENTS ==================== */
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const searchInput = document.getElementById('searchInput');

/* ==================== MOBILE NAVIGATION ==================== */
function toggleMobileMenu() {
    navMenu.classList.toggle('active');
    mobileToggle.classList.toggle('active');
}

mobileToggle.addEventListener('click', toggleMobileMenu);

// Close menu when a link is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        mobileToggle.classList.remove('active');
    });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar-wrapper') && !e.target.closest('.mobile-toggle')) {
        navMenu.classList.remove('active');
        mobileToggle.classList.remove('active');
    }
});

/* ==================== SMOOTH SCROLLING ==================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

/* ==================== CART FUNCTIONALITY ==================== */
function openCart() {
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

cartBtn.addEventListener('click', openCart);

// Close cart when clicking outside the modal content
cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        closeCart();
    }
});

// Close cart with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCart();
    }
});

/* ==================== ADD TO CART ==================== */
function addToCart(itemName, itemPrice) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === itemName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: itemName,
            price: itemPrice,
            quantity: 1
        });
    }

    updateCart();
    showAddedNotification(itemName);
}

function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    updateCart();
}

function updateCartQuantity(itemName, quantity) {
    const item = cart.find(item => item.name === itemName);
    if (item) {
        item.quantity = Math.max(1, quantity);
    }
    updateCart();
}

function updateCart() {
    updateCartCount();
    renderCartItems();
    calculateCartTotal();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.animation = 'none';
    setTimeout(() => {
        cartCount.style.animation = 'pulse 0.3s ease';
    }, 10);
}

function renderCartItems() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
                <div style="font-size: 12px; color: #999; margin-top: 5px;">
                    Qty: 
                    <input type="number" min="1" value="${item.quantity}" 
                           style="width: 40px; padding: 3px;" 
                           onchange="updateCartQuantity('${item.name}', this.value)">
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.name}')">🗑️</button>
        </div>
    `).join('');
}

function calculateCartTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + DELIVERY_FEE;

    document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    document.getElementById('total').textContent = `₹${total.toLocaleString('en-IN')}`;
}

/* ==================== NOTIFICATIONS ==================== */
function showAddedNotification(itemName) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: linear-gradient(135deg, #2ECC71, #27AE60);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideInRight 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = `✓ ${itemName} added to cart`;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/* ==================== CHECKOUT ==================== */
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + DELIVERY_FEE;
    const itemsList = cart.map(item => `${item.quantity}x ${item.name}`).join(', ');

    alert(
        `Order Summary:\n\n` +
        `Items: ${itemsList}\n\n` +
        `Subtotal: ₹${subtotal.toLocaleString('en-IN')}\n` +
        `Delivery: ₹${DELIVERY_FEE.toLocaleString('en-IN')}\n` +
        `Total: ₹${total.toLocaleString('en-IN')}\n\n` +
        `Proceeding to checkout...`
    );

    // Clear cart after checkout
    cart = [];
    updateCart();
    closeCart();

    // Show success message
    showCheckoutSuccess();
}

function showCheckoutSuccess() {
    const successMsg = document.createElement('div');
    successMsg.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 40px;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        z-index: 3001;
        text-align: center;
        animation: popIn 0.4s ease;
    `;
    successMsg.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 15px;">✓</div>
        <h2 style="color: #2ECC71; margin-bottom: 10px;">Order Placed Successfully!</h2>
        <p style="color: #666; margin-bottom: 20px;">Your order will be delivered in 30-45 minutes</p>
        <button onclick="this.parentElement.remove()" style="
            background: #FF6B6B;
            color: white;
            border: none;
            padding: 10px 30px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
        ">Continue Shopping</button>
    `;
    document.body.appendChild(successMsg);

    setTimeout(() => {
        if (successMsg.parentElement) {
            successMsg.style.animation = 'popOut 0.4s ease';
            setTimeout(() => successMsg.remove(), 400);
        }
    }, 3000);
}

/* ==================== SEARCH FUNCTIONALITY ==================== */
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const menuCards = document.querySelectorAll('.menu-card');

    menuCards.forEach(card => {
        const title = card.querySelector('.card-title').textContent.toLowerCase();
        const description = card.querySelector('.card-description').textContent.toLowerCase();

        if (title.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = '';
            card.style.animation = 'fadeInUp 0.3s ease';
        } else {
            card.style.display = 'none';
        }
    });

    // Show message if no results
    const visibleCards = Array.from(menuCards).filter(card => card.style.display !== 'none');
    if (visibleCards.length === 0 && searchTerm) {
        const noResults = document.createElement('div');
        noResults.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 40px;
            color: #999;
            font-size: 18px;
        `;
        noResults.textContent = `No results found for "${e.target.value}"`;
    }
});

/* ==================== INTERSECTION OBSERVER FOR ANIMATIONS ==================== */
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all cards for animation
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.menu-card, .category-card, .testimonial-card, .offer-card');
    cards.forEach(card => observer.observe(card));
});

/* ==================== KEYBOARD SHORTCUTS ==================== */
document.addEventListener('keydown', (e) => {
    // Press 'C' to open cart
    if (e.key === 'c' || e.key === 'C') {
        if (!cartModal.classList.contains('active')) {
            openCart();
        }
    }

    // Press 'S' to focus search
    if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        searchInput.focus();
    }
});

/* ==================== ANIMATIONS ==================== */
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }

    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    @keyframes popIn {
        from {
            transform: translate(-50%, -50%) scale(0.8);
            opacity: 0;
        }
        to {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
    }

    @keyframes popOut {
        from {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
        to {
            transform: translate(-50%, -50%) scale(0.8);
            opacity: 0;
        }
    }

    /* Smooth transitions for all interactive elements */
    button, a {
        transition: all 0.3s ease;
    }

    input {
        transition: all 0.2s ease;
    }
`;
document.head.appendChild(style);

/* ==================== NAVBAR SCROLL EFFECT ==================== */
let lastScrollTop = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    let scrollTop = window.scrollY;

    // Add shadow to navbar on scroll
    if (scrollTop > 10) {
        navbar.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.2)';
    } else {
        navbar.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
    }

    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

/* ==================== LAZY LOADING IMAGES ==================== */
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

/* ==================== CART PERSISTENCE (Local Storage) ==================== */
function saveCart() {
    localStorage.setItem('cravyoCart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('cravyoCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCart();
    }
}

// Save cart whenever it changes
function addToCartWithPersistence(itemName, itemPrice) {
    addToCart(itemName, itemPrice);
    saveCart();
}

function removeFromCartWithPersistence(itemName) {
    removeFromCart(itemName);
    saveCart();
}

function updateCartQuantityWithPersistence(itemName, quantity) {
    updateCartQuantity(itemName, quantity);
    saveCart();
}

// Override the original functions
window.addToCart = addToCartWithPersistence;
window.removeFromCart = removeFromCartWithPersistence;
window.updateCartQuantity = updateCartQuantityWithPersistence;

// Load cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});

/* ==================== CATEGORY CARD CLICK HANDLER ==================== */
document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
        const categoryName = card.querySelector('.category-overlay h3').textContent;
        searchInput.value = categoryName;
        searchInput.dispatchEvent(new Event('input'));
        document.querySelector('.menu').scrollIntoView({ behavior: 'smooth' });
    });
});

/* ==================== OFFER BUTTON INTERACTIONS ==================== */
document.querySelectorAll('.offer-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const offerCard = btn.closest('.offer-card');
        const offerText = offerCard.querySelector('h3').textContent;

        showNotification(`${offerText} claimed! Discount applied to your order.`, 'success');
    });
});

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = type === 'success' ? '#2ECC71' : '#3498DB';

    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 30px;
        background: ${bgColor};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideInUp 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutDown 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add missing animations
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100px);
            opacity: 0;
        }
    }

    /* Smooth scrollbar */
    * {
        scrollbar-width: thin;
        scrollbar-color: #FF6B6B #EEEEEE;
    }
`;
document.head.appendChild(additionalStyles);

console.log('CRAVYO - Premium Food Delivery loaded successfully! 🍽️');
