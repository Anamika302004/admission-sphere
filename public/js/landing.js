// ==================== LANDING PAGE ====================
class LandingPage {
    static init() {
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');

        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch();
                }
            });
        }

        this.initTypewriterAnimation();
    }

    static initTypewriterAnimation() {
        const h1 = document.querySelector('.hero h1');
        if (h1) {
            const text = h1.textContent;
            h1.textContent = '';
            h1.classList.add('typewriter-text');
            
            let i = 0;
            const typeWriter = () => {
                if (i < text.length) {
                    h1.textContent += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, 100); // Wait 100ms between each character
                }
            };
            
            // Start the typewriter effect with a small initial delay
            setTimeout(typeWriter, 500);
        }
    }

    static handleSearch() {
        const searchInput = document.getElementById('search-input');
        const query = searchInput?.value.trim();

        if (!query) {
            Utils.showAlert('Please enter a search term', 'info');
            return;
        }

        // Redirect to colleges page with search query
        window.location.href = `/colleges.html?search=${encodeURIComponent(query)}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    LandingPage.init();
});
