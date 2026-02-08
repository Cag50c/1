// Product Data
const products = [
    {
        id: 1,
        name: "Top Vibrante Azul",
        category: "tops",
        price: 4500,
        image: "https://images.unsplash.com/photo-1503342394128-c104d54dba01?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    },
    {
        id: 2,
        name: "Short de Jean",
        category: "shorts",
        price: 6200,
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    },
    {
        id: 3,
        name: "Vestido de Verano",
        category: "dresses",
        price: 8900,
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    },
    {
        id: 4,
        name: "Top Básico Blanco",
        category: "tops",
        price: 3500,
        image: "https://images.unsplash.com/photo-1521577306547-9eb5b4ee1985?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    },
    {
        id: 5,
        name: "Gorra Urbana",
        category: "accessories",
        price: 2500,
        image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    },
    {
        id: 6,
        name: "Vestido de Fiesta",
        category: "dresses",
        price: 12000,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60"
    }
];

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeCartBtn = document.querySelector('.close-btn');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total-price');
const cartCountElement = document.getElementById('cart-count');
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const closeLoginBtn = document.querySelector('.close-btn-login');
const loginForm = document.getElementById('login-form');

// Checkout Elements
const checkoutModal = document.getElementById('checkout-modal');
const closeCheckoutBtn = document.querySelector('.close-btn-checkout');
const checkoutForm = document.getElementById('checkout-form');
const checkoutName = document.getElementById('checkout-name');
const deliveryMethod = document.getElementById('delivery-method');
const addressGroup = document.getElementById('address-group');
const checkoutAddress = document.getElementById('checkout-address');
const cartSummaryCheckout = document.getElementById('cart-summary-checkout');
const checkoutTotal = document.getElementById('checkout-total');
const checkoutBtn = document.querySelector('.checkout-btn'); // In cart modal

// State
let cart = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts('all');
    initMap();
    setupEventListeners();
});

// Render Products
function renderProducts(category) {
    productsGrid.innerHTML = '';
    const filteredProducts = category === 'all'
        ? products
        : products.filter(p => p.category === category);

    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <h3>${product.name}</h3>
                <span class="price">$${product.price}</span>
                <button class="btn add-to-cart-btn" data-id="${product.id}">Agregar al Carrito</button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });

    // Re-attach event listeners to new buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            addToCart(id);
        });
    });
}

// Cart Logic
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    // Animation feedback
    cartBtn.classList.add('bounce');
    setTimeout(() => cartBtn.classList.remove('bounce'), 500);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        count += item.quantity;
        const itemElement = document.createElement('div');
        itemElement.classList.add('cart-item');
        itemElement.style.display = 'flex';
        itemElement.style.justifyContent = 'space-between';
        itemElement.style.marginBottom = '1rem';
        itemElement.style.borderBottom = '1px solid #eee';
        itemElement.style.paddingBottom = '0.5rem';

        itemElement.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>$${item.price} x ${item.quantity}</p>
            </div>
            <button class="btn" style="padding: 0.2rem 0.5rem; background: #ff4136;" onclick="removeFromCart(${item.id})">&times;</button>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotalElement.innerText = total;
    cartCountElement.innerText = count;
}

function updateCheckoutSummary() {
    cartSummaryCheckout.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
        const div = document.createElement('div');
        div.innerHTML = `${item.name} x ${item.quantity} - <b>$${item.price * item.quantity}</b>`;
        cartSummaryCheckout.appendChild(div);
    });
    checkoutTotal.innerText = total;
}

// Map Logic
function initMap() {
    // Coordinates for Guernica, Buenos Aires
    const guernicaCoords = [-34.9157, -58.3890];
    const map = L.map('map').setView(guernicaCoords, 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    L.marker(guernicaCoords).addTo(map)
        .bindPopup('MARE Indumentaria<br>Punto de Retiro')
        .openPopup();
}

// Chat Logic
const chatToggle = document.getElementById('chat-toggle');
const chatBox = document.getElementById('chat-box');
const closeChat = document.getElementById('close-chat');
const sendBtn = document.getElementById('send-btn');
const userInput = document.getElementById('user-input');
const chatMessages = document.getElementById('chat-messages');

function setupEventListeners() {
    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProducts(btn.dataset.filter);
        });
    });

    // Modals
    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cartModal.style.display = 'flex';
    });

    closeCartBtn.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    // Check for logged in user
    const savedUser = localStorage.getItem('mare_user');
    if (savedUser) {
        loginBtn.innerText = `Hola, ${savedUser}`;
    }

    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (localStorage.getItem('mare_user')) {
            if(confirm("¿Cerrar sesión?")) {
                localStorage.removeItem('mare_user');
                location.reload();
            }
        } else {
            loginModal.style.display = 'flex';
        }
    });

    closeLoginBtn.addEventListener('click', () => {
        loginModal.style.display = 'none';
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = loginForm.querySelector('input[type="text"]').value;
        localStorage.setItem('mare_user', name);
        alert(`Bienvenid@ ${name}!`);
        loginModal.style.display = 'none';
        loginBtn.innerText = `Hola, ${name}`;
    });

    // Checkout Modal Listeners
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("El carrito está vacío!");
            return;
        }
        cartModal.style.display = 'none';
        checkoutModal.style.display = 'flex';
        updateCheckoutSummary();
    });

    closeCheckoutBtn.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.style.display = 'none';
        if (e.target === loginModal) loginModal.style.display = 'none';
        if (e.target === checkoutModal) checkoutModal.style.display = 'none';
    });

    deliveryMethod.addEventListener('change', () => {
        if (deliveryMethod.value === 'shipping') {
            addressGroup.style.display = 'block';
            checkoutAddress.required = true;
        } else {
            addressGroup.style.display = 'none';
            checkoutAddress.required = false;
        }
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = checkoutName.value;
        const method = deliveryMethod.value === 'shipping' ? 'Envío a Domicilio' : 'Retiro en Local';
        const address = deliveryMethod.value === 'shipping' ? checkoutAddress.value : 'N/A';

        let message = `Hola MARE! Soy ${name}. Quiero realizar el siguiente pedido:%0A%0A`;
        cart.forEach(item => {
            message += `- ${item.name} (${item.quantity} x $${item.price})%0A`;
        });

        const total = checkoutTotal.innerText;
        message += `%0ATotal: $${total}%0A`;
        message += `Método de Entrega: ${method}%0A`;
        if (method === 'Envío a Domicilio') {
            message += `Dirección: ${address}`;
        }

        const phoneNumber = "5491100000000"; // Replace with real number
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');

        checkoutModal.style.display = 'none';
        cart = [];
        updateCartUI();
    });

    // Chat
    chatToggle.addEventListener('click', () => {
        chatBox.style.display = chatBox.style.display === 'flex' ? 'none' : 'flex';
    });

    closeChat.addEventListener('click', () => {
        chatBox.style.display = 'none';
    });

    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function sendMessage() {
    const text = userInput.value.trim();
    if (text) {
        // User Message
        const userMsg = document.createElement('div');
        userMsg.classList.add('message', 'user');
        userMsg.innerText = text;
        chatMessages.appendChild(userMsg);
        userInput.value = '';

        // Auto Scroll
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Bot Response (Simulated)
        setTimeout(() => {
            const botMsg = document.createElement('div');
            botMsg.classList.add('message', 'bot');
            botMsg.innerText = "Gracias por escribirnos! Un asesor te responderá a la brevedad.";
            chatMessages.appendChild(botMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
    }
}
