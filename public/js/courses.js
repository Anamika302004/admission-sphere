// ==================== COURSES PAGE ====================
class CoursesPage {
    constructor() {
        this.courses = [];
        this.filteredCourses = [];
        this.currentSort = 'name';
        this.filters = {
            search: '',
            stream: '',
            level: '',
        };
    }

    async init() {
        await this.loadCourses();
        this.setupEventListeners();
        this.applyFilters();
    }

    async loadCourses() {
        const container = document.getElementById('courses-container');
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><p>Loading courses...</p></div>';

        try {
            const data = await Utils.apiCall('/courses');
            this.courses = data.data || data.courses || [];
            console.log('[v0] Loaded courses:', this.courses.length);
            this.applyFilters();
        } catch (error) {
            console.error('[v0] Failed to load courses:', error);
            container.innerHTML = '<div class="empty-state"><p>Failed to load courses. Please try again later.</p></div>';
            Utils.showAlert('Failed to load courses', 'error');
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

        // Stream filter
        const streamFilter = document.getElementById('stream-filter');
        if (streamFilter) {
            streamFilter.addEventListener('change', (e) => {
                this.filters.stream = e.target.value;
                this.applyFilters();
            });
        }

        // Level filter
        const levelFilter = document.getElementById('level-filter');
        if (levelFilter) {
            levelFilter.addEventListener('change', (e) => {
                this.filters.level = e.target.value;
                this.applyFilters();
            });
        }

        // Sort filter
        const sortFilter = document.getElementById('sort-filter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.sortCourses();
                this.renderCourses();
            });
        }

        // Reset filters
        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }
    }

    applyFilters() {
        this.filteredCourses = this.courses.filter(course => {
            // Search filter
            if (this.filters.search) {
                const searchMatch = course.name.toLowerCase().includes(this.filters.search) ||
                    (course.description || '').toLowerCase().includes(this.filters.search);
                if (!searchMatch) return false;
            }

            // Stream filter
            if (this.filters.stream && course.stream !== this.filters.stream) {
                return false;
            }

            // Level filter
            if (this.filters.level && course.level !== this.filters.level) {
                return false;
            }

            return true;
        });

        this.sortCourses();
        this.renderCourses();
    }

    sortCourses() {
        const courses = [...this.filteredCourses];

        switch (this.currentSort) {
            case 'name':
                courses.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'stream':
                courses.sort((a, b) => a.stream.localeCompare(b.stream));
                break;
            case 'level':
                const levelOrder = { 'Diploma': 0, 'Bachelor': 1, 'Master': 2 };
                courses.sort((a, b) => (levelOrder[a.level] || 0) - (levelOrder[b.level] || 0));
                break;
        }

        this.filteredCourses = courses;
    }

    renderCourses() {
        const container = document.getElementById('courses-container');
        const resultsInfo = document.getElementById('results-count');

        if (this.filteredCourses.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No courses found matching your criteria.</p></div>';
            resultsInfo.textContent = 'Showing 0 courses';
            return;
        }

        resultsInfo.textContent = `Showing ${this.filteredCourses.length} courses`;

        container.innerHTML = this.filteredCourses.map(course => `
            <div class="college-card">
                <div class="college-logo">📚</div>
                <div class="college-info">
                    <h3>${course.name}</h3>
                    <div class="college-location">
                        ${course.stream} • ${course.level}'s Degree
                    </div>
                    
                    <div class="college-stats">
                        <div class="stat">
                            <span class="stat-value">${course.duration || 'N/A'}</span>
                            <span class="stat-label">Duration</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${course.eligibility || 'N/A'}</span>
                            <span class="stat-label">Eligibility</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${course.colleges_count || '0'}</span>
                            <span class="stat-label">Colleges</span>
                        </div>
                    </div>

                    <p style="margin-top: 1rem; color: var(--text-light); font-size: 0.95rem;">
                        ${course.description || 'A comprehensive course designed to build professional skills'}
                    </p>

                    <div class="college-actions">
                        <a href="#" class="btn-secondary" onclick="saveCourse(${course.id}); return false;">
                            ❤️ Save
                        </a>
                        <a href="#" class="btn-primary">Learn More →</a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    resetFilters() {
        this.filters = {
            search: '',
            stream: '',
            level: '',
        };
        this.currentSort = 'name';

        // Reset UI
        document.getElementById('search-filter').value = '';
        document.getElementById('stream-filter').value = '';
        document.getElementById('level-filter').value = '';
        document.getElementById('sort-filter').value = 'name';

        this.applyFilters();
    }
}

function saveCourse(courseId) {
    if (!Utils.isLoggedIn()) {
        Utils.showAlert('Please log in to save courses', 'info');
        Utils.redirectToLogin();
        return;
    }

    const button = event.target.closest('.btn-secondary');
    button.classList.add('loading');

    // Simulate save
    setTimeout(() => {
        Utils.showAlert('Course saved to your list!', 'success');
        button.classList.remove('loading');
    }, 500);
}

// Initialize page
const coursesPage = new CoursesPage();
document.addEventListener('DOMContentLoaded', () => {
    coursesPage.init();
});
