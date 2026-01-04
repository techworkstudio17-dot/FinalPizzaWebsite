// Pizza Plaza - Main Application JavaScript

// Pizza Menu Data
const pizzaMenu = [
    { id: 1, name: 'Margherita', price: 299, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop', description: 'Fresh mozzarella, tomatoes, basil, and extra virgin olive oil', rating: 4.8, tag: 'Classic', tagColor: 'bg-orange-500' },
    { id: 2, name: 'Pepperoni', price: 349, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop', description: 'Loaded with spicy pepperoni, mozzarella, and tangy tomato sauce', rating: 4.9, tag: 'Best Seller', tagColor: 'bg-red-500' },
    { id: 3, name: 'BBQ Chicken', price: 399, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop', description: 'Grilled chicken, BBQ sauce, red onions, and cilantro', rating: 4.7, tag: 'Popular', tagColor: 'bg-amber-600' },
    { id: 4, name: 'Hawaiian', price: 379, image: 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&h=300&fit=crop', description: 'Ham, pineapple, mozzarella cheese, and tomato sauce', rating: 4.6, tag: 'Tropical', tagColor: 'bg-green-500' },
    { id: 5, name: 'Meat Lovers', price: 449, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop', description: 'Pepperoni, sausage, bacon, ham, and ground beef', rating: 4.9, tag: 'Hearty', tagColor: 'bg-red-600' },
    { id: 6, name: 'Veggie Supreme', price: 349, image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&h=300&fit=crop', description: 'Bell peppers, mushrooms, olives, onions, and tomatoes', rating: 4.7, tag: 'Vegetarian', tagColor: 'bg-emerald-500' },
    { id: 7, name: 'Buffalo Chicken', price: 399, image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400&h=300&fit=crop', description: 'Spicy buffalo chicken, ranch, blue cheese crumbles', rating: 4.8, tag: 'Spicy', tagColor: 'bg-orange-600' },
    { id: 8, name: 'Four Cheese', price: 379, image: 'https://images.unsplash.com/photo-1598023696416-0193a0bcd302?w=400&h=300&fit=crop', description: 'Mozzarella, parmesan, gorgonzola, and ricotta cheese', rating: 4.8, tag: 'Cheesy', tagColor: 'bg-yellow-500' },
    { id: 9, name: 'Supreme', price: 499, image: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=400&h=300&fit=crop', description: 'Pepperoni, sausage, peppers, onions, mushrooms, olives', rating: 5.0, tag: "Chef's Pick", tagColor: 'bg-purple-500' }
];

// Cart State
let cart = JSON.parse(localStorage.getItem('pizzaCart')) || [];
let promoDiscount = 0;

// DOM Elements
const pizzaGrid = document.getElementById('pizza-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItems = document.getElementById('cart-items');
const emptyCart = document.getElementById('empty-cart');
const cartSummary = document.getElementById('cart-summary');
const cartCount = document.getElementById('cart-count');
const loginModal = document.getElementById('login-modal');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderPizzaMenu();
    updateCart();
    checkAuth();
    setupScrollEffects();
});

// Render Pizza Menu
function renderPizzaMenu() {
    if (!pizzaGrid) return;
    
    pizzaGrid.innerHTML = pizzaMenu.map(pizza => `
        <div class="pizza-card bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-orange-500/20">
            <div class="relative overflow-hidden h-48">
                <img src="${pizza.image}" alt="${pizza.name}" class="pizza-image w-full h-full object-cover">
                <div class="absolute top-4 right-4 ${pizza.tagColor} text-white px-3 py-1 rounded-full text-sm font-medium">
                    ${pizza.tag}
                </div>
            </div>
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-xl font-bold">${pizza.name}</h3>
                    <span class="text-orange-500 font-bold text-xl">₹${pizza.price}</span>
                </div>
                <p class="text-gray-400 text-sm mb-4">${pizza.description}</p>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-1 text-yellow-400">
                        <i class="fas fa-star"></i>
                        <span class="text-white text-sm">${pizza.rating}</span>
                    </div>
                    <button onclick="addToCart(${pizza.id})" class="order-btn px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 hover:scale-105 transition-transform">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(pizzaId) {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    if (!user) {
        showLoginModal();
        return;
    }

    const pizza = pizzaMenu.find(p => p.id === pizzaId);
    if (!pizza) return;

    const existingItem = cart.find(item => item.id === pizzaId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...pizza, quantity: 1 });
    }

    saveCart();
    updateCart();
    showToast(`${pizza.name} added to cart!`);
}

// Remove from Cart
function removeFromCart(pizzaId) {
    cart = cart.filter(item => item.id !== pizzaId);
    saveCart();
    updateCart();
}

// Update Quantity
function updateQuantity(pizzaId, change) {
    const item = cart.find(item => item.id === pizzaId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(pizzaId);
    } else {
        saveCart();
        updateCart();
    }
}

// Save Cart to LocalStorage
function saveCart() {
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
}

// Update Cart UI
function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.classList.toggle('hidden', totalItems === 0);
    }

    if (!cartItems || !emptyCart || !cartSummary) return;

    if (cart.length === 0) {
        cartItems.classList.add('hidden');
        cartSummary.classList.add('hidden');
        emptyCart.classList.remove('hidden');
        emptyCart.classList.add('flex');
    } else {
        cartItems.classList.remove('hidden');
        cartSummary.classList.remove('hidden');
        emptyCart.classList.add('hidden');
        emptyCart.classList.remove('flex');

        // Render Cart Items
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item bg-gray-800 rounded-xl p-4 flex gap-4">
                <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg">
                <div class="flex-1">
                    <h4 class="font-medium">${item.name}</h4>
                    <p class="text-orange-500 font-bold">₹${item.price}</p>
                    <div class="flex items-center gap-3 mt-2">
                        <button onclick="updateQuantity(${item.id}, -1)" class="qty-btn w-7 h-7 bg-gray-700 rounded-full flex items-center justify-center text-sm hover:bg-gray-600">
                            <i class="fas fa-minus text-xs"></i>
                        </button>
                        <span class="font-medium">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="qty-btn w-7 h-7 bg-gray-700 rounded-full flex items-center justify-center text-sm hover:bg-gray-600">
                            <i class="fas fa-plus text-xs"></i>
                        </button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-gray-500 hover:text-red-500 transition">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');

        // Calculate Totals
        updateCartTotals();
    }
}

// Update Cart Totals
function updateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal > 500 ? 0 : 40;
    const tax = subtotal * 0.1;
    const discount = promoDiscount;
    const total = subtotal + deliveryFee + tax - discount;

    const subtotalEl = document.getElementById('subtotal');
    const deliveryEl = document.getElementById('delivery-fee');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (deliveryEl) deliveryEl.textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `₹${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `₹${total.toFixed(2)}`;
}

// Toggle Cart
function toggleCart() {
    cartSidebar.classList.toggle('open');
    cartOverlay.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : '';
}

// Close Cart
function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Go to Checkout
function goToCheckout() {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    if (!user) {
        showLoginModal();
        return;
    }
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    window.location.href = 'order.html';
}

// Apply Promo Code
function applyPromoCode() {
    const promoInput = document.getElementById('promo-input');
    const code = promoInput.value.trim().toUpperCase();

    const promoCodes = {
        'PIZZA20': 0.20,
        'WELCOME10': 0.10,
        'SAVE50': 50
    };

    if (promoCodes[code]) {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (typeof promoCodes[code] === 'number' && promoCodes[code] < 1) {
            promoDiscount = subtotal * promoCodes[code];
        } else {
            promoDiscount = promoCodes[code];
        }
        showToast('Promo code applied!');
        updateCartTotals();
    } else {
        showToast('Invalid promo code', 'error');
    }
}

// Show Login Modal
function showLoginModal() {
    if (loginModal) {
        loginModal.classList.remove('hidden');
        loginModal.classList.add('flex');
    }
}

// Close Login Modal
function closeLoginModal() {
    if (loginModal) {
        loginModal.classList.add('hidden');
        loginModal.classList.remove('flex');
    }
}

// Handle Order Now Button
function handleOrderNow() {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    if (!user) {
        showLoginModal();
    } else {
        document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
    }
}

// Check Authentication
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    const userMenu = document.getElementById('user-menu');
    const loginBtn = document.getElementById('login-btn');
    const userName = document.getElementById('user-name');

    if (user) {
        if (userMenu) {
            userMenu.classList.remove('hidden');
            userMenu.classList.add('flex');
        }
        if (loginBtn) loginBtn.classList.add('hidden');
        if (userName) userName.textContent = user.name.split(' ')[0];
    } else {
        if (userMenu) userMenu.classList.add('hidden');
        if (loginBtn) {
            loginBtn.classList.remove('hidden');
        }
    }
}

// Logout
function logout() {
    localStorage.removeItem('pizzaUser');
    cart = [];
    saveCart();
    showToast('Logged out successfully');
    setTimeout(() => {
        window.location.reload();
    }, 1000);
}

// Toggle Mobile Menu
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    mobileMenu.classList.toggle('hidden');
}

// Show Toast
function showToast(message, type = 'success') {
    if (!toast || !toastMessage) return;
    
    toastMessage.textContent = message;
    toast.className = `fixed bottom-8 right-8 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 z-50 flex items-center gap-2 ${type === 'error' ? 'bg-red-500' : 'bg-green-500'} text-white`;
    toast.classList.add('toast-show');

    setTimeout(() => {
        toast.classList.remove('toast-show');
    }, 3000);
}

// Submit Contact Form
function submitContactForm(event) {
    event.preventDefault();
    showToast('Message sent successfully!');
    event.target.reset();
}

// Setup Scroll Effects
function setupScrollEffects() {
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar?.classList.add('navbar-scrolled');
        } else {
            navbar?.classList.remove('navbar-scrolled');
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                // Close mobile menu if open
                document.getElementById('mobile-menu')?.classList.add('hidden');
            }
        });
    });
}