const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'movies.db');
const schemaPath = path.join(__dirname, 'schema.sql');

// Create database and initialize schema
function initDatabase() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
                reject(err);
                return;
            }
            console.log('Connected to SQLite database');
        });

        // Read and execute schema
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        db.exec(schema, (err) => {
            if (err) {
                console.error('Error executing schema:', err);
                reject(err);
                return;
            }
            console.log('Database schema created successfully');
            
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                    reject(err);
                    return;
                }
                console.log('Database initialization completed');
                resolve();
            });
        });
    });
}

// Run initialization if this script is called directly
if (require.main === module) {
    initDatabase().catch(console.error);
}

module.exports = { initDatabase };
