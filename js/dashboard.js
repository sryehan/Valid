// dashboard.js - Dashboard Functionality for VALID Journal

class Dashboard {
    constructor() {
        this.currentUser = null;
        this.papers = [];
        this.reviews = [];
        this.initialize();
    }
    
    async initialize() {
        await this.loadUserData();
        await this.loadPapers();
        await this.loadReviews();
        this.setupEventListeners();
        this.renderDashboard();
        this.updateStats();
    }
    
    async loadUserData() {
        // Simulate API call to get user data
        try {
            // For demo purposes, using localStorage
            const userData = localStorage.getItem('valid_user');
            
            if (userData) {
                this.currentUser = JSON.parse(userData);
            } else {
                // Demo user data
                this.currentUser = {
                    id: 'user_001',
                    name: 'Shahariar Ryehan',
                    email: 'shahariar@valid-journal.org',
                    role: 'author', // author, reviewer, editor, admin
                    avatar: 'SR',
                    joinedDate: '2024-01-15',
                    institution: 'Hahn-Schickard, Germany',
                    expertise: ['Acoustics', 'MEMS', 'AI Applications'],
                    stats: {
                        submissions: 0,
                        published: 0,
                        underReview: 0,
                        reviewsCompleted: 0
                    }
                };
            }
            
            this.updateUserDisplay();
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }
    
    async loadPapers() {
        // Simulate API call to get papers
        try {
            const papersData = localStorage.getItem('valid_papers');
            
            if (papersData) {
                this.papers = JSON.parse(papersData);
            } else {
                // Demo papers data
                this.papers = [
                    {
                        id: 'PAPER-2024-001',
                        title: 'Novel Acoustic Resonator Design using AI Optimization',
                        status: 'under_review',
                        submissionDate: '2024-01-20',
                        authors: ['Shahariar Ryehan'],
                        lastUpdated: '2024-01-25',
                        reviewStage: 2,
                        totalStages: 4,
                        videoDefenseScheduled: '2024-02-15',
                        aiToolsUsed: ['GPT-4', 'GitHub Copilot'],
                        hasProofVideo: true
                    },
                    {
                        id: 'PAPER-2023-012',
                        title: 'MEMS Sensor Array for Structural Health Monitoring',
                        status: 'published',
                        submissionDate: '2023-11-15',
                        publishedDate: '2023-12-20',
                        doi: '10.1234/valid.2023.012',
                        citationCount: 5,
                        authors: ['Shahariar Ryehan', 'Jane Smith'],
                        videoDefenseCompleted: true
                    }
                ];
                
                localStorage.setItem('valid_papers', JSON.stringify(this.papers));
            }
        } catch (error) {
            console.error('Error loading papers:', error);
        }
    }
    
    async loadReviews() {
        // Simulate API call to get reviews
        try {
            const reviewsData = localStorage.getItem('valid_reviews');
            
            if (reviewsData) {
                this.reviews = JSON.parse(reviewsData);
            } else {
                // Demo reviews data
                this.reviews = [
                    {
                        id: 'REV-2024-001',
                        paperId: 'PAPER-2024-001',
                        paperTitle: 'Novel Acoustic Resonator Design using AI Optimization',
                        status: 'in_progress',
                        assignedDate: '2024-01-22',
                        deadline: '2024-02-05',
                        paymentAmount: 250, // in EUR
                        paymentStatus: 'pending',
                        reviewForm: {
                            originality: null,
                            methodology: null,
                            results: null,
                            clarity: null,
                            aiTransparency: null
                        }
                    }
                ];
                
                localStorage.setItem('valid_reviews', JSON.stringify(this.reviews));
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }
    
    updateUserDisplay() {
        // Update user info in sidebar
        const userAvatar = document.querySelector('.user-avatar');
        const userName = document.querySelector('.user-name');
        const userRole = document.querySelector('.user-role');
        
        if (userAvatar && this.currentUser) {
            userAvatar.textContent = this.currentUser.avatar;
        }
        
        if (userName && this.currentUser) {
            userName.textContent = this.currentUser.name;
        }
        
        if (userRole && this.currentUser) {
            userRole.textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
        }
    }
    
    updateStats() {
        const stats = this.calculateStats();
        
        // Update stats cards
        document.querySelectorAll('.stat-card').forEach(card => {
            const statType = card.dataset.stat;
            if (statType && stats[statType] !== undefined) {
                const numberElement = card.querySelector('.stat-number');
                if (numberElement) {
                    this.animateCounter(numberElement, stats[statType]);
                }
            }
        });
    }
    
    calculateStats() {
        const stats = {
            submissions: this.papers.length,
            published: this.papers.filter(p => p.status === 'published').length,
            underReview: this.papers.filter(p => p.status === 'under_review').length,
            pending: this.papers.filter(p => p.status === 'pending').length,
            reviewsCompleted: this.reviews.filter(r => r.status === 'completed').length,
            earnings: this.reviews
                .filter(r => r.paymentStatus === 'completed')
                .reduce((sum, r) => sum + (r.paymentAmount || 0), 0)
        };
        
        return stats;
    }
    
    animateCounter(element, target) {
        const current = parseInt(element.textContent) || 0;
        const duration = 1000; // 1 second
        const increment = (target - current) / (duration / 16);
        let currentValue = current;
        
        const update = () => {
            currentValue += increment;
            if ((increment > 0 && currentValue < target) || (increment < 0 && currentValue > target)) {
                element.textContent = Math.floor(currentValue);
                requestAnimationFrame(update);
            } else {
                element.textContent = target;
            }
        };
        
        update();
    }
    
    renderDashboard() {
        this.renderPapersTable();
        this.renderReviewsTable();
        this.renderCalendar();
        this.renderNotifications();
    }
    
    renderPapersTable() {
        const tableBody = document.querySelector('#papersTable tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.papers.forEach(paper => {
            const row = document.createElement('tr');
            
            // Status badge
            const statusBadge = this.getStatusBadge(paper.status);
            
            // Actions based on status
            const actions = this.getPaperActions(paper);
            
            row.innerHTML = `
                <td>
                    <strong>${paper.id}</strong><br>
                    <small>${paper.title}</small>
                </td>
                <td>${new Date(paper.submissionDate).toLocaleDateString()}</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="progress-bar" style="height: 6px; background: #e0e0e0; border-radius: 3px; margin-bottom: 5px;">
                        <div class="progress-fill" style="height: 100%; background: #00d4aa; width: ${(paper.reviewStage / paper.totalStages) * 100 || 0}%; border-radius: 3px;"></div>
                    </div>
                    <small>Stage ${paper.reviewStage || 0} of ${paper.totalStages || 4}</small>
                </td>
                <td>
                    <div class="action-buttons">
                        ${actions}
                    </div>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }
    
    renderReviewsTable() {
        const tableBody = document.querySelector('#reviewsTable tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.reviews.forEach(review => {
            const row = document.createElement('tr');
            
            // Status badge
            const statusBadge = this.getReviewStatusBadge(review.status);
            
            // Payment badge
            const paymentBadge = review.paymentStatus === 'completed' 
                ? '<span class="badge badge-success">Paid</span>'
                : '<span class="badge badge-warning">Pending</span>';
            
            row.innerHTML = `
                <td>
                    <strong>${review.paperId}</strong><br>
                    <small>${review.paperTitle}</small>
                </td>
                <td>${new Date(review.assignedDate).toLocaleDateString()}</td>
                <td>${statusBadge}</td>
                <td>${paymentBadge}</td>
                <td>€${review.paymentAmount || 0}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.startReview('${review.id}')">
                        <i class="fas fa-edit"></i> Review
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }
    
    renderCalendar() {
        const calendarEl = document.querySelector('.calendar-grid');
        if (!calendarEl) return;
        
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Get first day of month
        const firstDay = new Date(currentYear, currentMonth, 1);
        // Get last day of month
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        // Get number of days in month
        const daysInMonth = lastDay.getDate();
        
        // Clear calendar
        calendarEl.innerHTML = '';
        
        // Add day headers
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        days.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = day;
            calendarEl.appendChild(dayHeader);
        });
        
        // Add empty cells for days before first day of month
        for (let i = 0; i < firstDay.getDay(); i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-day empty';
            calendarEl.appendChild(emptyCell);
        }
        
        // Add days of month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';
            dayCell.textContent = day;
            
            // Check if today
            if (day === today.getDate() && currentMonth === today.getMonth()) {
                dayCell.classList.add('today');
            }
            
            // Check for events (demo data)
            if (day % 7 === 0 || day % 11 === 0) {
                dayCell.classList.add('event');
                dayCell.title = 'Video Defense Scheduled';
            }
            
            calendarEl.appendChild(dayCell);
        }
    }
    
    renderNotifications() {
        const notificationsEl = document.querySelector('.notifications-list');
        if (!notificationsEl) return;
        
        const notifications = [
            {
                id: 1,
                type: 'defense',
                message: 'Your video defense for PAPER-2024-001 is scheduled for Feb 15, 2024',
                date: '2024-01-28',
                read: false
            },
            {
                id: 2,
                type: 'review',
                message: 'New review assignment: "AI in Biomedical Applications"',
                date: '2024-01-25',
                read: true
            },
            {
                id: 3,
                type: 'payment',
                message: 'Payment of €250 for review REV-2024-001 has been processed',
                date: '2024-01-20',
                read: true
            }
        ];
        
        notificationsEl.innerHTML = notifications.map(notif => `
            <div class="notification-item ${notif.read ? 'read' : 'unread'}">
                <div class="notification-icon">
                    <i class="fas fa-${this.getNotificationIcon(notif.type)}"></i>
                </div>
                <div class="notification-content">
                    <p>${notif.message}</p>
                    <small>${new Date(notif.date).toLocaleDateString()}</small>
                </div>
            </div>
        `).join('');
    }
    
    getStatusBadge(status) {
        const badges = {
            'draft': '<span class="badge badge-secondary">Draft</span>',
            'submitted': '<span class="badge badge-info">Submitted</span>',
            'under_review': '<span class="badge badge-warning">Under Review</span>',
            'revision_requested': '<span class="badge badge-primary">Revision Needed</span>',
            'accepted': '<span class="badge badge-success">Accepted</span>',
            'published': '<span class="badge badge-success">Published</span>',
            'rejected': '<span class="badge badge-danger">Rejected</span>'
        };
        
        return badges[status] || '<span class="badge badge-secondary">Unknown</span>';
    }
    
    getReviewStatusBadge(status) {
        const badges = {
            'assigned': '<span class="badge badge-info">Assigned</span>',
            'in_progress': '<span class="badge badge-warning">In Progress</span>',
            'completed': '<span class="badge badge-success">Completed</span>',
            'overdue': '<span class="badge badge-danger">Overdue</span>'
        };
        
        return badges[status] || '<span class="badge badge-secondary">Unknown</span>';
    }
    
    getNotificationIcon(type) {
        const icons = {
            'defense': 'video',
            'review': 'clipboard-check',
            'payment': 'money-bill-wave',
            'submission': 'paper-plane',
            'system': 'bell'
        };
        
        return icons[type] || 'bell';
    }
    
    getPaperActions(paper) {
        let actions = '';
        
        switch (paper.status) {
            case 'draft':
                actions = `
                    <button class="btn btn-sm btn-primary" onclick="dashboard.editPaper('${paper.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-success" onclick="dashboard.submitPaper('${paper.id}')">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                `;
                break;
                
            case 'under_review':
                actions = `
                    <button class="btn btn-sm btn-info" onclick="dashboard.viewStatus('${paper.id}')">
                        <i class="fas fa-eye"></i> View Status
                    </button>
                `;
                if (paper.hasProofVideo) {
                    actions += `
                        <button class="btn btn-sm btn-warning" onclick="dashboard.previewVideo('${paper.id}')">
                            <i class="fas fa-video"></i> Preview Video
                        </button>
                    `;
                }
                break;
                
            case 'revision_requested':
                actions = `
                    <button class="btn btn-sm btn-primary" onclick="dashboard.submitRevision('${paper.id}')">
                        <i class="fas fa-upload"></i> Submit Revision
                    </button>
                `;
                break;
                
            case 'published':
                actions = `
                    <button class="btn btn-sm btn-info" onclick="dashboard.viewPublished('${paper.id}')">
                        <i class="fas fa-external-link-alt"></i> View
                    </button>
                    <button class="btn btn-sm btn-success" onclick="dashboard.downloadCertificate('${paper.id}')">
                        <i class="fas fa-download"></i> Certificate
                    </button>
                `;
                break;
        }
        
        return actions;
    }
    
    setupEventListeners() {
        // Sidebar menu
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateTo(link.getAttribute('href'));
            });
        });
        
        // Logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        
        // Theme toggle
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Mark all notifications as read
        const markAllReadBtn = document.querySelector('.mark-all-read');
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => this.markAllNotificationsRead());
        }
    }
    
    navigateTo(url) {
        // For a single page application, you would use a router here
        // For now, just update active state
        document.querySelectorAll('.sidebar-menu a').forEach(link => {
            link.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Show loading state
        this.showLoading();
        
        // Simulate navigation delay
        setTimeout(() => {
            window.location.href = url;
        }, 300);
    }
    
    showLoading() {
        const loading = document.createElement('div');
        loading.className = 'loading-overlay';
        loading.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading...</p>
            </div>
        `;
        
        document.body.appendChild(loading);
        
        // Style the loading overlay
        loading.style.position = 'fixed';
        loading.style.top = '0';
        loading.style.left = '0';
        loading.style.right = '0';
        loading.style.bottom = '0';
        loading.style.background = 'rgba(255, 255, 255, 0.9)';
        loading.style.display = 'flex';
        loading.style.alignItems = 'center';
        loading.style.justifyContent = 'center';
        loading.style.zIndex = '9999';
        
        setTimeout(() => loading.remove(), 300);
    }
    
    async startReview(reviewId) {
        const review = this.reviews.find(r => r.id === reviewId);
        if (!review) return;
        
        // Open review form in modal or new page
        this.showReviewForm(review);
    }
    
    showReviewForm(review) {
        // Create and show modal with review form
        const modal = document.createElement('div');
        modal.className = 'review-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Review: ${review.paperTitle}</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="reviewForm-${review.id}">
                        <!-- Review form would go here -->
                        <div class="form-group">
                            <label>Originality and Innovation</label>
                            <div class="rating">
                                ${[1,2,3,4,5].map(i => `
                                    <input type="radio" id="orig-${i}" name="originality" value="${i}">
                                    <label for="orig-${i}">${i}</label>
                                `).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Methodology and Technical Soundness</label>
                            <div class="rating">
                                ${[1,2,3,4,5].map(i => `
                                    <input type="radio" id="meth-${i}" name="methodology" value="${i}">
                                    <label for="meth-${i}">${i}</label>
                                `).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Clarity of AI Tool Usage</label>
                            <div class="rating">
                                ${[1,2,3,4,5].map(i => `
                                    <input type="radio" id="ai-${i}" name="aiTransparency" value="${i}">
                                    <label for="ai-${i}">${i}</label>
                                `).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Overall Recommendation</label>
                            <select name="recommendation" class="form-control">
                                <option value="">-- Select --</option>
                                <option value="accept">Accept</option>
                                <option value="minor">Minor Revisions</option>
                                <option value="major">Major Revisions</option>
                                <option value="reject">Reject</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Comments to Author</label>
                            <textarea name="comments" class="form-control" rows="5"></textarea>
                        </div>
                        <div class="form-group">
                            <label>Confidential Comments to Editor</label>
                            <textarea name="confidentialComments" class="form-control" rows="3"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Submit Review</button>
                    </form>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add styles
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.right = '0';
        modal.style.bottom = '0';
        modal.style.background = 'rgba(0, 0, 0, 0.5)';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.zIndex = '10000';
        
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.background = 'white';
        modalContent.style.padding = '20px';
        modalContent.style.borderRadius = '8px';
        modalContent.style.maxWidth = '600px';
        modalContent.style.width = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';
        
        // Close modal
        modal.querySelector('.close-modal').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        
        // Handle form submission
        modal.querySelector('form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitReview(review.id);
            modal.remove();
        });
    }
    
    async submitReview(reviewId) {
        // Update review status
        const review = this.reviews.find(r => r.id === reviewId);
        if (review) {
            review.status = 'completed';
            review.paymentStatus = 'pending'; // Payment will be processed after editor verification
            
            // Save to localStorage
            localStorage.setItem('valid_reviews', JSON.stringify(this.reviews));
            
            // Show success message
            this.showMessage('Review submitted successfully! Payment will be processed after editor verification.', 'success');
            
            // Refresh reviews table
            this.renderReviewsTable();
            this.updateStats();
        }
    }
    
    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.global-message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `global-message alert alert-${type}`;
        messageEl.textContent = message;
        messageEl.style.position = 'fixed';
        messageEl.style.top = '20px';
        messageEl.style.right = '20px';
        messageEl.style.zIndex = '9999';
        messageEl.style.padding = '15px 20px';
        messageEl.style.borderRadius = '4px';
        messageEl.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        
        // Style based on type
        const styles = {
            success: { background: '#d4edda', color: '#155724', borderLeft: '4px solid #28a745' },
            error: { background: '#f8d7da', color: '#721c24', borderLeft: '4px solid #dc3545' },
            warning: { background: '#fff3cd', color: '#856404', borderLeft: '4px solid #ffc107' },
            info: { background: '#d1ecf1', color: '#0c5460', borderLeft: '4px solid #17a2b8' }
        };
        
        Object.assign(messageEl.style, styles[type] || styles.info);
        
        document.body.appendChild(messageEl);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            messageEl.style.opacity = '0';
            setTimeout(() => messageEl.remove(), 300);
        }, 5000);
    }
    
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('valid_theme', isDark ? 'dark' : 'light');
    }
    
    markAllNotificationsRead() {
        document.querySelectorAll('.notification-item.unread').forEach(item => {
            item.classList.remove('unread');
            item.classList.add('read');
        });
    }
    
    logout() {
        localStorage.removeItem('valid_user');
        window.location.href = 'login.html';
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new Dashboard();
});

// Export Dashboard class
window.Dashboard = Dashboard;