-- Movie Database Schema

-- Genres table
CREATE TABLE IF NOT EXISTS genres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);

-- Streaming platforms table
CREATE TABLE IF NOT EXISTS streaming_platforms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    website_url VARCHAR(255),
    logo_url VARCHAR(255)
);

-- Movies table
CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    release_year INTEGER,
    rating DECIMAL(3,1),
    duration_minutes INTEGER,
    poster_url VARCHAR(255),
    backdrop_url VARCHAR(255),
    trailer_url VARCHAR(255),
    director VARCHAR(255),
    cast TEXT,
    genre_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (genre_id) REFERENCES genres(id)
);

-- Movie streaming platforms junction table
CREATE TABLE IF NOT EXISTS movie_streaming_platforms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id INTEGER,
    platform_id INTEGER,
    available_date DATE,
    rental_price DECIMAL(10,2),
    purchase_price DECIMAL(10,2),
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    FOREIGN KEY (platform_id) REFERENCES streaming_platforms(id)
);

-- Insert sample genres
INSERT OR IGNORE INTO genres (name, description) VALUES 
('Action', 'High-energy movies with thrilling sequences'),
('Comedy', 'Movies designed to make you laugh'),
('Drama', 'Serious, plot-driven movies with realistic characters'),
('Horror', 'Movies designed to frighten and create suspense'),
('Romance', 'Movies focused on love stories'),
('Sci-Fi', 'Science fiction movies with futuristic themes'),
('Thriller', 'Movies designed to keep you on the edge of your seat'),
('Adventure', 'Movies with exciting journeys and quests');

-- Insert sample streaming platforms
INSERT OR IGNORE INTO streaming_platforms (name, website_url, logo_url) VALUES 
('Netflix', 'https://netflix.com', 'https://via.placeholder.com/100x50/E50914/FFFFFF?text=Netflix'),
('Amazon Prime', 'https://primevideo.com', 'https://via.placeholder.com/100x50/00A8E1/FFFFFF?text=Prime'),
('Disney+', 'https://disneyplus.com', 'https://via.placeholder.com/100x50/113CCF/FFFFFF?text=Disney%2B'),
('HBO Max', 'https://hbomax.com', 'https://via.placeholder.com/100x50/732C7B/FFFFFF?text=HBO'),
('Hulu', 'https://hulu.com', 'https://via.placeholder.com/100x50/1CE783/FFFFFF?text=Hulu'),
('Apple TV+', 'https://tv.apple.com', 'https://via.placeholder.com/100x50/000000/FFFFFF?text=Apple'),
('BookMyShow', 'https://bookmyshow.com', 'https://via.placeholder.com/100x50/DC2626/FFFFFF?text=BookMyShow');

-- Insert sample movies
INSERT OR IGNORE INTO movies (title, description, release_year, rating, duration_minutes, poster_url, backdrop_url, trailer_url, director, cast, genre_id) VALUES 
-- Action Movies
('The Dark Knight', 'Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', 2008, 9.0, 152, 'https://via.placeholder.com/300x450/000000/FFFFFF?text=Dark+Knight', 'https://via.placeholder.com/1920x1080/333333/FFFFFF?text=Dark+Knight+Backdrop', 'https://youtube.com/watch?v=EXeTwQWrcwY', 'Christopher Nolan', 'Christian Bale, Heath Ledger, Aaron Eckhart', 1),
('Mad Max: Fury Road', 'In a post-apocalyptic wasteland, Max teams up with a mysterious woman to survive.', 2015, 8.1, 120, 'https://via.placeholder.com/300x450/FF6B35/FFFFFF?text=Mad+Max', 'https://via.placeholder.com/1920x1080/FF6B35/FFFFFF?text=Mad+Max+Backdrop', 'https://youtube.com/watch?v=hEJnMQG9ev8', 'George Miller', 'Tom Hardy, Charlize Theron', 1),
('John Wick', 'An ex-hitman comes out of retirement to track down the gangsters who killed his dog.', 2014, 7.4, 101, 'https://via.placeholder.com/300x450/000000/FFFFFF?text=John+Wick', 'https://via.placeholder.com/1920x1080/000000/FFFFFF?text=John+Wick+Backdrop', 'https://youtube.com/watch?v=C0BMx-qxsP4', 'Chad Stahelski', 'Keanu Reeves, Michael Nyqvist', 1),

-- Comedy Movies
('The Grand Budapest Hotel', 'The adventures of Gustave H, a legendary concierge at a famous European hotel.', 2014, 8.1, 99, 'https://via.placeholder.com/300x450/F7B2BD/FFFFFF?text=Grand+Budapest', 'https://via.placeholder.com/1920x1080/F7B2BD/FFFFFF?text=Grand+Budapest+Backdrop', 'https://youtube.com/watch?v=1Fg5iWmQjwk', 'Wes Anderson', 'Ralph Fiennes, F. Murray Abraham', 2),
('Superbad', 'Two co-dependent high school seniors try to score alcohol for a party.', 2007, 7.6, 113, 'https://via.placeholder.com/300x450/FFA500/FFFFFF?text=Superbad', 'https://via.placeholder.com/1920x1080/FFA500/FFFFFF?text=Superbad+Backdrop', 'https://youtube.com/watch?v=4eaZ_48ZYog', 'Greg Mottola', 'Jonah Hill, Michael Cera', 2),
('Knives Out', 'A detective investigates the death of a patriarch of an eccentric, combative family.', 2019, 7.9, 130, 'https://via.placeholder.com/300x450/8B4513/FFFFFF?text=Knives+Out', 'https://via.placeholder.com/1920x1080/8B4513/FFFFFF?text=Knives+Out+Backdrop', 'https://youtube.com/watch?v=qGqiHJTsRkQ', 'Rian Johnson', 'Daniel Craig, Chris Evans', 2),

