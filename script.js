/**
 * Admin Dashboard Logic
 * Handles Sidebar, Theme, Charts, and Data Simulation
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Config ---
    const state = {
        theme: localStorage.getItem('theme') || 'light',
        orders: generateOrders(10), // Initial data
        kpi: {
            revenue: 12450,
            orders: 145,
            users: 820,
            conversion: 3.2
        },
        chartInstance: null
    };

    // --- DOM Elements ---
    const elements = {
        sidebar: document.getElementById('sidebar'),
        sidebarToggle: document.getElementById('sidebar-toggle'),
        mobileSidebarToggle: document.getElementById('mobile-sidebar-toggle'),
        themeToggle: document.getElementById('theme-toggle'),
        themeIcon: document.querySelector('#theme-toggle i'),
        refreshBtn: document.getElementById('refresh-data'),
        ordersTableBody: document.querySelector('#orders-table tbody'),
        searchInput: document.getElementById('table-search'),
        kpiRevenue: document.getElementById('kpi-revenue'),
        kpiOrders: document.getElementById('kpi-orders'),
        kpiUsers: document.getElementById('kpi-users'),
        kpiConversion: document.getElementById('kpi-conversion'),
        sortAmountBtn: document.getElementById('sort-amount'),
        canvas: document.getElementById('revenueChart')
    };

    // --- Initialization ---
    initTheme();
    renderTable(state.orders);
    renderChart();
    updateKPIs(); // Initial render
    startDataSimulation();

    // --- Event Listeners ---

    // Sidebar Toggles
    elements.sidebarToggle.addEventListener('click', toggleSidebar);
    if (elements.mobileSidebarToggle) {
        elements.mobileSidebarToggle.addEventListener('click', toggleMobileSidebar);
    }

    // Theme Toggle
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Refresh Data Manually
    elements.refreshBtn.addEventListener('click', () => {
        simulateNewData();
        const icon = elements.refreshBtn.querySelector('i');
        icon.classList.add('spin-anim'); // Add animation class if we had css for it
        setTimeout(() => icon.classList.remove('spin-anim'), 1000);
    });

    // Table Filter
    elements.searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = state.orders.filter(order =>
            order.customer.toLowerCase().includes(term) ||
            order.product.toLowerCase().includes(term) ||
            order.id.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

    // Table Sort
    let sortAsc = true;
    elements.sortAmountBtn.addEventListener('click', () => {
        sortAsc = !sortAsc;
        // Update icon
        const icon = elements.sortAmountBtn.querySelector('i');
        icon.className = sortAsc ? 'ri-sort-asc' : 'ri-sort-desc';

        const sorted = [...state.orders].sort((a, b) => {
            return sortAsc ? a.amount - b.amount : b.amount - a.amount;
        });
        renderTable(sorted);
    });

    // --- Functions ---

    function toggleSidebar() {
        elements.sidebar.classList.toggle('collapsed');
        // Handle icon persistence if needed, mostly CSS handles the view
    }

    function toggleMobileSidebar() {
        elements.sidebar.classList.toggle('active-mobile');
    }

    // Theme Logic
    function initTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        updateThemeIcon();
    }

    function toggleTheme() {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', state.theme);
        document.documentElement.setAttribute('data-theme', state.theme);
        updateThemeIcon();
        // Redraw chart to match theme colors
        renderChart();
    }

    function updateThemeIcon() {
        elements.themeIcon.className = state.theme === 'light' ? 'ri-moon-line' : 'ri-sun-line';
    }

    // Data Helpers
    function generateOrders(count) {
        const names = ['Alice Smith', 'Bob Jones', 'Charlie Brown', 'Dave Wilson', 'Eve Davis'];
        const products = ['Pro Plan', 'Basic Plan', 'Enterprise Bundle', 'Add-on Pack'];
        const statuses = ['Completed', 'Pending', 'Cancelled'];

        return Array.from({ length: count }, (_, i) => ({
            id: `#ORD-${1000 + i}`,
            customer: names[Math.floor(Math.random() * names.length)],
            product: products[Math.floor(Math.random() * products.length)],
            date: new Date().toLocaleDateString(),
            amount: Math.floor(Math.random() * 500) + 50,
            status: statuses[Math.floor(Math.random() * statuses.length)]
        }));
    }

    function renderTable(data) {
        elements.ordersTableBody.innerHTML = '';
        data.forEach(order => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td>${order.date}</td>
                <td>$${order.amount}</td>
                <td><span class="status ${order.status.toLowerCase()}">${order.status}</span></td>
            `;
            elements.ordersTableBody.appendChild(tr);
        });
    }

    // Charting (Canvas API)
    function renderChart() {
        const ctx = elements.canvas.getContext('2d');
        const width = elements.canvas.parentNode.clientWidth;
        const height = elements.canvas.parentNode.clientHeight;

        // Handle High DPI
        const dpr = window.devicePixelRatio || 1;
        elements.canvas.width = width * dpr;
        elements.canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        elements.canvas.style.width = `${width}px`;
        elements.canvas.style.height = `${height}px`;

        // Colors based on theme
        const isDark = state.theme === 'dark';
        const colorPrimary = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim();
        const colorGrid = isDark ? '#334155' : '#e2e8f0';
        const colorText = isDark ? '#cbd5e1' : '#64748b';

        // Fake Data
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const data = [1200, 1900, 1400, 2200, 1800, 2500, 3100];
        const maxVal = Math.max(...data);

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Draw Grid & Labels
        ctx.beginPath();
        ctx.strokeStyle = colorGrid;
        ctx.fillStyle = colorText;
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';

        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        const stepX = chartWidth / (labels.length - 1);

        // Horizontal Lines (5 steps)
        for (let i = 0; i <= 5; i++) {
            const y = padding + chartHeight - (i * (chartHeight / 5));
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);

            // Y Axis Labels
            ctx.fillText(Math.round((maxVal / 5) * i), padding - 15, y + 4);
        }
        ctx.stroke();

        // X Axis Labels
        labels.forEach((label, i) => {
            const x = padding + (i * stepX);
            ctx.fillText(label, x, height - padding + 20);
        });

        // Draw Line Chart
        ctx.beginPath();
        ctx.strokeStyle = colorPrimary;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';

        labels.forEach((_, i) => {
            const x = padding + (i * stepX);
            const y = padding + chartHeight - ((data[i] / maxVal) * chartHeight);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Dot Points
        ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
        labels.forEach((_, i) => {
            const x = padding + (i * stepX);
            const y = padding + chartHeight - ((data[i] / maxVal) * chartHeight);
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });
    }

    // Simulation
    function simulateNewData() {
        // Randomize KPIs slightly
        state.kpi.revenue += Math.floor(Math.random() * 100) - 20;
        state.kpi.orders += Math.floor(Math.random() * 5) - 1;
        state.kpi.users += Math.floor(Math.random() * 3);

        // Add a new order occasionally
        if (Math.random() > 0.7) {
            const newOrder = generateOrders(1)[0];
            state.orders.unshift(newOrder); // Add to top
            if (state.orders.length > 20) state.orders.pop(); // Keep list short
            renderTable(state.orders); // Re-render table
        }

        updateKPIs();
    }

    function updateKPIs() {
        elements.kpiRevenue.innerText = `$${state.kpi.revenue.toLocaleString()}`;
        elements.kpiOrders.innerText = state.kpi.orders;
        elements.kpiUsers.innerText = state.kpi.users;

        // Animate pulse
        [elements.kpiRevenue, elements.kpiOrders].forEach(el => {
            el.style.transform = 'scale(1.1)';
            setTimeout(() => el.style.transform = 'scale(1)', 200);
        });
    }

    function startDataSimulation() {
        setInterval(() => {
            simulateNewData();
        }, 5000);
    }

    // Resize Listener for Chart
    window.addEventListener('resize', renderChart);
});
