// ==================== DASHBOARD PAGE ====================
class DashboardPage {
    constructor() {
        this.currentTab = 'applications';
        this.applications = [];
        this.savedColleges = [];
    }

    async init() {
        // Check if user is logged in
        if (!Utils.isLoggedIn()) {
            Utils.redirectToLogin();
            return;
        }

        this.setupEventListeners();
        await this.loadUserData();
        await this.loadApplications();
        await this.loadSavedColleges();
        this.updateUserName();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = link.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Profile save
        const saveProfileBtn = document.getElementById('save-profile');
        if (saveProfileBtn) {
            saveProfileBtn.addEventListener('click', () => this.saveProfile());
        }

        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Settings
        const changePasswordBtn = document.getElementById('change-password-btn');
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => {
                Utils.showAlert('Password change feature coming soon!', 'info');
            });
        }

        const deleteAccountBtn = document.getElementById('delete-account-btn');
        if (deleteAccountBtn) {
            deleteAccountBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
                    this.deleteAccount();
                }
            });
        }
    }

    switchTab(tab) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        // Remove active from all links
        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.classList.remove('active');
        });

        // Show selected tab
        const tabElement = document.getElementById(`${tab}-tab`);
        if (tabElement) {
            tabElement.classList.add('active');
        }

        // Mark link as active
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        this.currentTab = tab;
    }

    async loadUserData() {
        try {
            // This would typically call an API to get user data
            const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
            if (userData.name) {
                document.getElementById('profile-name').value = userData.name;
            }
            if (userData.email) {
                document.getElementById('profile-email').value = userData.email;
            }
            if (userData.phone) {
                document.getElementById('profile-phone').value = userData.phone;
            }
            if (userData.stream) {
                document.getElementById('profile-stream').value = userData.stream;
            }
        } catch (error) {
            console.error('[v0] Failed to load user data:', error);
        }
    }

    async loadApplications() {
        try {
            const data = await Utils.apiCall('/applications');
            this.applications = data.data || data.applications || [];
            this.renderApplications();
        } catch (error) {
            console.error('[v0] Failed to load applications:', error);
            const container = document.getElementById('applications-container');
            if (container) {
                container.innerHTML = '<div class="empty-state"><p>No applications yet. Start exploring colleges!</p></div>';
            }
        }
    }

    async loadSavedColleges() {
        try {
            const data = await Utils.apiCall('/colleges?saved=true');
            this.savedColleges = data.data || data.colleges || [];
            this.renderSavedColleges();
        } catch (error) {
            console.error('[v0] Failed to load saved colleges:', error);
            const container = document.getElementById('saved-container');
            if (container) {
                container.innerHTML = '<div class="empty-state"><p>No saved colleges yet. Start saving colleges to your list!</p></div>';
            }
        }
    }

    renderApplications() {
        const container = document.getElementById('applications-container');

        if (this.applications.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No applications yet. <a href="colleges.html">Start applying to colleges</a></p></div>';
            return;
        }

        container.innerHTML = this.applications.map(app => `
            <div class="application-card">
                <div class="application-info">
                    <h3>${app.college_name}</h3>
                    <p style="color: var(--text-light); margin: 0.5rem 0;">${app.course_name}</p>
                    
                    <div class="application-meta">
                        <div class="meta-item">
                            <span class="meta-label">Applied On</span>
                            <span class="meta-value">${Utils.formatDate(app.applied_date)}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-label">Deadline</span>
                            <span class="meta-value">${Utils.formatDate(app.deadline)}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-label">Fees</span>
                            <span class="meta-value">${Utils.formatCurrency(app.application_fee || 0)}</span>
                        </div>
                    </div>
                </div>
                <div class="application-status">
                    <span class="status-badge status-${app.status.toLowerCase()}">${app.status}</span>
                    <div class="application-actions">
                        <button class="btn-secondary btn-small">View Details</button>
                        <button class="btn-secondary btn-small">Edit</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderSavedColleges() {
        const container = document.getElementById('saved-container');

        if (this.savedColleges.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No saved colleges yet. Start saving colleges to compare them later!</p></div>';
            return;
        }

        container.innerHTML = this.savedColleges.map(college => `
            <div class="college-card-saved">
                <button class="remove-btn" onclick="removeSavedCollege(${college.id}); return false;">✕</button>
                <div class="college-logo">🎓</div>
                <h3>${college.name}</h3>
                <p>📍 ${college.city}, ${college.state}</p>
                <p style="color: var(--text-light); font-size: 0.9rem;">⭐ ${college.rating} | ${college.placement_rate || 'N/A'}% Placement</p>
                <a href="colleges.html?id=${college.id}" class="btn-primary btn-small">View Details</a>
            </div>
        `).join('');
    }

    async saveProfile() {
        const name = document.getElementById('profile-name').value.trim();
        const phone = document.getElementById('profile-phone').value.trim();
        const stream = document.getElementById('profile-stream').value;

        if (!name) {
            Utils.showAlert('Please enter your name', 'error');
            return;
        }

        try {
            const userData = {
                name,
                phone,
                stream,
            };
            localStorage.setItem('user_data', JSON.stringify(userData));
            Utils.showAlert('Profile updated successfully!', 'success');
        } catch (error) {
            console.error('[v0] Failed to save profile:', error);
            Utils.showAlert('Failed to save profile', 'error');
        }
    }

    updateUserName() {
        const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
        const userName = userData.name || 'User';
        document.getElementById('user-name').textContent = `Hello, ${userName}`;
    }

    logout() {
        Utils.clearAuthToken();
        localStorage.removeItem('user_data');
        Utils.showAlert('Logged out successfully!', 'success');
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 1000);
    }

    async deleteAccount() {
        try {
            // Call API to delete account
            await Utils.apiCall('/users/profile', {
                method: 'DELETE',
            });
            Utils.clearAuthToken();
            localStorage.removeItem('user_data');
            Utils.showAlert('Account deleted successfully', 'success');
            setTimeout(() => {
                window.location.href = '/index.html';
            }, 1000);
        } catch (error) {
            console.error('[v0] Failed to delete account:', error);
            Utils.showAlert('Failed to delete account', 'error');
        }
    }
}

function removeSavedCollege(collegeId) {
    if (confirm('Remove this college from saved list?')) {
        Utils.showAlert('College removed from saved list', 'success');
        // In a real app, this would call an API to remove from database
        document.querySelector(`[data-college-id="${collegeId}"]`)?.remove();
    }
}

// Initialize dashboard
const dashboardPage = new DashboardPage();
document.addEventListener('DOMContentLoaded', () => {
    dashboardPage.init();
});
