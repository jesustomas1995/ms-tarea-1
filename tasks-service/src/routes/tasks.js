const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');
const { getTaskTypeById } = require('../services/taskTypesService');

// GET /api/tasks - Obtener todas las tareas
router.get('/', (req, res) => {
  const db = getDatabase();
  
  db.all('SELECT * FROM tasks ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET /api/tasks/:id - Obtener una tarea por ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get('SELECT * FROM tasks WHERE id = ?', [id], async (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Obtener información del tipo de tarea desde el otro microservicio
    try {
      const taskType = await getTaskTypeById(row.task_type_id);
      res.json({
        ...row,
        task_type: taskType
      });
    } catch (error) {
      res.json(row); // Retornar tarea sin tipo si falla la comunicación
    }
  });
});

// POST /api/tasks - Crear una nueva tarea
router.post('/', async (req, res) => {
  const db = getDatabase();
  const { title, description, task_type_id, status } = req.body;
  
  // Validar que el tipo de tarea existe
  try {
    await getTaskTypeById(task_type_id);
  } catch (error) {
    return res.status(400).json({ 
      error: 'Invalid task type. The task type does not exist.' 
    });
  }
  
  if (!title || !task_type_id) {
    return res.status(400).json({ error: 'Title and task_type_id are required' });
  }
  
  db.run(
    'INSERT INTO tasks (title, description, task_type_id, status) VALUES (?, ?, ?, ?)',
    [title, description || null, task_type_id, status || 'pending'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        title,
        description,
        task_type_id,
        status: status || 'pending'
      });
    }
  );
});

// PUT /api/tasks/:id - Actualizar una tarea
router.put('/:id', async (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { title, description, task_type_id, status } = req.body;
  
  // Si se actualiza el task_type_id, validar que existe
  if (task_type_id) {
    try {
      await getTaskTypeById(task_type_id);
    } catch (error) {
      return res.status(400).json({ 
        error: 'Invalid task type. The task type does not exist.' 
      });
    }
  }
  
  const updates = [];
  const values = [];
  
  if (title) {
    updates.push('title = ?');
    values.push(title);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }
  if (task_type_id) {
    updates.push('task_type_id = ?');
    values.push(task_type_id);
  }
  if (status) {
    updates.push('status = ?');
    values.push(status);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);
  
  db.run(
    `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }
      res.json({ message: 'Task updated successfully' });
    }
  );
});

// DELETE /api/tasks/:id - Eliminar una tarea
router.delete('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  });
});

module.exports = router;

