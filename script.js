// Datos de simulación
let products = [
    { id: 1, name: 'Garrafón 20L', price: 25, stock: 150, icon: 'fa-tint' },
    { id: 2, name: 'Garrafón 10L', price: 15, stock: 80, icon: 'fa-water' },
    { id: 3, name: 'Botella 1L', price: 10, stock: 200, icon: 'fa-bottle-water' },
    { id: 4, name: 'Botella 500ml', price: 8, stock: 300, icon: 'fa-wine-bottle' },
    { id: 5, name: 'Dispensador', price: 350, stock: 25, icon: 'fa-tv' }
];

let clients = [
    { id: 1, name: 'María González', phone: '555-0101', address: 'Calle Principal #123', totalPurchases: 1250, lastPurchase: '2024-01-15' },
    { id: 2, name: 'Carlos Rodríguez', phone: '555-0102', address: 'Avenida Reforma #456', totalPurchases: 890, lastPurchase: '2024-01-14' },
    { id: 3, name: 'Ana Martínez', phone: '555-0103', address: 'Boulevard Central #789', totalPurchases: 2100, lastPurchase: '2024-01-13' },
    { id: 4, name: 'Juan Pérez', phone: '555-0104', address: 'Callejón del Parque #12', totalPurchases: 450, lastPurchase: '2024-01-12' }
];

let orders = [
    { id: 1, client: 'María González', products: [{ name: 'Garrafón 20L', quantity: 2, price: 25 }], total: 50, status: 'pending', date: '2024-01-15', repartidor: null },
    { id: 2, client: 'Carlos Rodríguez', products: [{ name: 'Garrafón 10L', quantity: 1, price: 15 }], total: 15, status: 'delivering', date: '2024-01-15', repartidor: 'Roberto' },
    { id: 3, client: 'Ana Martínez', products: [{ name: 'Botella 1L', quantity: 3, price: 10 }], total: 30, status: 'completed', date: '2024-01-14', repartidor: 'Luis' }
];

let repartidores = [
    { id: 1, name: 'Roberto Sánchez', route: 'Zona Norte', deliveries: 45, rating: 4.8, status: 'active' },
    { id: 2, name: 'Luis Fernández', route: 'Zona Sur', deliveries: 38, rating: 4.6, status: 'active' },
    { id: 3, name: 'Javier López', route: 'Zona Centro', deliveries: 52, rating: 4.9, status: 'on_route' }
];

let cashier = { isOpen: false, initialAmount: 0, sales: 0 };
let cart = [];

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    loadDashboard();
    loadProducts();
    loadOrders();
    loadRepartidores();
    loadInventory();
    loadClientes();
    setupEventListeners();
});

