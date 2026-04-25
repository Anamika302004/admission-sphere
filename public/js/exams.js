// ==================== EXAMS PAGE ====================
class ExamsPage {
    constructor() {
        this.exams = [];
        this.filteredExams = [];
        this.currentSort = 'date';
        this.filters = { search: '', stream: '', type: '' };
    }

    async init() {
        await this.loadExams();
        this.setupEventListeners();
        this.applyFilters();
    }

    async loadExams() {
        const container = document.getElementById('exams-container');
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><p>Loading exams...</p></div>';

        try {
            // Try Supabase first
            const { data, error } = await supabase.from('exams').select('*').order('exam_date', { ascending: true });
            if (!error && data && data.length > 0) {
                this.exams = data.map(e => ({
                    id: e.id,
                    name: e.name,
                    slug: e.slug,
                    description: e.description,
                    stream: e.stream || 'General',
                    type: e.exam_type || 'entrance',
                    exam_date: e.exam_date,
                    application_deadline: e.registration_end_date,
                    conducting_body: e.conducting_body,
                    official_website: e.official_website
                }));
                console.log('[AdmitSphere] Loaded exams from Supabase:', this.exams.length);
                this.applyFilters();
                return;
            }
        } catch(e) {
            console.log('Supabase exams fetch failed, trying CSV fallback');
        }

        // Fallback to CSV
        try {
            const response = await fetch('data/simulated_exams.csv');
            const csvText = await response.text();
            const parsed = Papa.parse(csvText, { header: true });
            this.exams = parsed.data.filter(e => e.Title).map((e, i) => ({
                id: i + 1,
                name: e.Title,
                description: e.Description || '',
                stream: e.Stream || 'General',
                type: e.Level || 'National',
                exam_date: e.ExamDate || '',
                application_deadline: e.ApplyBy || '',
                conducting_body: e.Body || '',
                official_website: ''
            }));
            console.log('[AdmitSphere] Loaded exams from CSV:', this.exams.length);
            this.applyFilters();
        } catch (error) {
            console.error('Failed to load exams:', error);
            container.innerHTML = '<div class="empty-state"><p>Failed to load exams. Please try again later.</p></div>';
        }
    }

    setupEventListeners() {
        const searchInput = document.getElementById('search-filter');
        if (searchInput) searchInput.addEventListener('input', (e) => { this.filters.search = e.target.value.toLowerCase(); this.applyFilters(); });

        const streamFilter = document.getElementById('stream-filter');
        if (streamFilter) streamFilter.addEventListener('change', (e) => { this.filters.stream = e.target.value; this.applyFilters(); });

        const typeFilter = document.getElementById('type-filter');
        if (typeFilter) typeFilter.addEventListener('change', (e) => { this.filters.type = e.target.value; this.applyFilters(); });

        const sortFilter = document.getElementById('sort-filter');
        if (sortFilter) sortFilter.addEventListener('change', (e) => { this.currentSort = e.target.value; this.sortExams(); this.renderExams(); });

        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetFilters());
    }

    applyFilters() {
        this.filteredExams = this.exams.filter(exam => {
            if (this.filters.search) {
                const match = exam.name.toLowerCase().includes(this.filters.search) || (exam.description || '').toLowerCase().includes(this.filters.search);
                if (!match) return false;
            }
            if (this.filters.stream && exam.stream !== this.filters.stream) return false;
            if (this.filters.type && exam.type !== this.filters.type) return false;
            return true;
        });
        this.sortExams();
        this.renderExams();
    }

    sortExams() {
        const exams = [...this.filteredExams];
        switch (this.currentSort) {
            case 'date': exams.sort((a, b) => new Date(a.exam_date || '9999') - new Date(b.exam_date || '9999')); break;
            case 'name': exams.sort((a, b) => a.name.localeCompare(b.name)); break;
            case 'deadline': exams.sort((a, b) => new Date(a.application_deadline || '9999') - new Date(b.application_deadline || '9999')); break;
        }
        this.filteredExams = exams;
    }

    renderExams() {
        const container = document.getElementById('exams-container');
        const resultsInfo = document.getElementById('results-count');

        if (this.filteredExams.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No exams found matching your criteria.</p></div>';
            if (resultsInfo) resultsInfo.textContent = 'Showing 0 exams';
            return;
        }
        if (resultsInfo) resultsInfo.textContent = `Showing ${this.filteredExams.length} exams`;

        container.innerHTML = this.filteredExams.map(exam => {
            const today = new Date();
            const deadline = new Date(exam.application_deadline);
            const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
            const deadlineStatus = isNaN(daysLeft) ? 'TBA' : (daysLeft > 0 ? `${daysLeft} days left` : 'Closed');
            const detailsUrl = exam.id ? `exam-details.html?id=${exam.id}&name=${encodeURIComponent(exam.name)}` : `exam-details.html?name=${encodeURIComponent(exam.name)}`;

            return `
                <div class="college-card">
                    <div class="college-logo">📝</div>
                    <div class="college-info">
                        <h3>${exam.name}</h3>
                        <div class="college-location">${exam.stream} • ${exam.type}</div>
                        <div class="college-stats">
                            <div class="stat">
                                <span class="stat-value">${exam.exam_date ? Utils.formatDate(exam.exam_date) : 'TBA'}</span>
                                <span class="stat-label">Exam Date</span>
                            </div>
                            <div class="stat">
                                <span class="stat-value">${exam.application_deadline ? Utils.formatDate(exam.application_deadline) : 'TBA'}</span>
                                <span class="stat-label">Deadline</span>
                            </div>
                            <div class="stat">
                                <span class="stat-value" style="color: ${daysLeft > 0 ? 'var(--primary-color)' : '#888'};">${deadlineStatus}</span>
                                <span class="stat-label">Status</span>
                            </div>
                        </div>
                        <p style="margin-top:1rem;color:var(--text-light);font-size:0.95rem;">${exam.description || 'National level entrance examination'}</p>
                        <div class="college-actions">
                            <a href="${detailsUrl}" class="btn-primary">View Details →</a>
                        </div>
                    </div>
                </div>`;
        }).join('');
    }

    resetFilters() {
        this.filters = { search: '', stream: '', type: '' };
        this.currentSort = 'date';
        const sf = document.getElementById('search-filter'); if(sf) sf.value = '';
        const stf = document.getElementById('stream-filter'); if(stf) stf.value = '';
        const tf = document.getElementById('type-filter'); if(tf) tf.value = '';
        const sof = document.getElementById('sort-filter'); if(sof) sof.value = 'date';
        this.applyFilters();
    }
}

const examsPage = new ExamsPage();
document.addEventListener('DOMContentLoaded', () => { examsPage.init(); });
