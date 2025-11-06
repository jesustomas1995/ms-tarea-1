const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// GET /api/task-types - Obtener todos los tipos de tareas
router.get('/', (req, res) => {
  const db = getDatabase();
  
  db.all('SELECT * FROM task_types ORDER BY name', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET /api/task-types/:id - Obtener un tipo de tarea por ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get('SELECT * FROM task_types WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Task type not found' });
    }
    res.json(row);
  });
});

// POST /api/task-types - Crear un nuevo tipo de tarea
router.post('/', (req, res) => {
  const db = getDatabase();
  const { name, description, color } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  db.run(
    'INSERT INTO task_types (name, description, color) VALUES (?, ?, ?)',
    [name, description || null, color || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Task type with this name already exists' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        name,
        description,
        color
      });
    }
  );
});

// PUT /api/task-types/:id - Actualizar un tipo de tarea
router.put('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { name, description, color } = req.body;
  
  const updates = [];
  const values = [];
  
  if (name) {
    updates.push('name = ?');
    values.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }
  if (color !== undefined) {
    updates.push('color = ?');
    values.push(color);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);
  
  db.run(
    `UPDATE task_types SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Task type not found' });
      }
      res.json({ message: 'Task type updated successfully' });
    }
  );
});

// DELETE /api/task-types/:id - Eliminar un tipo de tarea
router.delete('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.run('DELETE FROM task_types WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task type not found' });
    }
    res.json({ message: 'Task type deleted successfully' });
  });
});

module.exports = router;