function updateDateTime() {
    const now = new Date();
    const dateTimeStr = now.toLocaleString('es-MX', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    const dateTimeElement = document.getElementById('dateTime');
    if(dateTimeElement) dateTimeElement.textContent = dateTimeStr;
}

function setupEventListeners() {
    // Navegación
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
            closeMobileMenu();
        });
    });
    
    // Menú toggle
    const menuToggle = document.getElementById('menuToggle');
    const closeMenuBtn = document.getElementById('closeMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    
    if(menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if(closeMenuBtn) closeMenuBtn.addEventListener('click', closeMobileMenu);
    if(menuOverlay) menuOverlay.addEventListener('click', closeMobileMenu);
    
    // POS Checkout
    const checkoutBtn = document.getElementById('checkoutBtn');
    if(checkoutBtn) checkoutBtn.addEventListener('click', checkout);
    
    // Nuevo pedido modal
    const newOrderBtn = document.getElementById('newOrderBtn');
    if(newOrderBtn) newOrderBtn.addEventListener('click', openOrderModal);
    
    // Abrir caja
    const openCashierBtn = document.getElementById('openCashierBtn');
    if(openCashierBtn) openCashierBtn.addEventListener('click', openCashier);
    
    // Generar reporte
    const generateReportBtn = document.getElementById('generateReportBtn');
    if(generateReportBtn) generateReportBtn.addEventListener('click', generateReport);
    
    // Búsqueda de clientes
    const clientSearch = document.getElementById('clientSearch');
    if(clientSearch) clientSearch.addEventListener('input', filterClients);
}

function openMobileMenu() {
    const sidebar = document.getElementById('mobileSidebar');
    const overlay = document.getElementById('menuOverlay');
    if(sidebar) sidebar.classList.add('open');
    if(overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    const sidebar = document.getElementById('mobileSidebar');
    const overlay = document.getElementById('menuOverlay');
    if(sidebar) sidebar.classList.remove('open');
    if(overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function switchView(viewName) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if(item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });
    
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    const targetView = document.getElementById(`${viewName}View`);
    if(targetView) targetView.classList.add('active');
    
    if(viewName === 'dashboard') loadDashboard();
    if(viewName === 'orders') loadOrders();
    if(viewName === 'repartidores') loadRepartidores();
    if(viewName === 'inventory') loadInventory();
    if(viewName === 'clientes') loadClientes();
}

function loadDashboard() {
    const totalVentas = orders.reduce((sum, order) => sum + order.total, 0);
    const entregasHoy = orders.filter(o => o.status === 'completed' && o.date === new Date().toISOString().split('T')[0]).length;
    const totalGarrafones = products.reduce((sum, p) => sum + p.stock, 0);
    
    const ventasHoyElem = document.getElementById('ventasHoy');
    const entregasCountElem = document.getElementById('entregasCount');
    const clientesCountElem = document.getElementById('clientesCount');
    const garrafonesCountElem = document.getElementById('garrafonesCount');
    
    if(ventasHoyElem) ventasHoyElem.textContent = `$${totalVentas}`;
    if(entregasCountElem) entregasCountElem.textContent = entregasHoy || 28;
    if(clientesCountElem) clientesCountElem.textContent = clients.length;
    if(garrafonesCountElem) garrafonesCountElem.textContent = totalGarrafones;
    
    const activityList = document.getElementById('activityList');
    if(activityList) {
        activityList.innerHTML = orders.map(order => `
            <div class="order-card">
                <div>
                    <strong>${order.client}</strong>
                    <div class="order-status status-${order.status}">${getStatusText(order.status)}</div>
                </div>
                <div>$${order.total}</div>
                <small>${order.date}</small>
            </div>
        `).join('');
    }
}

function loadProducts() {
    const productGrid = document.getElementById('productGrid');
    if(!productGrid) return;
    
    productGrid.innerHTML = products.map(product => `
        <div class="product-card" onclick="addToCart(${product.id})">
            <i class="fas ${product.icon}"></i>
            <div class="product-name">${product.name}</div>
            <div class="product-price">$${product.price}</div>
            <small>Stock: ${product.stock}</small>
        </div>
    `).join('');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if(!product || product.stock <= 0) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if(existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if(cartItems) {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <span>${item.name} x${item.quantity}</span>
                <span>$${item.price * item.quantity}</span>
            </div>
        `).join('');
    }
    
    if(cartTotal) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `$${total}`;
    }
}

function checkout() {
    if(cart.length === 0) {
        alert('Agrega productos al carrito');
        return;
    }
    
    if(!cashier.isOpen) {
        alert('Primero abre la caja');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cashier.sales += total;
    
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if(product) product.stock -= item.quantity;
    });
    
    const newOrder = {
        id: orders.length + 1,
        client: 'Venta en Tienda',
        products: cart.map(item => ({ name: item.name, quantity: item.quantity, price: item.price })),
        total: total,
        status: 'completed',
        date: new Date().toISOString().split('T')[0],
        repartidor: null
    };
    orders.unshift(newOrder);
    
    alert(`✅ Venta completada: $${total}`);
    cart = [];
    updateCart();
    loadInventory();
    updateCashierInfo();
    loadDashboard();
    loadOrders();
}

function loadOrders() {
    const ordersList = document.getElementById('ordersList');
    if(!ordersList) return;
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div>
                <strong>${order.client}</strong>
                <div>${order.products.map(p => `${p.name} x${p.quantity}`).join(', ')}</div>
                <div class="order-status status-${order.status}">${getStatusText(order.status)}</div>
            </div>
            <div>
                <strong>$${order.total}</strong>
                <div><small>${order.date}</small></div>
                ${order.status === 'pending' ? '<button class="btn-secondary" onclick="assignRepartidor(' + order.id + ')">Asignar</button>' : ''}
            </div>
        </div>
    `).join('');
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Pendiente',
        'delivering': 'En reparto',
        'completed': 'Completado'
    };
    return statusMap[status] || status;
}

function loadRepartidores() {
    const repartidoresGrid = document.getElementById('repartidoresGrid');
    if(!repartidoresGrid) return;
    
    repartidoresGrid.innerHTML = repartidores.map(rep => `
        <div class="stat-card">
            <div class="stat-icon pink">
                <i class="fas fa-user"></i>
            </div>
            <div>
                <h3>${rep.name}</h3>
                <p>Ruta: ${rep.route}</p>
                <p>Entregas: ${rep.deliveries}</p>
                <p>Calificación: ${rep.rating} ★</p>
                <span class="order-status status-${rep.status === 'active' ? 'pending' : 'delivering'}">${rep.status === 'active' ? 'Activo' : 'En ruta'}</span>
            </div>
        </div>
    `).join('');
}

function loadInventory() {
    const inventoryBody = document.getElementById('inventoryBody');
    if(!inventoryBody) return;
    
    inventoryBody.innerHTML = products.map(product => `
        <tr>
            <td>${product.name}</table>
            <td>${product.stock}</td>
            <td>$${product.price}</td>
            <td>
                <button class="btn-secondary" onclick="adjustStock(${product.id}, 1)">+</button>
                <button class="btn-secondary" onclick="adjustStock(${product.id}, -1)">-</button>
            </td>
        </tr>
    `).join('');
}

function adjustStock(productId, delta) {
    const product = products.find(p => p.id === productId);
    if(product && product.stock + delta >= 0) {
        product.stock += delta;
        loadInventory();
        loadDashboard();
    }
}

function loadClientes() {
    const clientesList = document.getElementById('clientesList');
    if(!clientesList) return;
    
    clientesList.innerHTML = clients.map(client => `
        <div class="stat-card">
            <div class="stat-icon beige">
                <i class="fas fa-user-circle"></i>
            </div>
            <div>
                <h3>${client.name}</h3>
                <p>📞 ${client.phone}</p>
                <p>📍 ${client.address}</p>
                <p>💰 Compras: $${client.totalPurchases}</p>
                <p>📅 Última compra: ${client.lastPurchase}</p>
            </div>
        </div>
    `).join('');
}

function filterClients() {
    const searchTerm = document.getElementById('clientSearch').value.toLowerCase();
    const filtered = clients.filter(c => c.name.toLowerCase().includes(searchTerm));
    const clientesList = document.getElementById('clientesList');
    if(clientesList) {
        clientesList.innerHTML = filtered.map(client => `
            <div class="stat-card">
                <div class="stat-icon beige">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div>
                    <h3>${client.name}</h3>
                    <p>📞 ${client.phone}</p>
                    <p>📍 ${client.address}</p>
                    <p>💰 Compras: $${client.totalPurchases}</p>
                    <p>📅 Última compra: ${client.lastPurchase}</p>
                </div>
            </div>
        `).join('');
    }
}

function openOrderModal() {
    const modal = document.getElementById('orderModal');
    const clientSelect = document.getElementById('clientSelect');
    
    if(clientSelect) {
        clientSelect.innerHTML = '<option value="">Seleccionar cliente</option>' + 
            clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
    
    if(modal) modal.style.display = 'block';
    
    const closeBtn = document.querySelector('#orderModal .close');
    if(closeBtn) {
        closeBtn.onclick = () => modal.style.display = 'none';
    }
    window.onclick = (e) => { if(e.target === modal) modal.style.display = 'none'; };
    
    const addProductBtn = document.getElementById('addProductBtn');
    if(addProductBtn) {
        addProductBtn.onclick = () => {
            const productId = document.getElementById('productSelect').value;
            const quantity = parseInt(document.getElementById('productQuantity').value);
            if(productId && quantity) {
                alert('Producto agregado al pedido');
            }
        };
    }
    
    const saveOrderBtn = document.getElementById('saveOrderBtn');
    if(saveOrderBtn) {
        saveOrderBtn.onclick = () => {
            alert('✅ Pedido creado exitosamente');
            modal.style.display = 'none';
            loadOrders();
        };
    }
}

function openCashier() {
    const montoInput = document.getElementById('montoInicial');
    if(montoInput) {
        const montoInicial = parseFloat(montoInput.value);
        if(montoInicial > 0) {
            cashier.isOpen = true;
            cashier.initialAmount = montoInicial;
            cashier.sales = 0;
            updateCashierInfo();
            alert(`💰 Caja abierta con $${montoInicial}`);
        } else {
            alert('Ingresa un monto inicial válido');
        }
    }
}

function updateCashierInfo() {
    const statusSpan = document.getElementById('cashierStatus');
    const initialSpan = document.getElementById('initialAmount');
    const salesSpan = document.getElementById('salesAmount');
    const expectedSpan = document.getElementById('expectedTotal');
    
    if(statusSpan) statusSpan.textContent = cashier.isOpen ? 'Abierta' : 'Cerrada';
    if(initialSpan) initialSpan.textContent = `$${cashier.initialAmount}`;
    if(salesSpan) salesSpan.textContent = `$${cashier.sales}`;
    if(expectedSpan) expectedSpan.textContent = `$${cashier.initialAmount + cashier.sales}`;
}

function generateReport() {
    const reportType = document.getElementById('reportType');
    const reportContent = document.getElementById('reportContent');
    
    if(!reportType || !reportContent) return;
    
    if(reportType.value === 'ventas') {
        const ventasPorDia = orders.reduce((acc, order) => {
            acc[order.date] = (acc[order.date] || 0) + order.total;
            return acc;
        }, {});
        
        reportContent.innerHTML = `
            <div class="report-data">
                <h3>📊 Reporte de Ventas</h3>
                ${Object.entries(ventasPorDia).map(([fecha, total]) => `
                    <p><strong>${fecha}:</strong> $${total}</p>
                `).join('')}
                <p><strong>💰 Total General:</strong> $${orders.reduce((sum, o) => sum + o.total, 0)}</p>
            </div>
        `;
    } else if(reportType.value === 'productos') {
        const productSales = {};
        orders.forEach(order => {
            order.products.forEach(p => {
                productSales[p.name] = (productSales[p.name] || 0) + p.quantity;
            });
        });
        
        reportContent.innerHTML = `
            <div class="report-data">
                <h3>🏆 Productos Más Vendidos</h3>
                ${Object.entries(productSales).sort((a,b) => b[1] - a[1]).map(([producto, cantidad]) => `
                    <p><strong>${producto}:</strong> ${cantidad} unidades</p>
                `).join('')}
            </div>
        `;
    }
}

function assignRepartidor(orderId) {
    const repartidor = prompt('Asignar a repartidor:', 'Roberto');
    if(repartidor) {
        const order = orders.find(o => o.id === orderId);
        if(order) {
            order.status = 'delivering';
            order.repartidor = repartidor;
            loadOrders();
            alert(`🚚 Pedido asignado a ${repartidor}`);
        }
    }
}

// Funciones globales
window.addToCart = addToCart;
window.adjustStock = adjustStock;
window.assignRepartidor = assignRepartidor;