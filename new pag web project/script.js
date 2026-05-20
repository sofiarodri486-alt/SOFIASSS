// ========== BASE DE DATOS DE PRODUCTOS (MAC, MAYBELLINE, NARS, RARE) ==========
const products = [
    { id: 1, name: "MAC Retro Matte Lipstick", brand: "MAC", price: 22.50, image: "https://picsum.photos/id/20/400/400", category: "labios" },
    { id: 2, name: "MAC Studio Fix Fluid", brand: "MAC", price: 38.00, image: "https://picsum.photos/id/152/400/400", category: "base" },
    { id: 3, name: "Maybelline Fit Me Matte + Poreless", brand: "Maybelline", price: 12.99, image: "https://picsum.photos/id/225/400/400", category: "base" },
    { id: 4, name: "Maybelline Lash Sensational Mascara", brand: "Maybelline", price: 9.99, image: "https://picsum.photos/id/91/400/400", category: "ojos" },
    { id: 5, name: "NARS Blush Orgasm", brand: "NARS", price: 32.00, image: "https://picsum.photos/id/29/400/400", category: "rostro" },
    { id: 6, name: "Rare Beauty Liquid Blush", brand: "Rare Beauty", price: 21.00, image: "https://picsum.photos/id/64/400/400", category: "rostro" },
    { id: 7, name: "MAC Extra Dimension Eyeshadow", brand: "MAC", price: 24.00, image: "https://picsum.photos/id/96/400/400", category: "ojos" },
    { id: 8, name: "Maybelline Super Stay Matte Ink", brand: "Maybelline", price: 8.99, image: "https://picsum.photos/id/30/400/400", category: "labios" }
];

// Estado global
let cart = [];

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartTotalPriceSpan = document.getElementById('cartTotalPrice');
const cartCountSpan = document.getElementById('cartCount');
const darkModeToggle = document.getElementById('darkModeToggle');
const checkoutBtn = document.getElementById('checkoutBtn');
const toastMsg = document.getElementById('toastMsg');

// Funciones auxiliares: Toast
function showToast(message) {
    toastMsg.textContent = message;
    toastMsg.classList.add('show');
    setTimeout(() => {
        toastMsg.classList.remove('show');
    }, 2000);
}

// Guardar / Cargar carrito desde localStorage
function saveCartToLocal() {
    localStorage.setItem('luxeCart', JSON.stringify(cart));
}

function loadCartFromLocal() {
    const stored = localStorage.getItem('luxeCart');
    if (stored) {
        try {
            cart = JSON.parse(stored);
        } catch(e) { cart = []; }
    } else {
        cart = [];
    }
    updateCartUI();
}

// Actualizar UI del carrito: items, total, contador
function updateCartUI() {
    // Actualizar contador header
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = totalItems;

    // Renderizar items del carrito en el sidebar
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="empty-cart-msg">🛍️ Tu carrito está vacío. Añade productos increíbles.</div>`;
        cartTotalPriceSpan.textContent = `$0.00`;
        saveCartToLocal();
        return;
    }

    let cartHTML = '';
    let total = 0;
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return;
        const subtotal = product.price * item.quantity;
        total += subtotal;

        cartHTML += `
            <div class="cart-item" data-id="${item.id}">
                <img class="cart-item-img" src="${product.image}" alt="${product.name}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${product.name}</div>
                    <div class="cart-item-price">$${product.price.toFixed(2)}</div>
                    <div class="cart-item-actions">
                        <button class="quantity-btn dec-qty" data-id="${item.id}">-</button>
                        <span class="item-quantity">${item.quantity}</span>
                        <button class="quantity-btn inc-qty" data-id="${item.id}">+</button>
                        <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = cartHTML;
    cartTotalPriceSpan.textContent = `$${total.toFixed(2)}`;
    saveCartToLocal();

    // Eventos dinámicos para botones del carrito
    document.querySelectorAll('.dec-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            changeQuantity(id, -1);
        });
    });
    document.querySelectorAll('.inc-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            changeQuantity(id, 1);
        });
    });
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            removeFromCart(id);
        });
    });
}

// Funciones del carrito
function addToCart(productId) {
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    updateCartUI();
    showToast("✓ Agregado al carrito");
    // Animación sutil: abrir sidebar opcional (prefiero no abrir automático para mejor UX)
}

function changeQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQty;
            updateCartUI();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    showToast("Producto eliminado");
}

// Renderizar productos en grid
function renderProducts() {
    if (!productsGrid) return;
    productsGrid.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img class="product-img" src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <div class="product-title">${product.name}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn-add" data-id="${product.id}">
                    <i class="fas fa-plus-circle"></i> Agregar
                </button>
            </div>
        `;
        productsGrid.appendChild(card);
    });

    // Eventos de botones "Agregar"
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            addToCart(id);
        });
    });
}

// Modo Nocturno
function initDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark');
    }
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const darkEnabled = document.body.classList.contains('dark');
        localStorage.setItem('darkMode', darkEnabled);
        // cambiar icono
        const icon = darkModeToggle.querySelector('i');
        if (darkEnabled) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    });
    // icono inicial
    const icon = darkModeToggle.querySelector('i');
    if (document.body.classList.contains('dark')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// Open / Close Cart
function toggleCart(open) {
    if (open) {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('active');
    } else {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('active');
    }
}

function setupCartEvents() {
    cartBtn.addEventListener('click', () => toggleCart(true));
    closeCartBtn.addEventListener('click', () => toggleCart(false));
    cartOverlay.addEventListener('click', () => toggleCart(false));
    // Checkout simulado
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast("Tu carrito está vacío");
            return;
        }
        alert(`✨ ¡Compra realizada con éxito! Total: ${cartTotalPriceSpan.textContent}\nGracias por confiar en LUXE BEAUTY.`);
        cart = [];
        updateCartUI();
        toggleCart(false);
        showToast("🎉 Pedido completado");
    });
}

// Inicializar todo
function init() {
    renderProducts();
    loadCartFromLocal();
    setupCartEvents();
    initDarkMode();
    // Asegurar que si el carrito se actualiza por carga inicial, el contador se muestre.
    updateCartUI();
}

init();