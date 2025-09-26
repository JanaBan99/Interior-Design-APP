(function () {
  const API_BASE = (window.API_BASE || 'http://localhost:8080/api').replace(/\/$/, '');

  async function fetchJson(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    if (res.status === 204) return null;
    return res.json();
  }
  function setTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    const icon = document.querySelector('#themeToggle i');
    if (icon) icon.className = theme === 'dark' ? 'bi bi-moon' : 'bi bi-sun';
  }

  function initTheme() {
    const saved = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(saved || (prefersDark ? 'dark' : 'light'));
    const toggle = document.getElementById('themeToggle');
    if (toggle) toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      setTheme(current);
    });
  }

  function setupTableFilter(inputId, tableId) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);
    if (!input || !table) return;
    input.addEventListener('input', () => {
      const query = input.value.toLowerCase();
      const rows = table.querySelectorAll('tbody tr');
      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  function createActionButtons({ onDelete }) {
    const container = document.createElement('div');
    container.className = 'table-actions d-flex justify-content-end flex-gap-2';
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-sm btn-outline-danger';
    del.innerHTML = '<i class="bi bi-trash"></i>';
    del.addEventListener('click', onDelete);
    container.appendChild(del);
    return container;
  }

  function showToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    
    // Add to page
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toastContainer';
      toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
      toastContainer.style.zIndex = '9999';
      document.body.appendChild(toastContainer);
    }
    
    toastContainer.appendChild(toast);
    
    // Show toast
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remove after hidden
    toast.addEventListener('hidden.bs.toast', () => {
      toast.remove();
    });
  }

  function initProjectsPage() {
    const form = document.getElementById('projectForm');
    const tbody = document.getElementById('projectsTbody');
    setupTableFilter('projectsSearch', 'projectsTable');
    if (!form || !tbody) return;

    function badgeForStatus(status) {
      return status === 'In Progress' ? 'success' : status === 'Pending' ? 'warning' : status === 'Design' ? 'primary' : 'secondary';
    }

    function renderRow(project) {
      const tr = document.createElement('tr');
      const due = project.dueDate || '-';
      const budget = project.budget != null ? `$${Number(project.budget).toLocaleString()}` : '$0';
      tr.innerHTML = `
        <td>${project.name}</td>
        <td>${project.client}</td>
        <td><span class="badge text-bg-${badgeForStatus(project.status)}">${project.status || '-'}</span></td>
        <td>${due}</td>
        <td class="text-end">${budget}</td>
      `;
      const actionsTd = document.createElement('td');
      actionsTd.appendChild(createActionButtons({ onDelete: async () => {
        if (!confirm('Are you sure you want to delete this project?')) return;
        try {
          const response = await fetch(`${API_BASE}/projects/${project.id}`, { method: 'DELETE' });
          if (response.status === 409) {
            showToast('Cannot delete project: It has related data (income entries, etc.)', 'error');
            return;
          }
          if (!response.ok) throw new Error(`Request failed: ${response.status}`);
          tr.remove();
          showToast('Project deleted successfully', 'success');
        } catch (e) { 
          console.error('Delete error:', e);
          showToast('Failed to delete project: ' + e.message, 'error');
        }
      }}));
      tr.appendChild(actionsTd);
      return tr;
    }

    (async () => {
      try {
        const items = await fetchJson(`${API_BASE}/projects`);
        tbody.innerHTML = '';
        items.forEach(p => tbody.appendChild(renderRow(p)));
      } catch (e) { console.error(e); }
    })();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.projectName.value.trim();
      const client = form.projectClient.value.trim();
      const status = form.projectStatus.value;
      const due = form.projectDue.value;
      const budget = Number(form.projectBudget.value || 0);
      if (!name || !client) return;
      (async () => {
        try {
          const created = await fetchJson(`${API_BASE}/projects`, {
            method: 'POST',
            body: JSON.stringify({ name, client, status, dueDate: due || null, budget })
          });
          tbody.prepend(renderRow(created));
          form.reset();
          const modalEl = document.getElementById('projectModal');
          if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        } catch (err) { console.error(err); }
      })();
    });
  }

  function initCustomersPage() {
    const form = document.getElementById('customerForm');
    const tbody = document.getElementById('customersTbody');
    setupTableFilter('customersSearch', 'customersTable');
    if (!form || !tbody) return;

    function renderRow(customer) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${customer.name}</td>
        <td>${customer.email || '-'}</td>
        <td>${customer.phone || '-'}</td>
        <td><span class="badge text-bg-light">0</span></td>
      `;
      const actionsTd = document.createElement('td');
      actionsTd.appendChild(createActionButtons({ onDelete: async () => {
        if (!confirm('Are you sure you want to delete this customer?')) return;
        try {
          const response = await fetch(`${API_BASE}/customers/${customer.id}`, { method: 'DELETE' });
          if (response.status === 409) {
            showToast('Cannot delete customer: They have related projects', 'error');
            return;
          }
          if (response.status === 503) {
            showToast('Database connection issue. Please try again later.', 'error');
            return;
          }
          if (!response.ok) throw new Error(`Request failed: ${response.status}`);
          tr.remove();
          showToast('Customer deleted successfully', 'success');
        } catch (e) { 
          console.error('Delete error:', e);
          showToast('Failed to delete customer: ' + e.message, 'error');
        }
      }}));
      tr.appendChild(actionsTd);
      return tr;
    }

    (async () => {
      try {
        const items = await fetchJson(`${API_BASE}/customers`);
        tbody.innerHTML = '';
        items.forEach(c => tbody.appendChild(renderRow(c)));
      } catch (e) { console.error(e); }
    })();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.customerName.value.trim();
      const email = form.customerEmail.value.trim();
      const phone = form.customerPhone.value.trim();
      if (!name || !email) return;
      (async () => {
        try {
          const created = await fetchJson(`${API_BASE}/customers`, {
            method: 'POST',
            body: JSON.stringify({ name, email, phone })
          });
          tbody.prepend(renderRow(created));
          form.reset();
          const modalEl = document.getElementById('customerModal');
          if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        } catch (err) { console.error(err); }
      })();
    });
  }

  function initFurniturePage() {
    const form = document.getElementById('furnitureForm');
    const tbody = document.getElementById('furnitureTbody');
    const imagesInput = document.getElementById('itemImages');
    const imagesPreview = document.getElementById('itemImagesPreview');
    const storeSelect = document.getElementById('itemStore');
    const subCategorySelect = document.getElementById('itemSubCategory');
    setupTableFilter('furnitureSearch', 'furnitureTable');
    if (!form || !tbody) return;

    function renderRow(item) {
      const tr = document.createElement('tr');
      const stock = Number(item.stock || 0);
      tr.innerHTML = `
        <td>${item.name}</td>
        <td>${item.category}</td>
        <td>${stock <= 3 ? `<span class="badge text-bg-danger">${stock}</span>` : stock}</td>
        <td class="text-end">$${Number(item.price || 0).toLocaleString()}</td>
      `;
      const actionsTd = document.createElement('td');
      actionsTd.appendChild(createActionButtons({ onDelete: async () => {
        if (!confirm('Are you sure you want to delete this furniture item?')) return;
        try {
          const response = await fetch(`${API_BASE}/furniture/${item.id}`, { method: 'DELETE' });
          if (response.status === 409) {
            showToast('Cannot delete furniture item: It has related data', 'error');
            return;
          }
          if (!response.ok) throw new Error(`Request failed: ${response.status}`);
          tr.remove();
          showToast('Furniture item deleted successfully', 'success');
        } catch (e) { 
          console.error('Delete error:', e);
          showToast('Failed to delete furniture item: ' + e.message, 'error');
        }
      }}));
      tr.appendChild(actionsTd);
      return tr;
    }

    // Image preview handler
    if (imagesInput && imagesPreview) {
      imagesInput.addEventListener('change', () => {
        imagesPreview.innerHTML = '';
        const files = Array.from(imagesInput.files || []);
        files.slice(0, 12).forEach((file) => {
          if (!file.type.startsWith('image/')) return;
          const col = document.createElement('div');
          col.className = 'col-4 col-md-3 col-lg-2';
          const wrapper = document.createElement('div');
          wrapper.className = 'ratio ratio-1x1 border rounded overflow-hidden';
          const img = document.createElement('img');
          img.alt = file.name;
          img.style.objectFit = 'cover';
          wrapper.appendChild(img);
          col.appendChild(wrapper);
          imagesPreview.appendChild(col);
          const reader = new FileReader();
          reader.onload = (e) => { img.src = e.target.result; };
          reader.readAsDataURL(file);
        });
      });
    }

    (async () => {
      try {
        const items = await fetchJson(`${API_BASE}/furniture`);
        tbody.innerHTML = '';
        items.forEach(i => tbody.appendChild(renderRow(i)));
      } catch (e) { console.error(e); }
    })();

    // Load lookups
    (async () => {
      try {
        if (storeSelect) {
          const stores = await fetchJson(`${API_BASE}/furniture-lookup/stores`);
          storeSelect.innerHTML = '<option value="" disabled selected>Select store</option>' + stores.map(s => `<option value="${s.id}">${s.name || ('Store #' + s.id)}</option>`).join('');
        }
        if (subCategorySelect) {
          const subs = await fetchJson(`${API_BASE}/furniture-lookup/subcategories`);
          subCategorySelect.innerHTML = '<option value="" disabled selected>Select subcategory</option>' + subs.map(sc => `<option value="${sc.id}">${sc.name || ('Sub #' + sc.id)}</option>`).join('');
        }
      } catch (e) { console.error(e); }
    })();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.itemName.value.trim();
      const category = form.itemCategory.value.trim();
      const stock = Number(form.itemStock.value || 0);
      const price = Number(form.itemPrice.value || 0);
      const storeId = Number(form.itemStore.value);
      const subCategoryId = Number(form.itemSubCategory.value);
      if (!name || !category || !storeId || !subCategoryId) return;
      (async () => {
        try {
          let uploaded = [];
          if (imagesInput && imagesInput.files && imagesInput.files.length) {
            const fd = new FormData();
            Array.from(imagesInput.files).forEach(f => fd.append('files', f));
            const res = await fetch(`${API_BASE}/furniture/upload`, { method: 'POST', body: fd });
            if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
            uploaded = await res.json();
          }

          // Choose first uploaded image id if any
          const imageId = (uploaded && uploaded.length) ? uploaded[0].id : undefined;
          if (!imageId) {
            showToast('Please upload at least one image for the furniture item.', 'error');
            return;
          }
          const created = await fetchJson(`${API_BASE}/furniture`, { method: 'POST', body: JSON.stringify({ name, category, stock, price, storeId, subCategoryId, imageId }) });
          tbody.prepend(renderRow(created));
          form.reset();
          if (imagesPreview) imagesPreview.innerHTML = '';
          const modalEl = document.getElementById('furnitureModal');
          if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        } catch (err) { console.error(err); }
      })();
    });
  }

  function initIncomePage() {
    const form = document.getElementById('incomeForm');
    const tbody = document.getElementById('incomeTbody');
    setupTableFilter('incomeSearch', 'incomeTable');
    if (!form || !tbody) return;

    const monthlyEl = document.getElementById('incomeMonthly');
    const ytdEl = document.getElementById('incomeYTD');
    async function refreshKpis() {
      try {
        const k = await fetchJson(`${API_BASE}/income/kpi`);
        if (monthlyEl) monthlyEl.textContent = `$${Number(k.monthly || 0).toLocaleString()}`;
        if (ytdEl) ytdEl.textContent = `$${Number(k.ytd || 0).toLocaleString()}`;
      } catch (e) { console.error(e); }
    }
    refreshKpis();

    function renderRow(entry) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${entry.date || '-'}</td>
        <td>${entry.description}</td>
        <td><span class="badge text-bg-light">${entry.category || 'Other'}</span></td>
        <td class="text-end text-success">+$${Number(entry.amount || 0).toLocaleString()}</td>
      `;
      const actionsTd = document.createElement('td');
      actionsTd.appendChild(createActionButtons({ onDelete: async () => {
        if (!confirm('Are you sure you want to delete this income entry?')) return;
        try {
          const response = await fetch(`${API_BASE}/income/${entry.id}`, { method: 'DELETE' });
          if (response.status === 409) {
            showToast('Cannot delete income entry: It has related data', 'error');
            return;
          }
          if (!response.ok) throw new Error(`Request failed: ${response.status}`);
          tr.remove();
          refreshKpis();
          showToast('Income entry deleted successfully', 'success');
        } catch (e) { 
          console.error('Delete error:', e);
          showToast('Failed to delete income entry: ' + e.message, 'error');
        }
      }}));
      tr.appendChild(actionsTd);
      return tr;
    }

    (async () => {
      try {
        const items = await fetchJson(`${API_BASE}/income`);
        tbody.innerHTML = '';
        items.forEach(i => tbody.appendChild(renderRow(i)));
      } catch (e) { console.error(e); }
    })();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const date = form.incomeDate.value;
      const desc = form.incomeDesc.value.trim();
      const category = form.incomeCategory.value;
      const amount = Number(form.incomeAmount.value || 0);
      if (!desc || !amount) return;
      (async () => {
        try {
          const created = await fetchJson(`${API_BASE}/income`, {
            method: 'POST',
            body: JSON.stringify({ date: date || null, description: desc, category, amount })
          });
          tbody.prepend(renderRow(created));
          await refreshKpis();
          form.reset();
          const modalEl = document.getElementById('incomeModal');
          if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        } catch (err) { console.error(err); }
      })();
    });
  }

  function initDashboardPage() {
    const activeEl = document.getElementById('kpiActiveProjects');
    const pendingEl = document.getElementById('kpiPendingInvoices');
    const monthlyEl = document.getElementById('kpiMonthlyIncome');
    const lowStockEl = document.getElementById('kpiLowStock');
    (async () => {
      try {
        const k = await fetchJson(`${API_BASE}/dashboard/kpi`);
        if (activeEl) activeEl.textContent = Number(k.activeProjects || 0).toLocaleString();
        if (pendingEl) pendingEl.textContent = Number(k.pendingInvoices || 0).toLocaleString();
        if (monthlyEl) monthlyEl.textContent = `$${Number(k.monthlyIncome || 0).toLocaleString()}`;
        if (lowStockEl) lowStockEl.textContent = Number(k.lowStock || 0).toLocaleString();
      } catch (e) { console.error(e); }
    })();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    const page = document.body.getAttribute('data-page');
    switch (page) {
      case 'dashboard':
        initDashboardPage();
        break;
      case 'projects':
        initProjectsPage();
        break;
      case 'customers':
        initCustomersPage();
        break;
      case 'furniture':
        initFurniturePage();
        break;
      case 'income':
        initIncomePage();
        break;
      default:
        break;
    }
  });
})();


