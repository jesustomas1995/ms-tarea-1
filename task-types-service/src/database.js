const sqlite3 = require('sqlite3').verbose();
const path = require('path');

let db;

const initDatabase = () => {
  const dbPath = path.join(__dirname, '../data/task_types.db');
  
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
    } else {
      console.log('Connected to SQLite database');
      createTables();
      seedData();
    }
  });
};

const createTables = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS task_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating task_types table:', err.message);
    } else {
      console.log('Task types table ready');
    }
  });
};

const seedData = () => {
  // Verificar si ya hay datos
  db.get('SELECT COUNT(*) as count FROM task_types', (err, row) => {
    if (err) {
      console.error('Error checking task types:', err.message);
      return;
    }
    
    if (row.count === 0) {
      // Insertar tipos de tareas por defecto
      const defaultTypes = [
        { name: 'Trabajo', description: 'Tareas relacionadas con el trabajo', color: '#3498db' },
        { name: 'Personal', description: 'Tareas personales', color: '#2ecc71' },
        { name: 'Estudio', description: 'Tareas de estudio', color: '#9b59b6' },
        { name: 'Urgente', description: 'Tareas urgentes', color: '#e74c3c' }
      ];
      
      const stmt = db.prepare('INSERT INTO task_types (name, description, color) VALUES (?, ?, ?)');
      
      defaultTypes.forEach(type => {
        stmt.run([type.name, type.description, type.color]);
      });
      
      stmt.finalize((err) => {
        if (err) {
          console.error('Error seeding data:', err.message);
        } else {
          console.log('Default task types seeded');
        }
      });
    }
  });
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

module.exports = {
  initDatabase,
  getDatabase
};

