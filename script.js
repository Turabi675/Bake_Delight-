// default products with chocolate-focused dummy data
const defaultProducts = [
    { id: 1, name: "Death by Chocolate Cake", category: "Cakes", price: 55.00, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500", bestSeller: true, hidden: false },
    { id: 2, name: "Molten Lava Cupcakes", category: "Cakes", price: 25.00, image: "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?w=500", bestSeller: true, hidden: false },
    { id: 3, name: "Double Chunk Cookies", category: "Cookies", price: 18.00, image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500", bestSeller: true, hidden: false },
    { id: 4, name: "Chocolate Croissants", category: "Pastries", price: 24.00, image: "https://images.unsplash.com/photo-1623366302587-b25fef55712e?w=500", bestSeller: true, hidden: false },
    { id: 5, name: "Dark Truffle Cake", category: "Cakes", price: 60.00, image: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=500", bestSeller: false, hidden: false },
    { id: 6, name: "Fudge Brownie Cookies", category: "Cookies", price: 20.00, image: "https://images.unsplash.com/photo-1590080875515-8a3a1dc5735e?w=500", bestSeller: false, hidden: false },
    { id: 7, name: "Hazelnut Eclair", category: "Pastries", price: 28.00, image: "https://images.unsplash.com/photo-1612201142855-7873bc1661b4?w=500", bestSeller: false, hidden: false },
    { id: 8, name: "Caramel Drip Cake", category: "Cakes", price: 50.00, image: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=500", bestSeller: false, hidden: false }
];

// Product Management
function getProducts() {
    let products = localStorage.getItem('bakeDelightProducts_v2'); // renamed key to force reload of new products
    if (!products) {
        localStorage.setItem('bakeDelightProducts_v2', JSON.stringify(defaultProducts));
        return defaultProducts;
    }
    return JSON.parse(products);
}

function saveProducts(products) {
    localStorage.setItem('bakeDelightProducts_v2', JSON.stringify(products));
}

// Cart Management
let cart = JSON.parse(localStorage.getItem('bakeDelightCart_v2')) || [];

function saveCart() {
    localStorage.setItem('bakeDelightCart_v2', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const countElements = document.querySelectorAll('.cart-count');
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    countElements.forEach(el => {
        el.textContent = totalCount;
    });
}

function addToCart(productIdOrName, price, image) {
    let product;
    
    if (typeof productIdOrName === 'number') {
        const products = getProducts();
        product = products.find(p => p.id === productIdOrName);
    } else {
        // Handle manual addition (for the new fixed portions)
        product = {
            id: 'manual-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            name: productIdOrName,
            price: price,
            image: image,
            quantity: 1
        };
    }

    if (!product) return;

    const existingItem = cart.find(item => item.name === product.name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        if (typeof productIdOrName === 'number') {
            cart.push({ ...product, quantity: 1 });
        } else {
            cart.push(product);
        }
    }
    saveCart();
    
    // Smooth notification instead of alert
    showNotification(`${product.name} added to cart!`);
}

function showNotification(message) {
    const note = document.createElement('div');
    note.className = 'cart-notification';
    note.textContent = message;
    document.body.appendChild(note);
    setTimeout(() => note.classList.add('show'), 100);
    setTimeout(() => {
        note.classList.remove('show');
        setTimeout(() => note.remove(), 500);
    }, 3000);
}

function updateQuantity(productId, change) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        saveCart();
    }
}

// UI Rendering
function renderProducts(containerId, filter = 'All', onlyBestSellers = false) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const products = getProducts();
    container.innerHTML = '';
    
    let filteredProducts = products.filter(p => !p.hidden);
    
    if (onlyBestSellers) {
        filteredProducts = filteredProducts.filter(p => p.bestSeller).slice(0, 4);
    } else if (filter !== 'All') {
        filteredProducts = filteredProducts.filter(p => p.category === filter);
    }

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="btn btn-secondary" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Cart Modal Logic
const cartModal = document.getElementById('cartModal');
const closeCartBtn = document.getElementById('closeCart');

function openCart() {
    if (cartModal) {
        cartModal.style.display = 'flex';
        renderCartItems();
        setMinDateTime();
    }
}

function closeCart() {
    if (cartModal) {
        cartModal.style.display = 'none';
    }
}

if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeCart);
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === cartModal) {
        closeCart();
    }
});

function renderCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');
    if (!cartItemsContainer || !cartTotalElement) return;

    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        cartTotalElement.textContent = 'Total: $0.00';
        return;
    }

    cart.forEach(item => {
        total += item.price * item.quantity;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)}</p>
                </div>
            </div>
            <div class="cart-item-actions">
                <button onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartTotalElement.textContent = `Total: $${total.toFixed(2)}`;
}

// Set Minimum Date Time for Delivery (24 hours from now)
function setMinDateTime() {
    const datetimeInput = document.getElementById('deliveryTime');
    if (!datetimeInput) return;

    const now = new Date();
    now.setHours(now.getHours() + 24);
    
    // Format to YYYY-MM-DDThh:mm
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    datetimeInput.min = minDateTime;
    // Set initial value to min if empty
    if (!datetimeInput.value) {
        datetimeInput.value = minDateTime;
    }
}

// WhatsApp Checkout
function processCheckout(event) {
    event.preventDefault();
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const deliveryTime = document.getElementById('deliveryTime').value;

    if (!name || !deliveryTime) {
        alert("Please fill in all required fields.");
        return;
    }

    // Validate delivery time again just in case
    const selectedDate = new Date(deliveryTime);
    const minDate = new Date();
    minDate.setHours(minDate.getHours() + 24);

    if (selectedDate < minDate) {
        alert("Delivery time must be at least 24 hours from now.");
        return;
    }

    let orderDetails = cart.map(item => `• ${item.name} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}\n  Image: ${item.image}`).join('\n');
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const message = `Hello Bake Delight! I'd like to place an order.\n\n*Customer Details:*\nName: ${name}\nPhone: ${phone}\nDelivery: ${new Date(deliveryTime).toLocaleString()}\n\n*Order Details:*\n${orderDetails}\n\n*Total Price:* $${total.toFixed(2)}`;
    
    const whatsappUrl = `https://wa.me/1234567890?text=${encodeURIComponent(message)}`;
    
    // Clear cart and close
    cart = [];
    saveCart();
    closeCart();
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
}

// Initialization on load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Mobile menu toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }

    if (document.getElementById('allProductsGrid')) {
        renderProducts('allProductsGrid', 'All', false);
        
        // Setup filter buttons
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const filter = e.target.getAttribute('data-filter');
                renderProducts('allProductsGrid', filter, false);
            });
        });
    }
});