-- Drama Movies
('The Shawshank Redemption', 'Two imprisoned men bond over years, finding solace and redemption through kindness.', 1994, 9.3, 142, 'https://via.placeholder.com/300x450/4682B4/FFFFFF?text=Shawshank', 'https://via.placeholder.com/1920x1080/4682B4/FFFFFF?text=Shawshank+Backdrop', 'https://youtube.com/watch?v=NmzuHjWmXOc', 'Frank Darabont', 'Tim Robbins, Morgan Freeman', 3),
('Forrest Gump', 'The presidencies of Kennedy and Johnson through the eyes of an Alabama man.', 1994, 8.8, 142, 'https://via.placeholder.com/300x450/228B22/FFFFFF?text=Forrest+Gump', 'https://via.placeholder.com/1920x1080/228B22/FFFFFF?text=Forrest+Gump+Backdrop', 'https://youtube.com/watch?v=bLvqoHBptjg', 'Robert Zemeckis', 'Tom Hanks, Robin Wright', 3),
('Parasite', 'A poor family cons their way into the service of a rich family.', 2019, 8.6, 132, 'https://via.placeholder.com/300x450/000000/FFFFFF?text=Parasite', 'https://via.placeholder.com/1920x1080/000000/FFFFFF?text=Parasite+Backdrop', 'https://youtube.com/watch?v=5xH0HfJHsaY', 'Bong Joon-ho', 'Song Kang-ho, Lee Sun-kyun', 3),

-- Horror Movies
('Get Out', 'A young African-American visits his white girlfriends parents for the weekend.', 2017, 7.7, 104, 'https://via.placeholder.com/300x450/8B0000/FFFFFF?text=Get+Out', 'https://via.placeholder.com/1920x1080/8B0000/FFFFFF?text=Get+Out+Backdrop', 'https://youtube.com/watch?v=DzfpyUB60YY', 'Jordan Peele', 'Daniel Kaluuya, Allison Williams', 4),
('Hereditary', 'A grieving family is haunted by tragedy and disturbing secrets.', 2018, 7.3, 127, 'https://via.placeholder.com/300x450/800080/FFFFFF?text=Hereditary', 'https://via.placeholder.com/1920x1080/800080/FFFFFF?text=Hereditary+Backdrop', 'https://youtube.com/watch?v=V6wWKNij_1M', 'Ari Aster', 'Toni Collette, Milly Shapiro', 4),

-- Sci-Fi Movies
('Inception', 'A thief who steals corporate secrets through dream-sharing technology.', 2010, 8.8, 148, 'https://via.placeholder.com/300x450/4169E1/FFFFFF?text=Inception', 'https://via.placeholder.com/1920x1080/4169E1/FFFFFF?text=Inception+Backdrop', 'https://youtube.com/watch?v=YoHD9XEInc0', 'Christopher Nolan', 'Leonardo DiCaprio, Marion Cotillard', 6),
('Blade Runner 2049', 'A young blade runner discovers a long-buried secret that leads him to track down former blade runner Rick Deckard.', 2017, 8.0, 164, 'https://via.placeholder.com/300x450/FF4500/FFFFFF?text=Blade+Runner', 'https://via.placeholder.com/1920x1080/FF4500/FFFFFF?text=Blade+Runner+Backdrop', 'https://youtube.com/watch?v=gCcx85zbxz4', 'Denis Villeneuve', 'Harrison Ford, Ryan Gosling', 6);

-- Insert movie streaming platform associations
INSERT OR IGNORE INTO movie_streaming_platforms (movie_id, platform_id, available_date, rental_price, purchase_price) VALUES 
-- The Dark Knight
(1, 1, '2023-01-01', 3.99, 14.99),
(1, 2, '2023-01-01', 3.99, 12.99),
(1, 7, '2024-01-15', NULL, NULL),

-- Mad Max: Fury Road
(2, 1, '2023-02-01', 2.99, 9.99),
(2, 3, '2023-02-01', NULL, NULL),
(2, 7, '2024-02-10', NULL, NULL),

-- John Wick
(3, 2, '2023-01-01', 3.99, 11.99),
(3, 4, '2023-01-01', NULL, NULL),

-- The Grand Budapest Hotel
(4, 1, '2023-03-01', 2.99, 8.99),
(4, 5, '2023-03-01', NULL, NULL),

-- Superbad
(5, 1, '2023-01-01', 2.99, 7.99),
(5, 2, '2023-01-01', 2.99, 7.99),

-- Knives Out
(6, 1, '2023-04-01', 3.99, 12.99),
(6, 6, '2023-04-01', NULL, NULL),

-- The Shawshank Redemption
(7, 1, '2023-01-01', 2.99, 9.99),
(7, 2, '2023-01-01', 2.99, 9.99),
(7, 4, '2023-01-01', NULL, NULL),

-- Forrest Gump
(8, 2, '2023-01-01', 3.99, 11.99),
(8, 6, '2023-01-01', NULL, NULL),

-- Parasite
(9, 5, '2023-05-01', NULL, NULL),
(9, 4, '2023-05-01', NULL, NULL),

-- Get Out
(10, 1, '2023-06-01', 2.99, 8.99),
(10, 2, '2023-06-01', 2.99, 8.99),

-- Hereditary
(11, 1, '2023-07-01', 3.99, 12.99),
(11, 6, '2023-07-01', NULL, NULL),

-- Inception
(12, 1, '2023-01-01', 3.99, 14.99),
(12, 2, '2023-01-01', 3.99, 14.99),
(12, 4, '2023-01-01', NULL, NULL),

-- Blade Runner 2049
(13, 1, '2023-08-01', 3.99, 13.99),
(13, 2, '2023-08-01', 3.99, 13.99);
