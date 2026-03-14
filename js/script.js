let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentSlide = 0;
let slideInterval;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    initSlider();
    checkAuth();
    setupScrollEffect();
    setupShowMore();
});

// Add to Cart
function addToCart(name, price, buttonElement) {
    const productDiv = buttonElement.closest('.product');
    const imageElement = productDiv.querySelector('.product-image img');
    const imageUrl = imageElement ? imageElement.src : '';
    
    let existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1,
            image: imageUrl
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Animate the button
    buttonElement.style.transform = 'scale(0.9)';
    setTimeout(() => {
        buttonElement.style.transform = '';
    }, 200);
    
    showNotification(`${name} added to cart!`, 'success');
    
    // Update cart sidebar if open
    if (document.getElementById('cartSidebar').classList.contains('active')) {
        renderCart();
    }
}

// Update Cart Count
function updateCartCount() {
    const cartCounts = document.querySelectorAll('#cartCount');
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    cartCounts.forEach(el => {
        el.textContent = totalItems;
    });
}

// Render Cart
function renderCart() {
    const cartContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (cartTotal) cartTotal.textContent = '₹0';
        return;
    }
    
    let total = 0;
    cartContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = (item.price || 0) * (item.quantity || 1);
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">₹${item.price}</div>
                <div class="cart-item-actions">
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity || 1}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                    <i class="fas fa-trash cart-item-remove" onclick="removeFromCart(${index})"></i>
                </div>
            </div>
        `;
        
        cartContainer.appendChild(cartItem);
    });
    
    if (cartTotal) cartTotal.textContent = `₹${total}`;
}

// Change Quantity
function changeQuantity(index, delta) {
    if (!cart[index]) return;
    
    const newQuantity = (cart[index].quantity || 1) + delta;
    
    if (newQuantity > 0) {
        cart[index].quantity = newQuantity;
    } else {
        cart.splice(index, 1);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

// Remove from Cart
function removeFromCart(index) {
    if (!cart[index]) return;
    
    const itemName = cart[index].name;
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
    showNotification(`${itemName} removed from cart`, 'success');
}

// Image Slider
function initSlider() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    
    // Create dots
    const dotsContainer = document.querySelector('.slider-dots');
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.className = `dot ${index === 0 ? 'active' : ''}`;
            dot.onclick = () => goToSlide(index);
            dotsContainer.appendChild(dot);
        });
    }
    
    startSlideInterval();
}

function changeSlide(direction) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    if (slides.length === 0) return;
    
    slides[currentSlide].classList.remove('active');
    if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    
    resetSlideInterval();
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    if (slides.length === 0) return;
    
    slides[currentSlide].classList.remove('active');
    if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    
    resetSlideInterval();
}

function startSlideInterval() {
    slideInterval = setInterval(() => changeSlide(1), 5000);
}

function resetSlideInterval() {
    clearInterval(slideInterval);
    startSlideInterval();
}


// Scroll Effect for Header
function setupScrollEffect() {
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// Toggle Menu
function toggleMenu() {
    document.getElementById('navMenu').classList.toggle('active');
}

// Cart Sidebar
function openCart(event) {
    event.preventDefault();
    renderCart();
    document.getElementById('cartSidebar').classList.add('active');
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
}

// Orders Sidebar
function openOrders(event) {
    event.preventDefault();
    
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    renderOrderHistory();
    document.getElementById('ordersSidebar').classList.add('active');
}

function closeOrders() {
    document.getElementById('ordersSidebar').classList.remove('active');
}

// Profile Sidebar
function openProfile(event) {
    event.preventDefault();
    
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    renderProfile();
    document.getElementById('profileSidebar').classList.add('active');
}

function closeProfile() {
    document.getElementById('profileSidebar').classList.remove('active');
}

// Render Profile
function renderProfile() {
    const profileContent = document.getElementById('profileContent');
    
    if (!currentUser) {
        profileContent.innerHTML = '<p class="empty-state">Please login to view profile</p>';
        return;
    }
    
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const userOrders = orders.filter(o => o.userId === currentUser.id);
    
    profileContent.innerHTML = `
        <div class="profile-info">
            <div class="profile-avatar">
                <i class="fas fa-user-circle"></i>
            </div>
            <h3>${currentUser.name}</h3>
            <p>${currentUser.email}</p>
            
            <div class="profile-stats">
                <div class="stat">
                    <span class="stat-value">${cart.length}</span>
                    <span class="stat-label">Cart Items</span>
                </div>
                <div class="stat">
                    <span class="stat-value">${userOrders.length}</span>
                    <span class="stat-label">Orders</span>
                </div>
            </div>
            
            <button class="btn btn-outline" onclick="editProfile()">Edit Profile</button>
            <button class="btn btn-outline" onclick="logout()">Logout</button>
        </div>
    `;
}

// Auth Modal
function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
}

function switchAuthTab(tab) {
    const tabs = document.querySelectorAll('.tab-btn');
    const forms = document.querySelectorAll('.auth-form');
    
    tabs.forEach(t => t.classList.remove('active'));
    forms.forEach(f => f.classList.remove('active'));
    
    if (tab === 'login') {
        tabs[0].classList.add('active');
        document.getElementById('loginForm').classList.add('active');
    } else {
        tabs[1].classList.add('active');
        document.getElementById('registerForm').classList.add('active');
    }
}

// User Registration
function registerUser(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match!', 'error');
        return;
    }
    
    // Simple validation
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Check if user exists
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
        showNotification('Email already registered!', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password // In real app, hash this
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Log user in
    currentUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    closeAuthModal();
    showNotification('Registration successful!', 'success');
    updateAuthUI();
}

// User Login
function loginUser(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = {
            id: user.id,
            name: user.name,
            email: user.email
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        closeAuthModal();
        showNotification('Login successful!', 'success');
        updateAuthUI();
    } else {
        showNotification('Invalid email or password!', 'error');
    }
}

// Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    showNotification('Logged out successfully', 'success');
    updateAuthUI();
    closeProfile();
}

// Update Auth UI
function updateAuthUI() {
    const profileLink = document.getElementById('profileLink');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        if (profileLink) profileLink.querySelector('i').className = 'fas fa-user-check';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    } else {
        if (profileLink) profileLink.querySelector('i').className = 'fas fa-user';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

// Check Auth Status
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    
    if (user) {
        currentUser = JSON.parse(user);
        updateAuthUI();
    }
}

// Checkout Modal
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    renderCheckout();
    document.getElementById('checkoutModal').classList.add('active');
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('active');
}

// Render Checkout
function renderCheckout() {
    const itemsContainer = document.getElementById('checkoutItems');
    const totalElement = document.getElementById('checkoutTotal');
    
    if (!itemsContainer) return;
    
    let total = 0;
    itemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const itemTotal = (item.price || 0) * (item.quantity || 1);
        total += itemTotal;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'checkout-item';
        itemDiv.innerHTML = `
            <span>${item.name} x ${item.quantity || 1}</span>
            <span>₹${itemTotal}</span>
        `;
        
        itemsContainer.appendChild(itemDiv);
    });
    
    if (totalElement) totalElement.textContent = `₹${total}`;
    
    // Pre-fill user data if available
    if (currentUser) {
        document.getElementById('checkoutName').value = currentUser.name || '';
        document.getElementById('checkoutEmail').value = currentUser.email || '';
    }
}

// Place Order
function placeOrder(event) {
    event.preventDefault();
    
    const name = document.getElementById('checkoutName').value;
    const phone = document.getElementById('checkoutPhone').value;
    const email = document.getElementById('checkoutEmail').value;
    const address = document.getElementById('checkoutAddress').value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    const total = cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    
    const order = {
        id: 'FH' + Date.now() + Math.floor(Math.random() * 1000),
        userId: currentUser?.id,
        items: cart,
        total: total,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        customerAddress: address,
        paymentMethod: paymentMethod,
        status: 'Confirmed',
        date: new Date().toISOString()
    };
    
    // Save order
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Show success
    closeCheckoutModal();
    showOrderSuccess(order);
}

// Show Order Success
function showOrderSuccess(order) {
    document.getElementById('successOrderId').textContent = order.id;
    document.getElementById('successOrderTotal').textContent = `₹${order.total}`;
    document.getElementById('successModal').classList.add('active');
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
}

// Render Order History
function renderOrderHistory() {
    const container = document.getElementById('orderHistory');
    
    if (!container) return;
    
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const userOrders = orders.filter(o => o.userId === currentUser?.id);
    
    if (userOrders.length === 0) {
        container.innerHTML = '<p class="empty-state">No orders yet</p>';
        return;
    }
    
    container.innerHTML = '';
    
    userOrders.reverse().forEach(order => {
        const orderDiv = document.createElement('div');
        orderDiv.className = 'order-item';
        orderDiv.innerHTML = `
            <div class="order-header">
                <span class="order-id">Order #${order.id}</span>
                <span class="order-status">${order.status}</span>
            </div>
            <div class="order-details">
                <p>Items: ${order.items.length}</p>
                <p>Total: ₹${order.total}</p>
                <p>Date: ${new Date(order.date).toLocaleDateString()}</p>
                <p>Payment: ${order.paymentMethod.toUpperCase()}</p>
            </div>
        `;
        
        container.appendChild(orderDiv);
    });
}

// Show More / Show Less
function setupShowMore() {
    const showMoreBtn = document.getElementById('showMoreBtn');
    if (!showMoreBtn) return;
    
    const products = document.querySelectorAll('.product');
    const initialShow = 8;
    
    // Hide products beyond initialShow
    products.forEach((product, index) => {
        if (index >= initialShow) {
            product.style.display = 'none';
        }
    });
    
    showMoreBtn.addEventListener('click', function() {
        const hiddenProducts = Array.from(products).filter(p => p.style.display === 'none');
        
        if (hiddenProducts.length > 0) {
            // Show all products
            products.forEach(p => p.style.display = 'block');
            this.textContent = 'Show Less';
        } else {
            // Hide products beyond initialShow
            products.forEach((p, index) => {
                if (index >= initialShow) {
                    p.style.display = 'none';
                }
            });
            this.textContent = 'Show More';
            
            // Scroll to products section
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Search Products
document.getElementById('searchInput')?.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const products = document.querySelectorAll('.product');
    
    products.forEach(product => {
        const title = product.querySelector('h3')?.textContent.toLowerCase() || '';
        if (title.includes(searchTerm)) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
});

// Category Filter
document.getElementById('categoryFilter')?.addEventListener('change', function(e) {
    const category = e.target.value;
    const products = document.querySelectorAll('.product');
    
    products.forEach(product => {
        if (category === 'all' || product.dataset.category === category) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
});

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Edit Profile
function editProfile() {
    showNotification('Profile edit feature coming soon!', 'info');
}


