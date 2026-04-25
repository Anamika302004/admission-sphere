// ==================== COLLEGES PAGE ====================
class CollegesPage {
    constructor() {
        this.colleges = [];
        this.filteredColleges = [];
        this.currentSort = 'rating';
        this.filters = {
            search: '',
            state: '',
            rating: '',
            premier: false,
        };
    }

    async init() {
        await this.loadColleges();
        this.setupEventListeners();
        this.applyFilters();
    }

    async loadColleges() {
        const container = document.getElementById('colleges-container');
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><p>Loading colleges...</p></div>';

        try {
            const data = await Utils.apiCall('/colleges');
            this.colleges = data.data || data.colleges || [];
            console.log('[v0] Loaded colleges:', this.colleges.length);
            this.applyFilters();
        } catch (error) {
            console.error('[v0] Failed to load colleges:', error);
            container.innerHTML = '<div class="empty-state"><p>Failed to load colleges. Please try again later.</p></div>';
            Utils.showAlert('Failed to load colleges', 'error');
        }
    }

    setupEventListeners() {
        // Search filter
        const searchInput = document.getElementById('search-filter');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value.toLowerCase();
                this.applyFilters();
            });
        }

        // State filter
        const stateFilter = document.getElementById('state-filter');
        if (stateFilter) {
            stateFilter.addEventListener('change', (e) => {
                this.filters.state = e.target.value;
                this.applyFilters();
            });
        }

        // Rating filter
        const ratingFilter = document.getElementById('rating-filter');
        if (ratingFilter) {
            ratingFilter.addEventListener('change', (e) => {
                this.filters.rating = e.target.value;
                this.applyFilters();
            });
        }

        // Premier filter
        const premierFilter = document.getElementById('premier-filter');
        if (premierFilter) {
            premierFilter.addEventListener('change', (e) => {
                this.filters.premier = e.target.checked;
                this.applyFilters();
            });
        }

        // Sort filter
        const sortFilter = document.getElementById('sort-filter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.sortColleges();
                this.renderColleges();
            });
        }

        // Reset filters
        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }
    }

    applyFilters() {
        this.filteredColleges = this.colleges.filter(college => {
            // Search filter
            if (this.filters.search) {
                const searchMatch = college.name.toLowerCase().includes(this.filters.search) ||
                    college.city.toLowerCase().includes(this.filters.search);
                if (!searchMatch) return false;
            }

            // State filter
            if (this.filters.state && college.state !== this.filters.state) {
                return false;
            }

            // Rating filter
            if (this.filters.rating) {
                if (college.rating < parseFloat(this.filters.rating)) {
                    return false;
                }
            }

            // Premier filter
            if (this.filters.premier && !college.is_premier) {
                return false;
            }

            return true;
        });

        this.sortColleges();
        this.renderColleges();
    }

    sortColleges() {
        const colleges = [...this.filteredColleges];

        switch (this.currentSort) {
            case 'rating':
                colleges.sort((a, b) => b.rating - a.rating);
                break;
            case 'name':
                colleges.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'placements':
                colleges.sort((a, b) => (b.placement_rate || 0) - (a.placement_rate || 0));
                break;
        }

        this.filteredColleges = colleges;
    }

    renderColleges() {
        const container = document.getElementById('colleges-container');
        const resultsInfo = document.getElementById('results-count');

        if (this.filteredColleges.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No colleges found matching your criteria.</p></div>';
            resultsInfo.textContent = 'Showing 0 colleges';
            return;
        }

        resultsInfo.textContent = `Showing ${this.filteredColleges.length} colleges`;

        container.innerHTML = this.filteredColleges.map(college => `
            <div class="college-card">
                <div class="college-logo">🎓</div>
                <div class="college-info">
                    <h3>${college.name}</h3>
                    <div class="college-location">
                        📍 ${college.city}, ${college.state}
                    </div>
                    <div class="college-rating">
                        <span class="stars">${Utils.generateStars(college.rating)}</span>
                        <span>${college.rating}</span>
                    </div>
                    
                    <div class="college-stats">
                        <div class="stat">
                            <span class="stat-value">${college.placement_rate || 'N/A'}%</span>
                            <span class="stat-label">Placement</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${Utils.formatCurrency(college.avg_package || 0)}</span>
                            <span class="stat-label">Avg Package</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${college.ranking || 'N/A'}</span>
                            <span class="stat-label">Ranking</span>
                        </div>
                    </div>

                    <div class="college-streams">
                        ${(college.streams || ['Engineering', 'Management']).slice(0, 3).map(stream => 
                            `<span class="stream-tag">${stream}</span>`
                        ).join('')}
                    </div>

                    <div class="college-actions">
                        <a href="#" class="btn-secondary" onclick="saveCollege(${college.id}); return false;">
                            ❤️ Save
                        </a>
                        <a href="college-detail.html?id=${college.id}" class="btn-primary">
                            View Details →
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    resetFilters() {
        this.filters = {
            search: '',
            state: '',
            rating: '',
            premier: false,
        };
        this.currentSort = 'rating';

        // Reset UI
        document.getElementById('search-filter').value = '';
        document.getElementById('state-filter').value = '';
        document.getElementById('rating-filter').value = '';
        document.getElementById('premier-filter').checked = false;
        document.getElementById('sort-filter').value = 'rating';

        this.applyFilters();
    }
}

function saveCollege(collegeId) {
    if (!Utils.isLoggedIn()) {
        Utils.showAlert('Please log in to save colleges', 'info');
        Utils.redirectToLogin();
        return;
    }

    const button = event.target.closest('.btn-secondary');
    button.classList.add('loading');

    // Simulate save
    setTimeout(() => {
        Utils.showAlert('College saved to your list!', 'success');
        button.classList.remove('loading');
    }, 500);
}

// Initialize page
const collegesPage = new CollegesPage();
document.addEventListener('DOMContentLoaded', () => {
    collegesPage.init();
});
