const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./database');
const taskTypesRouter = require('./routes/taskTypes');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Routes
app.use('/api/task-types', taskTypesRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'task-types-service' });
});

app.listen(PORT, () => {
  console.log(`Task Types Service running on port ${PORT}`);
});

