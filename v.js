/**
 * CORE LOGIC for DMP AI Dev Website
 * Handles Data Persistence (localStorage), UI Rendering, and Admin CMS Logic.
 */

// --- DEFAULT CONFIGURATION ---
const DEFAULT_CONFIG = {
    brandName: "Mr Phú Vibecoding",
    primaryColor: "#00F2FF",
    tagline: "Định nghĩa lại cách thế giới xây dựng phần mềm bằng tư duy AI và Vibe Coding.",
    contactEmail: "dmpaidev@gmail.com",
    heroImage: null, // If null, uses fallback URL
    services: [
        { id: 1, title: "Thiết kế App Vibe Coding", desc: "Quy trình phát triển phần mềm siêu tốc với AI Co-pilot.", icon: "cpu" },
        { id: 2, title: "Website & Landing Page", desc: "Giao diện Glassmorphism tối ưu hóa chuyển đổi và SEO.", icon: "layout" },
        { id: 3, title: "Đào tạo AI & Automation", desc: "Lộ trình từ Zero đến Hero trong kỷ nguyên AI.", icon: "graduation-cap" }
    ],
    portfolio: [
        { id: 1, title: "AI Chatbot Assistant", category: "AI Tool", image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&q=80&w=600" },
        { id: 2, title: "E-commerce Dashboard", category: "Web App", image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600" },
        { id: 3, title: "Finance Tracker Mobile", category: "Mobile App", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600" }
    ]
};

// --- DATA MANAGER ---
const Data = {
    getConfig: () => {
        const saved = localStorage.getItem('siteConfig');
        return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
    },
    saveConfig: (config) => {
        localStorage.setItem('siteConfig', JSON.stringify(config));
    },
    getLeads: () => {
        const saved = localStorage.getItem('siteLeads');
        return saved ? JSON.parse(saved) : [];
    },
    saveLead: (lead) => {
        const leads = Data.getLeads();
        leads.unshift(lead); // Newest first
        localStorage.setItem('siteLeads', JSON.stringify(leads));
    },
    clearLeads: () => {
        localStorage.removeItem('siteLeads');
    }
};

// --- APP CONTROLLER ---
const app = {
    config: Data.getConfig(),

    init: function() {
        // Determine page context
        if (document.getElementById('hero-title')) {
            this.renderHome();
            this.setupContactForm();
        } else if (document.getElementById('login-overlay')) {
            this.setupAdminLogin();
        }
        
        // Initialize Icons
        if (typeof lucide !== 'undefined') lucide.createIcons();
    },

    // --- FRONTEND RENDERING ---
    renderHome: function() {
        // Apply Colors
        document.documentElement.style.setProperty('--primary', this.config.primaryColor);
        
        // Text Content
        document.getElementById('nav-brand').textContent = this.config.brandName;
        document.getElementById('hero-desc').textContent = this.config.tagline;
        
        // Hero Image
        if (this.config.heroImage) {
            document.querySelector('#hero-image-container img').src = this.config.heroImage;
        }

        // Render Services
        const sGrid = document.getElementById('services-grid');
        sGrid.innerHTML = this.config.services.map(s => `
            <div class="glass-panel p-8 hover:bg-white/5 transition-all group">
                <div class="w-12 h-12 rounded-lg bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] mb-6 group-hover:scale-110 transition-transform">
                    <i data-lucide="${s.icon || 'layers'}"></i>
                </div>
                <h3 class="text-xl font-bold mb-3 group-hover:text-[var(--primary)] transition-colors">${s.title}</h3>
                <p class="text-gray-400">${s.desc}</p>
            </div>
        `).join('');

        // Render Portfolio
        const pGrid = document.getElementById('portfolio-grid');
        pGrid.innerHTML = this.config.portfolio.map(p => `
            <div class="group relative overflow-hidden rounded-xl glass-panel">
                <img src="${p.image}" alt="${p.title}" class="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    <span class="text-[var(--primary)] text-sm font-mono mb-1">${p.category}</span>
                    <h3 class="text-xl font-bold">${p.title}</h3>
                </div>
            </div>
        `).join('');

        lucide.createIcons();
    },

    setupContactForm: function() {
        const form = document.getElementById('contact-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const lead = {
                id: Date.now(),
                name: formData.get('name'),
                email: formData.get('email'),
                message: formData.get('message'),
                date: new Date().toLocaleString('vi-VN')
            };

            // Validation
            if(!lead.email || !lead.name) return;

            Data.saveLead(lead);

            // UI Feedback
            const msgBox = document.getElementById('form-message');
            msgBox.textContent = "Tin nhắn đã được gửi thành công!";
            msgBox.classList.remove('hidden');
            form.reset();

            setTimeout(() => msgBox.classList.add('hidden'), 5000);
        });
    },

    // --- ADMIN LOGIC ---
    setupAdminLogin: function() {
        const loginForm = document.getElementById('login-form');
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('admin-pass').value;
            if (pass === 'admin') {
                document.getElementById('login-overlay').classList.add('hidden');
                document.getElementById('dashboard').classList.remove('hidden');
                document.getElementById('dashboard').classList.add('flex');
                this.initAdminDashboard();
            } else {
                document.getElementById('login-error').classList.remove('hidden');
            }
        });
    },

    initAdminDashboard: function() {
        // Load values into Settings inputs
        document.getElementById('cfg-brand').value = this.config.brandName;
        document.getElementById('cfg-color').value = this.config.primaryColor;
        document.getElementById('cfg-tagline').value = this.config.tagline;
        document.getElementById('cfg-email').value = this.config.contactEmail;

        // Default Tab
        this.switchTab('settings');
        this.renderAdminLists();
    },

    switchTab: function(tabName) {
        ['settings', 'services', 'portfolio', 'leads'].forEach(t => {
            document.getElementById(`view-${t}`).classList.add('hidden');
            const btn = document.getElementById(`tab-${t}`);
            if(btn) btn.classList.remove('active');
        });
        document.getElementById(`view-${tabName}`).classList.remove('hidden');
        document.getElementById(`tab-${tabName}`).classList.add('active');
        
        if(tabName === 'leads') this.renderLeads();
    },

    // Admin Actions
    saveSettings: function() {
        const fileInput = document.getElementById('cfg-hero-img');
        
        const saveProcess = (base64Img) => {
            const newConfig = {
                ...this.config,
                brandName: document.getElementById('cfg-brand').value,
                primaryColor: document.getElementById('cfg-color').value,
                tagline: document.getElementById('cfg-tagline').value,
                contactEmail: document.getElementById('cfg-email').value,
            };
            if(base64Img) newConfig.heroImage = base64Img;
            
            this.config = newConfig;
            Data.saveConfig(newConfig);
            alert('Đã lưu cấu hình!');
        };

        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => saveProcess(e.target.result);
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            saveProcess(null);
        }
    },

    renderAdminLists: function() {
        // Services List
        const sList = document.getElementById('services-list');
        sList.innerHTML = this.config.services.map((s, idx) => `
            <div class="bg-white p-4 rounded shadow-sm border flex justify-between items-center">
                <div>
                    <h4 class="font-bold">${s.title}</h4>
                    <p class="text-sm text-gray-500">${s.desc}</p>
                </div>
                <button onclick="app.deleteService(${idx})" class="text-red-500 hover:bg-red-50 p-2 rounded"><i data-lucide="trash-2"></i></button>
            </div>
        `).join('');

        // Portfolio List
        const pList = document.getElementById('portfolio-list');
        pList.innerHTML = this.config.portfolio.map((p, idx) => `
            <div class="bg-white p-4 rounded shadow-sm border">
                <img src="${p.image}" class="w-full h-32 object-cover rounded mb-2 bg-gray-100">
                <div class="flex justify-between items-center">
                    <h4 class="font-bold text-sm truncate">${p.title}</h4>
                    <button onclick="app.deletePortfolio(${idx})" class="text-red-500"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
            </div>
        `).join('');
        
        lucide.createIcons();
    },

    addService: function() {
        const title = prompt("Tên dịch vụ:");
        const desc = prompt("Mô tả ngắn:");
        if(title && desc) {
            this.config.services.push({ id: Date.now(), title, desc, icon: 'box' });
            Data.saveConfig(this.config);
            this.renderAdminLists();
        }
    },

    deleteService: function(idx) {
        if(confirm("Xóa dịch vụ này?")) {
            this.config.services.splice(idx, 1);
            Data.saveConfig(this.config);
            this.renderAdminLists();
        }
    },

    addProject: function() {
        const title = prompt("Tên dự án:");
        const cat = prompt("Thể loại (Web, App, AI):");
        const img = prompt("Link ảnh (URL):");
        if(title && img) {
            this.config.portfolio.push({ id: Date.now(), title, category: cat || 'Project', image: img });
            Data.saveConfig(this.config);
            this.renderAdminLists();
        }
    },

    deletePortfolio: function(idx) {
        if(confirm("Xóa dự án này?")) {
            this.config.portfolio.splice(idx, 1);
            Data.saveConfig(this.config);
            this.renderAdminLists();
        }
    },

    renderLeads: function() {
        const leads = Data.getLeads();
        const tbody = document.getElementById('leads-table-body');
        if(leads.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-gray-400">Chưa có liên hệ nào.</td></tr>';
            return;
        }
        tbody.innerHTML = leads.map(l => `
            <tr class="border-b hover:bg-slate-50">
                <td class="p-4 text-sm">${l.date}</td>
                <td class="p-4 font-medium">${l.name}</td>
                <td class="p-4 text-blue-600">${l.email}</td>
                <td class="p-4 text-sm text-gray-600 max-w-xs truncate">${l.message}</td>
            </tr>
        `).join('');
    },

    clearLeads: function() {
        if(confirm("Bạn có chắc muốn xóa TOÀN BỘ danh sách khách hàng?")) {
            Data.clearLeads();
            this.renderLeads();
        }
    }
};

// Start App
document.addEventListener('DOMContentLoaded', () => app.init());