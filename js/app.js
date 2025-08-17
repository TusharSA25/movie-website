// Global variables
let currentGenre = null;
let genres = [];
let movies = [];

// API Base URL
const API_BASE = '';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const trendingMovies = document.getElementById('trendingMovies');
const genreNav = document.getElementById('genreNav');
const genreContent = document.getElementById('genreContent');
const searchResults = document.getElementById('searchResults');
const searchMovies = document.getElementById('searchMovies');
const searchResultsText = document.getElementById('searchResultsText');
const movieModal = document.getElementById('movieModal');
const closeModal = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');

// Initialize app when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// Initialize the application
async function initializeApp() {
    try {
        showToast('Loading movies...', 'info');
        
        // Load trending movies
        await loadTrendingMovies();
        
        // Load genres
        await loadGenres();
        
        showToast('Welcome to MovieHub!', 'success');
    } catch (error) {
        console.error('Error initializing app:', error);
        showToast('Error loading content. Please refresh the page.', 'error');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Modal functionality
    closeModal.addEventListener('click', closeMovieModal);
    movieModal.addEventListener('click', function(e) {
        if (e.target === movieModal) {
            closeMovieModal();
        }
    });
    
    // Escape key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && movieModal.classList.contains('show')) {
            closeMovieModal();
        }
    });
}

// Load trending movies
async function loadTrendingMovies() {
    try {
        const response = await fetch(`${API_BASE}/api/movies/trending`);
        if (!response.ok) throw new Error('Failed to fetch trending movies');
        
        const movies = await response.json();
        displayMovies(movies, trendingMovies);
    } catch (error) {
        console.error('Error loading trending movies:', error);
        trendingMovies.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to load trending movies. Please try again later.</p>
            </div>
        `;
    }
}

// Load genres
async function loadGenres() {
    try {
        const response = await fetch(`${API_BASE}/api/genres`);
        if (!response.ok) throw new Error('Failed to fetch genres');
        
        genres = await response.json();
        displayGenreNavigation();
        
        // Load first genre by default
        if (genres.length > 0) {
            selectGenre(genres[0].id, genres[0].name);
        }
    } catch (error) {
        console.error('Error loading genres:', error);
        genreNav.innerHTML = `
            <div class="error-message">
                <p>Failed to load genres. Please try again later.</p>
            </div>
        `;
    }
}

// Display genre navigation
function displayGenreNavigation() {
    genreNav.innerHTML = genres.map(genre => `
        <button class="genre-btn" data-genre-id="${genre.id}" onclick="selectGenre(${genre.id}, '${genre.name}')">
            ${genre.name}
        </button>
    `).join('');
}

// Select and display movies for a genre
async function selectGenre(genreId, genreName) {
    try {
        // Update active genre button
        document.querySelectorAll('.genre-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-genre-id="${genreId}"]`).classList.add('active');
        
        // Show loading
        genreContent.innerHTML = `
            <div class="genre-section active">
                <h3>${genreName} Movies</h3>
                <div class="loading">
                    <i class="fas fa-spinner fa-spin"></i> Loading ${genreName.toLowerCase()} movies...
                </div>
            </div>
        `;
        
        // Fetch movies for this genre
        const response = await fetch(`${API_BASE}/api/movies/genre/${genreId}`);
        if (!response.ok) throw new Error('Failed to fetch genre movies');
        
        const movies = await response.json();
        
        // Display genre movies
        const movieGrid = document.createElement('div');
        movieGrid.className = 'movie-grid';
        displayMovies(movies, movieGrid);
        
        genreContent.innerHTML = `
            <div class="genre-section active">
                <h3>${genreName} Movies</h3>
                ${movieGrid.outerHTML}
            </div>
        `;
        
        currentGenre = genreId;
    } catch (error) {
        console.error('Error loading genre movies:', error);
        genreContent.innerHTML = `
            <div class="genre-section active">
                <h3>${genreName} Movies</h3>
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load ${genreName.toLowerCase()} movies. Please try again later.</p>
                </div>
            </div>
        `;
    }
}

// Display movies in grid format
function displayMovies(movies, container) {
    if (!movies || movies.length === 0) {
        container.innerHTML = `
            <div class="no-movies">
                <i class="fas fa-film"></i>
                <p>No movies found.</p>
            </div>
        `;
        return;
    }
    
    const moviesHTML = movies.map(movie => createMovieCard(movie)).join('');
    container.innerHTML = moviesHTML;
}

// Create movie card HTML
function createMovieCard(movie) {
    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };
    
    // Create a shorter description (first 150 characters)
    const shortDescription = movie.description && movie.description.length > 150 
        ? movie.description.substring(0, 150) + '...' 
        : movie.description || 'No description available';
    
    return `
        <div class="movie-card" onclick="openMovieModal(${movie.id})">
            <img src="${movie.poster_url}" alt="${movie.title}" class="movie-poster" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-meta">
                    <span class="movie-year">${movie.release_year}</span>
                    <div class="movie-rating">
                        <i class="fas fa-star"></i>
                        <span>${movie.rating}</span>
                    </div>
                </div>
                <div class="movie-genre">${movie.genre_name} • ${formatDuration(movie.duration_minutes)}</div>
                <p class="movie-description">${shortDescription}</p>
            </div>
        </div>
    `;
}

