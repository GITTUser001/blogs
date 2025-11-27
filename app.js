// ===== Blog Application =====

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    loadArticles();
    initSearch();
    initFilters();
    updateStats();
});

// ===== Local Storage Helpers =====
const Storage = {
    get: (key) => JSON.parse(localStorage.getItem(key)) || null,
    set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
    remove: (key) => localStorage.removeItem(key)
};

// ===== Auth Functions =====
function initAuth() {
    const user = Storage.get('currentUser');
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    
    if (user && authButtons && userMenu) {
        authButtons.classList.add('d-none');
        userMenu.classList.remove('d-none');
        
        const userAvatar = document.getElementById('userAvatar');
        const profileName = document.getElementById('profileName');
        
        if (userAvatar) userAvatar.textContent = user.name.charAt(0).toUpperCase();
        if (profileName) profileName.textContent = user.name;
    }
    
    // Logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Storage.remove('currentUser');
            window.location.href = 'index.html';
        });
    }
}

function register(name, email, password) {
    const users = Storage.get('users') || [];
    
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already registered' };
    }
    
    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    Storage.set('users', users);
    
    return { success: true, user: newUser };
}

function login(email, password) {
    const users = Storage.get('users') || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        Storage.set('currentUser', user);
        return { success: true, user };
    }
    
    return { success: false, message: 'Invalid email or password' };
}

function isLoggedIn() {
    return Storage.get('currentUser') !== null;
}

function getCurrentUser() {
    return Storage.get('currentUser');
}

// ===== Blog Functions =====
function getBlogs() {
    return Storage.get('blogs') || [];
}

function saveBlog(blog) {
    const blogs = getBlogs();
    blogs.unshift(blog);
    Storage.set('blogs', blogs);
}

function getBlogById(id) {
    const blogs = getBlogs();
    return blogs.find(b => b.id === parseInt(id));
}

function deleteBlog(id) {
    let blogs = getBlogs();
    blogs = blogs.filter(b => b.id !== parseInt(id));
    Storage.set('blogs', blogs);
}

function updateBlog(id, updates) {
    let blogs = getBlogs();
    const index = blogs.findIndex(b => b.id === parseInt(id));
    if (index !== -1) {
        blogs[index] = { ...blogs[index], ...updates };
        Storage.set('blogs', blogs);
    }
}

// ===== Load Articles =====
function loadArticles(filter = 'all') {
    const articlesGrid = document.getElementById('articlesGrid');
    const noArticles = document.getElementById('noArticles');
    
    if (!articlesGrid) return;
    
    let blogs = getBlogs();
    
    if (filter !== 'all') {
        blogs = blogs.filter(b => b.category === filter);
    }
    
    if (blogs.length === 0) {
        articlesGrid.classList.add('d-none');
        if (noArticles) noArticles.classList.remove('d-none');
        return;
    }
    
    articlesGrid.classList.remove('d-none');
    if (noArticles) noArticles.classList.add('d-none');
    
    articlesGrid.innerHTML = blogs.map(blog => createArticleCard(blog)).join('');
    
    updateCategoryCounts();
    updatePopularPosts();
}

function createArticleCard(blog) {
    const excerpt = blog.content.substring(0, 150) + '...';
    const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    const imageUrl = blog.image || getDefaultImage(blog.category);
    
    return `
        <article class="article-card">
            <div class="article-image">
                <img src="${imageUrl}" alt="${blog.title}">
            </div>
            <div class="article-content">
                <div class="article-meta">
                    <span class="article-category">${blog.category}</span>
                    <span class="article-date">${date}</span>
                </div>
                <h3 class="article-title">
                    <a href="post.html?id=${blog.id}">${blog.title}</a>
                </h3>
                <p class="article-excerpt">${excerpt}</p>
                <div class="article-footer">
                    <div class="article-author">
                        <span class="author-avatar">${blog.author.charAt(0).toUpperCase()}</span>
                        <span class="author-name">${blog.author}</span>
                    </div>
                    <a href="post.html?id=${blog.id}" class="read-more">
                        Read More <i class="bi bi-arrow-right"></i>
                    </a>
                </div>
            </div>
        </article>
    `;
}

function getDefaultImage(category) {
    const images = {
        technology: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop',
        lifestyle: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&h=300&fit=crop',
        travel: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop',
        food: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=300&fit=crop',
        health: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop',
        business: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
        sports: 'https://images.unsplash.com/photo-1461896836934- voices08c5b7?w=400&h=300&fit=crop',
        entertainment: 'https://images.unsplash.com/photo-1603190287605-e6ade32fa852?w=400&h=300&fit=crop',
        education: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop',
        science: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=300&fit=crop',
        fashion: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop',
        music: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=300&fit=crop'
    };
    return images[category] || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&h=300&fit=crop';
}

// ===== Search =====
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const blogs = getBlogs();
        
        const filtered = blogs.filter(b => 
            b.title.toLowerCase().includes(query) || 
            b.content.toLowerCase().includes(query)
        );
        
        const articlesGrid = document.getElementById('articlesGrid');
        if (articlesGrid) {
            articlesGrid.innerHTML = filtered.map(blog => createArticleCard(blog)).join('');
        }
    });
}

// ===== Filters =====
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadArticles(btn.dataset.filter);
        });
    });
    
    // Category sidebar links
    const categoryLinks = document.querySelectorAll('[data-category]');
    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const category = link.dataset.category;
            loadArticles(category);
            
            // Update filter buttons
            filterBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.filter === category);
            });
        });
    });
}

// ===== Stats =====
function updateStats() {
    const blogs = getBlogs();
    const users = Storage.get('users') || [];
    
    const statWriters = document.getElementById('statWriters');
    const statArticles = document.getElementById('statArticles');
    
    if (statWriters) statWriters.textContent = users.length;
    if (statArticles) statArticles.textContent = blogs.length;
}

function updateCategoryCounts() {
    const blogs = getBlogs();
    
    const categories = ['all', 'technology', 'lifestyle', 'travel', 'food', 'health', 'business', 'sports', 'entertainment', 'education', 'science', 'fashion', 'music'];
    
    categories.forEach(cat => {
        const count = cat === 'all' ? blogs.length : blogs.filter(b => b.category === cat).length;
        const el = document.getElementById(`count${cat.charAt(0).toUpperCase() + cat.slice(1)}`);
        if (el) el.textContent = count;
    });
}

function updatePopularPosts() {
    const blogs = getBlogs().slice(0, 3);
    const container = document.getElementById('popularPosts');
    
    if (!container || blogs.length === 0) return;
    
    container.innerHTML = blogs.map(blog => {
        const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        const imageUrl = blog.image || getDefaultImage(blog.category);
        
        return `
            <div class="popular-post">
                <div class="popular-post-img">
                    <img src="${imageUrl}" alt="${blog.title}">
                </div>
                <div class="popular-post-content">
                    <h4><a href="post.html?id=${blog.id}">${blog.title}</a></h4>
                    <span>${date}</span>
                </div>
            </div>
        `;
    }).join('');
}

