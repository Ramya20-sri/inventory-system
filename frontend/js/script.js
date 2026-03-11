// Base URL for API
const API_URL = 'http://localhost:3000';

/**
 * Utility function to show a notification/toast (simplified for this example)
 */
function showNotification(message, type = 'success') {
    alert(`${type.toUpperCase()}: ${message}`);
}

/**
 * Fetch dashboard statistics
 */
async function fetchDashboardStats() {
    try {
        // Fetch all data
        const [productsRes, suppliersRes, transRes, lowStockRes] = await Promise.all([
            fetch(`${API_URL}/products`),
            fetch(`${API_URL}/suppliers`),
            fetch(`${API_URL}/stock/transactions`),
            fetch(`${API_URL}/stock/reports/low-stock?threshold=10`)
        ]);

        const products = await productsRes.json();
        const suppliers = await suppliersRes.json();
        const transactions = await transRes.json();
        const lowStock = await lowStockRes.json();

        // Update DOM elements
        document.getElementById('total-products').textContent = products.length || 0;
        document.getElementById('total-suppliers').textContent = suppliers.length || 0;
        document.getElementById('total-transactions').textContent = transactions.length || 0;
        document.getElementById('low-stock-count').textContent = lowStock.length || 0;

        // Populate Low Stock Table
        const tbody = document.querySelector('#low-stock-table tbody');
        if (tbody) {
            tbody.innerHTML = '';
            if (lowStock.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No low stock items</td></tr>';
            } else {
                lowStock.slice(0, 5).forEach(item => { // Show top 5
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${item.product_name}</td>
                        <td>${item.category}</td>
                        <td style="color: var(--danger); font-weight: bold">${item.stock_quantity}</td>
                        <td><span class="badge danger">Low Stock</span></td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
    }
}

/**
 * Fetch and Render Products
 */
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        const tbody = document.querySelector('#products-table tbody');
        tbody.innerHTML = '';
        
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.product_id}</td>
                <td>${p.product_name}</td>
                <td>${p.category || '-'}</td>
                <td>₹${p.price}</td>
                <td>${p.supplier_name || '-'}</td>
                <td style="font-weight: bold; color: ${p.stock_quantity <= 10 ? 'var(--danger)' : 'var(--success)'}">${p.stock_quantity}</td>
                <td class="action-btns">
                    <button onclick="deleteProduct(${p.product_id})" class="btn-danger"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Failed to load products', error);
    }
}

/**
 * Handle adding a product
 */
async function handleAddProduct(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    
    try {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (response.ok) {
            showNotification('Product added successfully!');
            event.target.reset(); // clear form
            loadProducts(); // refresh table
        } else {
            const err = await response.json();
            showNotification(err.error || err.message || 'Failed to add product', 'danger');
        }
    } catch (error) {
        console.error(error);
    }
}

async function deleteProduct(id) {
    if(confirm('Are you sure you want to delete this product?')) {
        try {
            const res = await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
            if(res.ok) {
                showNotification('Product deleted');
                loadProducts();
            }
        } catch(e) {
            console.error(e);
        }
    }
}

/**
 * Suppliers Management
 */
async function loadSuppliers() {
    try {
        const res = await fetch(`${API_URL}/suppliers`);
        const suppliers = await res.json();
        const tbody = document.querySelector('#suppliers-table tbody');
        tbody.innerHTML = '';
        suppliers.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${s.supplier_name}</td>
                <td>${s.phone || '-'}</td>
                <td>${s.email || '-'}</td>
                <td>${s.address || '-'}</td>
                <td class="action-btns">
                    <button onclick="deleteSupplier(${s.supplier_id})" class="btn-danger"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Also populate supplier dropdown in product form if it exists
        const supplierSelect = document.getElementById('supplier_id');
        if (supplierSelect) {
            supplierSelect.innerHTML = '<option value="">Select Supplier</option>';
            suppliers.forEach(s => {
                supplierSelect.innerHTML += `<option value="${s.supplier_id}">${s.supplier_name}</option>`;
            });
        }
    } catch (e) { console.error(e); }
}

async function handleAddSupplier(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    try {
        const res = await fetch(`${API_URL}/suppliers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showNotification('Supplier added');
            event.target.reset();
            loadSuppliers();
        }
    } catch(e) { console.error(e); }
}

async function deleteSupplier(id) {
    if(confirm('Are you sure?')) {
        await fetch(`${API_URL}/suppliers/${id}`, { method: 'DELETE' });
        loadSuppliers();
    }
}

/**
 * Stock Transactions Management
 */
async function loadStockOptions() {
    // Populate products dropdown in stock form
    try {
        const res = await fetch(`${API_URL}/products`);
        const products = await res.json();
        const productSelect = document.getElementById('product_id');
        if (productSelect) {
            productSelect.innerHTML = '<option value="">Select Product</option>';
            products.forEach(p => {
                productSelect.innerHTML += `<option value="${p.product_id}">${p.product_name} (Stock: ${p.stock_quantity})</option>`;
            });
        }
    } catch(e){}
}

async function loadTransactions() {
    try {
        const res = await fetch(`${API_URL}/stock/transactions`);
        const txts = await res.json();
        const tbody = document.querySelector('#transactions-table tbody');
        tbody.innerHTML = '';
        txts.forEach(t => {
            const tr = document.createElement('tr');
            const typeBadge = t.type === 'IN' ? '<span class="badge success">IN</span>' : '<span class="badge danger">OUT</span>';
            tr.innerHTML = `
                <td>${new Date(t.date).toLocaleString()}</td>
                <td>${t.product_name}</td>
                <td>${typeBadge}</td>
                <td>${t.quantity}</td>
                <td>Admin</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {console.error(e);}
}

async function handleStockTransaction(event, type) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    const endpoint = type === 'IN' ? '/stock/stock-in' : '/stock/stock-out';
    
    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            showNotification(`Stock ${type} recorded!`);
            event.target.reset();
            loadTransactions();
            loadStockOptions(); // refresh dropdown quantities
        } else {
            const err = await res.json();
            showNotification(err.message || 'Transaction failed', 'danger');
        }
    } catch(e) {console.error(e);}
}

/**
 * Report Export Functionality (CSV)
 */
function exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    let csv = [];
    const rows = table.querySelectorAll('tr');
    
    for (let i = 0; i < rows.length; i++) {
        let row = [], cols = rows[i].querySelectorAll('td, th');
        for (let j = 0; j < cols.length; j++) {
            // Clean inner text to prevent CSV issues
            let data = cols[j].innerText.replace(/(\r\n|\n|\r)/gm, '').replace(/(\s\s)/gm, ' ');
            // Escape double quotes
            data = data.replace(/"/g, '""');
            row.push('"' + data + '"');
        }
        csv.push(row.join(','));
    }

    const csvFile = new Blob([csv.join('\n')], {type: 'text/csv'});
    const downloadLink = document.createElement('a');
    downloadLink.download = filename;
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
}
