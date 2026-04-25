// ==================== CONFIG ====================
// No more mock API — everything goes through Supabase directly

// ==================== UTILITIES ====================
class Utils {
    static showAlert(message, type = 'info') {
        // Remove existing alerts
        document.querySelectorAll('.alert-toast').forEach(a => a.remove());
        
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert-toast alert-${type}`;
        
        const icons = {
            success: 'ri-checkbox-circle-fill',
            error: 'ri-error-warning-fill',
            info: 'ri-information-fill',
            warning: 'ri-alert-fill'
        };
        
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        };
        
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 99999;
            background: white;
            border-left: 4px solid ${colors[type] || colors.info};
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 0.7rem;
            font-family: 'Outfit', sans-serif;
            font-size: 0.95rem;
            font-weight: 500;
            color: #1e293b;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;
        
        alertDiv.innerHTML = `<i class="${icons[type] || icons.info}" style="color:${colors[type] || colors.info}; font-size:1.2rem;"></i> <span>${message}</span>`;
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            alertDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => alertDiv.remove(), 300);
        }, 4000);
    }

    static formatDate(dateString) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    static async isLoggedIn() {
        try {
            const session = await getSession();
            return !!session;
        } catch {
            return false;
        }
    }

    static isLoggedInSync() {
        // Quick sync check using localStorage cache
        const sb = localStorage.getItem('sb-auth-token');
        if (sb) return true;
        // Check for supabase session keys
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
                const val = localStorage.getItem(key);
                if (val) {
                    try {
                        const parsed = JSON.parse(val);
                        if (parsed && parsed.access_token) return true;
                    } catch {}
                }
            }
        }
        return false;
    }

    static redirectToLogin() {
        window.location.href = 'signin.html';
    }

    static formatCurrency(value) {
        if (!value) return '₹0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(value);
    }

    static generateStars(rating) {
        if (!rating) return '☆☆☆☆☆';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        let stars = '★'.repeat(fullStars);
        if (hasHalfStar) stars += '☆';
        stars += '☆'.repeat(5 - Math.ceil(rating));
        return stars;
    }
}

// ==================== NAVIGATION ====================
class Navigation {
    static async init() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger) {
            hamburger.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu?.classList.remove('active');
            });
        });

        // Update auth links based on login status
        await this.updateAuthLinks();
    }

    static async updateAuthLinks() {
        const isLoggedIn = Utils.isLoggedInSync();
        
        // Find links either by classes used in main.html or class used in landing
        const signinLink = document.querySelector('.signin-link') || document.querySelector('.nav-signin');
        const actionBtnContainer = signinLink ? signinLink.parentElement : null;
        const getStartedBtn = actionBtnContainer ? actionBtnContainer.querySelector('.btn-primary, .nav-btn') : null;

        if (isLoggedIn && signinLink) {
            signinLink.innerHTML = '<i class="ri-user-line"></i> Profile';
            signinLink.href = 'dashboard.html';
            
            if (getStartedBtn) {
                getStartedBtn.innerHTML = '<i class="ri-logout-box-r-line"></i> Sign Out';
                getStartedBtn.href = '#';
                getStartedBtn.onclick = async (e) => {
                    e.preventDefault();
                    await supabase.auth.signOut();
                    localStorage.clear();
                    window.location.href = 'index.html';
                };
            }
        }
    }
}

// ==================== GLOBAL STYLES (inject animation keyframes) ====================
const styleSheet = document.createElement('style');
styleSheet.textContent = `
@keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}
@keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
}
`;
document.head.appendChild(styleSheet);

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    Navigation.init();
});