// Handle search functionality
async function handleSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        showToast('Please enter a search term', 'warning');
        return;
    }
    
    try {
        // Show search results section
        searchResults.style.display = 'block';
        searchResultsText.textContent = `Searching for "${query}"...`;
        searchMovies.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i> Searching movies...
            </div>
        `;
        
        // Scroll to search results
        searchResults.scrollIntoView({ behavior: 'smooth' });
        
        // Fetch search results
        const response = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('Search failed');
        
        const movies = await response.json();
        
        // Update search results
        searchResultsText.textContent = `Found ${movies.length} result${movies.length !== 1 ? 's' : ''} for "${query}"`;
        displayMovies(movies, searchMovies);
        
    } catch (error) {
        console.error('Error searching movies:', error);
        searchResultsText.textContent = 'Search failed. Please try again.';
        searchMovies.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Search failed. Please try again later.</p>
            </div>
        `;
    }
}

// Open movie details modal
async function openMovieModal(movieId) {
    try {
        // Show modal with loading
        movieModal.classList.add('show');
        modalBody.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i> Loading movie details...
            </div>
        `;
        
        // Fetch movie details
        const response = await fetch(`${API_BASE}/api/movies/${movieId}`);
        if (!response.ok) throw new Error('Failed to fetch movie details');
        
        const movie = await response.json();
        displayMovieDetails(movie);
        
    } catch (error) {
        console.error('Error loading movie details:', error);
        modalBody.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to load movie details. Please try again later.</p>
            </div>
        `;
    }
}

// Display movie details in modal
function displayMovieDetails(movie) {
    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };
    
    const streamingPlatformsHTML = movie.streaming_platforms && movie.streaming_platforms.length > 0 
        ? `
            <div class="streaming-platforms">
                <h3><i class="fas fa-tv"></i> Where to Watch</h3>
                <div class="platforms-grid">
                    ${movie.streaming_platforms.map(platform => `
                        <div class="platform-card" onclick="window.open('${platform.website_url}', '_blank')">
                            <div class="platform-name">
                                <i class="fas fa-play-circle"></i> ${platform.name}
                            </div>
                            <div class="platform-price">
                                ${platform.rental_price ? `Rent: $${platform.rental_price}` : ''}
                                ${platform.rental_price && platform.purchase_price ? ' • ' : ''}
                                ${platform.purchase_price ? `Buy: $${platform.purchase_price}` : ''}
                                ${!platform.rental_price && !platform.purchase_price ? 'Subscription' : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `
        : '<p style="text-align: center; color: rgba(255,255,255,0.6); margin: 2rem 0;">Streaming information not available</p>';
    
    modalBody.innerHTML = `
        <div class="movie-detail">
            <img src="${movie.poster_url}" alt="${movie.title}" class="movie-detail-poster">
            <div class="movie-detail-info">
                <h1>${movie.title}</h1>
                
                <div class="movie-detail-meta">
                    <div class="meta-item">
                        <span class="meta-label">Rating</span>
                        <span class="meta-value">
                            <i class="fas fa-star" style="color: #ffd700;"></i> 
                            ${movie.rating}/10
                        </span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Year</span>
                        <span class="meta-value">${movie.release_year}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Duration</span>
                        <span class="meta-value">${formatDuration(movie.duration_minutes)}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Genre</span>
                        <span class="meta-value">${movie.genre_name}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Director</span>
                        <span class="meta-value">${movie.director}</span>
                    </div>
                </div>
                
                <div class="movie-description">
                    <h3>Description</h3>
                    <p>${movie.description && movie.description.length > 150 
                        ? movie.description.substring(0, 150) + '...' 
                        : movie.description || 'No description available'}</p>
                </div>
                
                <div class="movie-cast">
                    <h3>Cast</h3>
                    <p>${movie.cast}</p>
                </div>
                
                ${streamingPlatformsHTML}
            </div>
        </div>
    `;
}

// Close movie modal
function closeMovieModal() {
    movieModal.classList.remove('show');
    setTimeout(() => {
        modalBody.innerHTML = '';
    }, 300);
}

// Utility functions
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

function showAbout() {
    alert('MovieHub - Your ultimate destination for movie discovery!\n\nFeatures:\n• Browse trending movies\n• Explore movies by genre\n• Search for specific movies\n• Find streaming platforms\n• Get detailed movie information\n\nBuilt with Node.js, Express, SQLite, and modern web technologies.');
}

// Toast notification system
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove toast after 4 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => {
            if (toast.parentElement) {
                toast.parentElement.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

// Enhanced error handling for images - use full card layout instead of fallback image
document.addEventListener('error', function(e) {
    if (e.target.tagName === 'IMG' && e.target.classList.contains('movie-poster')) {
        // Find the parent movie card and add no-image class
        const movieCard = e.target.closest('.movie-card');
        if (movieCard) {
            movieCard.classList.add('no-image');
        }
    }
}, true);

// Also check for images that load but are too small or invalid
document.addEventListener('load', function(e) {
    if (e.target.tagName === 'IMG' && e.target.classList.contains('movie-poster')) {
        // Check if image is too small (likely a placeholder or error image)
        if (e.target.naturalWidth < 100 || e.target.naturalHeight < 100) {
            const movieCard = e.target.closest('.movie-card');
            if (movieCard) {
                movieCard.classList.add('no-image');
            }
        }
    }
}, true);

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});


// Performance optimization: Lazy loading for images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    // This will be applied to future lazy images
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    });
}
