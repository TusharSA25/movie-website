const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));

// Database connection
const dbPath = path.join(__dirname, 'database', 'movies.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
    }
});

// Routes

// Get all genres
app.get('/api/genres', (req, res) => {
    const query = 'SELECT * FROM genres ORDER BY name';
    
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching genres:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        res.json(rows);
    });
});

// Get movies by genre
app.get('/api/movies/genre/:genreId', (req, res) => {
    const genreId = req.params.genreId;
    const query = `
        SELECT m.*, g.name as genre_name 
        FROM movies m 
        JOIN genres g ON m.genre_id = g.id 
        WHERE m.genre_id = ? 
        ORDER BY m.rating DESC, m.release_year DESC
    `;
    
    db.all(query, [genreId], (err, rows) => {
        if (err) {
            console.error('Error fetching movies by genre:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        res.json(rows);
    });
});

// Get all movies for trending section
app.get('/api/movies/trending', (req, res) => {
    const query = `
        SELECT m.*, g.name as genre_name 
        FROM movies m 
        JOIN genres g ON m.genre_id = g.id 
        ORDER BY m.rating DESC 
        LIMIT 10
    `;
    
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching trending movies:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        res.json(rows);
    });
});

// Get movie details by ID
app.get('/api/movies/:id', (req, res) => {
    const movieId = req.params.id;
    
    // Get movie details with genre
    const movieQuery = `
        SELECT m.*, g.name as genre_name, g.description as genre_description
        FROM movies m 
        JOIN genres g ON m.genre_id = g.id 
        WHERE m.id = ?
    `;
    
    db.get(movieQuery, [movieId], (err, movie) => {
        if (err) {
            console.error('Error fetching movie details:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        
        if (!movie) {
            res.status(404).json({ error: 'Movie not found' });
            return;
        }
        
        // Get streaming platforms for this movie
        const platformsQuery = `
            SELECT sp.*, msp.rental_price, msp.purchase_price, msp.available_date
            FROM streaming_platforms sp
            JOIN movie_streaming_platforms msp ON sp.id = msp.platform_id
            WHERE msp.movie_id = ?
            ORDER BY sp.name
        `;
        
        db.all(platformsQuery, [movieId], (err, platforms) => {
            if (err) {
                console.error('Error fetching streaming platforms:', err);
                res.status(500).json({ error: 'Internal server error' });
                return;
            }
            
            // Combine movie data with streaming platforms
            const response = {
                ...movie,
                streaming_platforms: platforms
            };
            
            res.json(response);
        });
    });
});

// Get all streaming platforms
app.get('/api/streaming-platforms', (req, res) => {
    const query = 'SELECT * FROM streaming_platforms ORDER BY name';
    
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching streaming platforms:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        res.json(rows);
    });
});

// Search movies
app.get('/api/search', (req, res) => {
    const searchTerm = req.query.q;
    
    if (!searchTerm) {
        res.status(400).json({ error: 'Search query is required' });
        return;
    }
    
    const query = `
        SELECT m.*, g.name as genre_name 
        FROM movies m 
        JOIN genres g ON m.genre_id = g.id 
        WHERE m.title LIKE ? OR m.description LIKE ? OR m.director LIKE ? OR m.cast LIKE ?
        ORDER BY m.rating DESC
    `;
    
    const searchPattern = `%${searchTerm}%`;
    
    db.all(query, [searchPattern, searchPattern, searchPattern, searchPattern], (err, rows) => {
        if (err) {
            console.error('Error searching movies:', err);
            res.status(500).json({ error: 'Internal server error' });
            return;
        }
        res.json(rows);
    });
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Movie website server is running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
