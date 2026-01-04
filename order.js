// Pizza Plaza - Order/Checkout JavaScript

// State
let cart = JSON.parse(localStorage.getItem('pizzaCart')) || [];
let promoDiscount = 0;
const DELIVERY_FEE = 40;
const TAX_RATE = 0.10;

// DOM Elements
const orderItems = document.getElementById('orderItems');
const emptyOrder = document.getElementById('emptyOrder');
const successModal = document.getElementById('successModal');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    renderOrderItems();
    setupPaymentOptions();
    setupDeliveryOptions();
    prefillUserData();
});

// Check if user is logged in
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    if (!user) {
        window.location.href = 'login.html';
    }
}

// Prefill user data
function prefillUserData() {
    const user = JSON.parse(localStorage.getItem('pizzaUser'));
    if (user) {
        const nameInput = document.getElementById('deliveryName');
        const phoneInput = document.getElementById('phone');
        if (nameInput) nameInput.value = user.name || '';
        if (phoneInput) phoneInput.value = user.phone || '';
    }
}

// Render Order Items
function renderOrderItems() {
    if (cart.length === 0) {
        if (orderItems) orderItems.classList.add('hidden');
        if (emptyOrder) {
            emptyOrder.classList.remove('hidden');
            emptyOrder.classList.add('block');
        }
        document.getElementById('placeOrderBtn')?.setAttribute('disabled', 'true');
        return;
    }

    if (emptyOrder) emptyOrder.classList.add('hidden');
    if (orderItems) orderItems.classList.remove('hidden');

    orderItems.innerHTML = cart.map(item => `
        <div class="flex items-center gap-3 pb-3 border-b border-gray-700">
            <img src="${item.image}" alt="${item.name}" class="w-14 h-14 object-cover rounded-lg">
            <div class="flex-1">
                <h4 class="font-medium text-sm">${item.name}</h4>
                <p class="text-gray-400 text-xs">Qty: ${item.quantity}</p>
            </div>
            <span class="text-orange-500 font-medium">₹${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    updateOrderTotals();
}

// Update Order Totals
function updateOrderTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal > 500 ? 0 : DELIVERY_FEE;
    const tax = subtotal * TAX_RATE;
    const discount = promoDiscount;
    const total = subtotal + deliveryFee + tax - discount;

    document.getElementById('orderSubtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('orderDelivery').textContent = deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`;
    document.getElementById('orderTax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('orderTotal').textContent = `₹${total.toFixed(2)}`;

    // Show discount if applied
    const discountRow = document.getElementById('discountRow');
    const orderDiscount = document.getElementById('orderDiscount');
    if (discount > 0 && discountRow && orderDiscount) {
        discountRow.classList.remove('hidden');
        discountRow.classList.add('flex');
        orderDiscount.textContent = `-₹${discount.toFixed(2)}`;
    }
}

// Apply Promo Code
function applyPromo() {
    const promoInput = document.getElementById('promoCode');
    const code = promoInput.value.trim().toUpperCase();

    const promoCodes = {
        'PIZZA20': 0.20,
        'WELCOME10': 0.10,
        'SAVE50': 50,
        'FREESHIP': 'freeship'
    };

    if (promoCodes[code]) {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (promoCodes[code] === 'freeship') {
            promoDiscount = DELIVERY_FEE;
            showToast('Free shipping applied!');
        } else if (typeof promoCodes[code] === 'number' && promoCodes[code] < 1) {
            promoDiscount = subtotal * promoCodes[code];
            showToast(`${promoCodes[code] * 100}% discount applied!`);
        } else {
            promoDiscount = promoCodes[code];
            showToast(`₹${promoCodes[code]} discount applied!`);
        }
        
        promoInput.disabled = true;
        promoInput.classList.add('opacity-50');
        updateOrderTotals();
    } else {
        showToast('Invalid promo code', 'error');
    }
}

// Setup Payment Options
function setupPaymentOptions() {
    const paymentOptions = document.querySelectorAll('input[name="payment"]');
    const cardDetails = document.getElementById('cardDetails');

    paymentOptions.forEach(option => {
        option.addEventListener('change', (e) => {
            // Update styling
            document.querySelectorAll('.payment-option').forEach(opt => {
                opt.classList.remove('border-orange-500');
                opt.classList.add('border-gray-700');
            });
            e.target.closest('.payment-option').classList.add('border-orange-500');
            e.target.closest('.payment-option').classList.remove('border-gray-700');

            // Show/hide card details
            if (cardDetails) {
                cardDetails.classList.toggle('hidden', e.target.value !== 'card');
            }
        });
    });

    // Format card number
    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formatted;
        });
    }

    // Format expiry
    const expiry = document.getElementById('expiry');
    if (expiry) {
        expiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2);
            }
            e.target.value = value;
        });
    }
}

