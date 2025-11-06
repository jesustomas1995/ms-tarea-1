const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./database');
const tasksRouter = require('./routes/tasks');
const { initializeCircuitBreaker } = require('./utils/circuitBreaker');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Inicializar Circuit Breaker
initializeCircuitBreaker();

// Routes
app.use('/api/tasks', tasksRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'tasks-service' });
});

app.listen(PORT, () => {
  console.log(`Tasks Service running on port ${PORT}`);
});

