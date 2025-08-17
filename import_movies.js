const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database connection
const dbPath = path.join(__dirname, 'database', 'movies.db');
const db = new sqlite3.Database(dbPath);

// Function to parse CSV
function parseCSV(csvContent) {
    const lines = csvContent.split('\n');
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    
    const movies = [];
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        
        // Handle CSV parsing with quoted values that may contain commas
        const values = [];
        let current = '';
        let inQuotes = false;
        
        for (let j = 0; j < lines[i].length; j++) {
            const char = lines[i][j];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim()); // Add the last value
        
        if (values.length >= headers.length - 1) {
            const movie = {};
            headers.forEach((header, index) => {
                movie[header] = values[index] || '';
            });
            movies.push(movie);
        }
    }
    
    return movies;
}

// Function to extract runtime in minutes
function parseRuntime(runtime) {
    if (!runtime) return null;
    const match = runtime.match(/(\d+)/);
    return match ? parseInt(match[1]) : null;
}

// Function to clean and prepare cast
function prepareCast(star1, star2, star3, star4) {
    const cast = [star1, star2, star3, star4]
        .filter(star => star && star.trim() && star.trim() !== '')
        .join(', ');
    return cast || null;
}

// Function to get or create genre
function getOrCreateGenre(genreString, callback) {
    if (!genreString || genreString.trim() === '') {
        return callback(null, 1); // Default to first genre (Action)
    }
    
    // Take the first genre from comma-separated list
    const firstGenre = genreString.split(',')[0].trim();
    
    // Check if genre exists
    db.get('SELECT id FROM genres WHERE name = ?', [firstGenre], (err, row) => {
        if (err) return callback(err);
        
        if (row) {
            callback(null, row.id);
        } else {
            // Create new genre
            db.run('INSERT INTO genres (name, description) VALUES (?, ?)', 
                [firstGenre, `${firstGenre} movies`], 
                function(err) {
                    if (err) return callback(err);
                    callback(null, this.lastID);
                }
            );
        }
    });
}

// Function to import a single movie
function importMovie(movieData, callback) {
    console.log(`Processing: ${movieData.Series_Title}...`);
    
    getOrCreateGenre(movieData.Genre, (err, genreId) => {
        if (err) return callback(err);
        
        const insertQuery = `
            INSERT OR REPLACE INTO movies 
            (title, description, release_year, rating, duration_minutes, poster_url, 
             director, cast, genre_id, backdrop_url, trailer_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const params = [
            movieData.Series_Title || 'Unknown Title',
            movieData.Overview || 'No description available',
            parseInt(movieData.Released_Year) || null,
            parseFloat(movieData.IMDB_Rating) || null,
            parseRuntime(movieData.Runtime),
            movieData.Poster_Link || null,
            movieData.Director || 'Unknown Director',
            prepareCast(movieData.Star1, movieData.Star2, movieData.Star3, movieData.Star4),
            genreId,
            null, // backdrop_url - not available in dataset
            null  // trailer_url - not available in dataset
        ];
        
        db.run(insertQuery, params, function(err) {
            if (err) {
                console.error(`Error inserting ${movieData.Series_Title}:`, err.message);
                return callback(err);
            }
            console.log(`✓ Imported: ${movieData.Series_Title}`);
            callback(null, this.lastID);
        });
    });
}

// Main import function
async function importMovies() {
    try {
        console.log('🎬 Starting movie import process...');
        
        // Read CSV file
        const csvContent = fs.readFileSync('imdb_top_1000.csv', 'utf8');
        const movies = parseCSV(csvContent);
        
        console.log(`📊 Found ${movies.length} movies to import`);
        
        // Clear existing sample movies (keep genres and platforms)
        await new Promise((resolve, reject) => {
            db.run('DELETE FROM movie_streaming_platforms', (err) => {
                if (err) reject(err);
                else {
                    db.run('DELETE FROM movies', (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                }
            });
        });
        
        console.log('🧹 Cleared existing movies');
        
        // Import movies one by one to avoid overwhelming the database
        let importedCount = 0;
        let errorCount = 0;
        
        for (const movie of movies) {
            try {
                await new Promise((resolve, reject) => {
                    importMovie(movie, (err, movieId) => {
                        if (err) {
                            errorCount++;
                            console.error(`❌ Failed to import ${movie.Series_Title}:`, err.message);
                            resolve(); // Continue with next movie
                        } else {
                            importedCount++;
                            resolve();
                        }
                    });
                });
                
                // Add small delay to prevent overwhelming the database
                await new Promise(resolve => setTimeout(resolve, 10));
                
            } catch (error) {
                errorCount++;
                console.error(`❌ Error processing ${movie.Series_Title}:`, error.message);
            }
        }
        
        console.log('\n🎉 Import completed!');
        console.log(`✅ Successfully imported: ${importedCount} movies`);
        console.log(`❌ Errors encountered: ${errorCount} movies`);
        
        // Display genre count
        db.all('SELECT name, COUNT(*) as count FROM genres g LEFT JOIN movies m ON g.id = m.genre_id GROUP BY g.id, g.name ORDER BY count DESC', (err, rows) => {
            if (!err && rows) {
                console.log('\n📊 Movies by genre:');
                rows.forEach(row => {
                    console.log(`  ${row.name}: ${row.count} movies`);
                });
            }
        });
        
    } catch (error) {
        console.error('💥 Fatal error during import:', error);
    } finally {
        db.close((err) => {
            if (err) {
                console.error('Error closing database:', err);
            } else {
                console.log('📦 Database connection closed');
            }
        });
    }
}

// Run the import
importMovies();