// Setup Delivery Options
function setupDeliveryOptions() {
    const deliveryOptions = document.querySelectorAll('input[name="deliveryTime"]');
    const scheduleTime = document.getElementById('scheduleTime');

    deliveryOptions.forEach(option => {
        option.addEventListener('change', (e) => {
            // Update styling
            document.querySelectorAll('.delivery-option').forEach(opt => {
                opt.classList.remove('border-orange-500');
                opt.classList.add('border-gray-700');
            });
            e.target.closest('.delivery-option').classList.add('border-orange-500');
            e.target.closest('.delivery-option').classList.remove('border-gray-700');

            // Show/hide schedule picker
            if (scheduleTime) {
                scheduleTime.classList.toggle('hidden', e.target.value !== 'scheduled');
            }
        });
    });
}

// Place Order
function placeOrder() {
    // Validate form
    const name = document.getElementById('deliveryName')?.value.trim();
    const address = document.getElementById('streetAddress')?.value.trim();
    const city = document.getElementById('city')?.value.trim();
    const zip = document.getElementById('zipCode')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();

    if (!name || !address || !city || !zip || !phone) {
        showToast('Please fill in all delivery details', 'error');
        return;
    }

    // Validate payment
    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value;
    if (paymentMethod === 'card') {
        const cardNumber = document.getElementById('cardNumber')?.value.trim();
        const expiry = document.getElementById('expiry')?.value.trim();
        const cvv = document.getElementById('cvv')?.value.trim();

        if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
            showToast('Please enter a valid card number', 'error');
            return;
        }
        if (!expiry || expiry.length < 5) {
            showToast('Please enter a valid expiry date', 'error');
            return;
        }
        if (!cvv || cvv.length < 3) {
            showToast('Please enter a valid CVV', 'error');
            return;
        }
    }

    // Generate order ID
    const orderId = 'PZ' + Date.now().toString().slice(-6);
    document.getElementById('orderId').textContent = '#' + orderId;

    // Save order to history
    const orders = JSON.parse(localStorage.getItem('pizzaOrders')) || [];
    orders.push({
        id: orderId,
        items: cart,
        total: document.getElementById('orderTotal').textContent,
        address: `${address}, ${city} ${zip}`,
        phone: phone,
        date: new Date().toISOString(),
        status: 'confirmed'
    });
    localStorage.setItem('pizzaOrders', JSON.stringify(orders));

    // Clear cart
    localStorage.removeItem('pizzaCart');
    cart = [];

    // Show success modal
    if (successModal) {
        successModal.classList.remove('hidden');
        successModal.classList.add('flex');
    }
}

// Show Toast
function showToast(message, type = 'success') {
    if (!toast || !toastMessage) return;
    
    toastMessage.textContent = message;
    toast.className = `fixed bottom-8 right-8 px-6 py-3 rounded-lg shadow-lg transition-all duration-300 z-50 flex items-center gap-2 ${type === 'error' ? 'bg-red-500' : 'bg-green-500'} text-white`;
    
    // Show toast
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';

    setTimeout(() => {
        toast.style.transform = 'translateY(20px)';
        toast.style.opacity = '0';
    }, 3000);
}