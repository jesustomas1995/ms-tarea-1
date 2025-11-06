const CircuitBreaker = require('opossum');

let sharedCircuitBreaker = null;

// Función wrapper genérica para usar con circuit breaker
const createWrappedFunction = (fn) => {
  return async (...args) => {
    return fn(...args);
  };
};

const initializeCircuitBreaker = () => {
  if (sharedCircuitBreaker) {
    return;
  }

  // Crear una función genérica que será envuelta por el circuit breaker
  const wrappedFunction = createWrappedFunction(async () => {
    throw new Error('This should not be called directly');
  });

  const options = {
    timeout: 3000, // Tiempo de espera en ms
    errorThresholdPercentage: 50, // Porcentaje de errores antes de abrir
    resetTimeout: 30000, // Tiempo antes de intentar cerrar el circuito (30 segundos)
    rollingCountTimeout: 10000, // Ventana de tiempo para contar errores
    rollingCountBuckets: 10, // Número de buckets para contar errores
    name: 'TaskTypesServiceCircuitBreaker'
  };

  sharedCircuitBreaker = new CircuitBreaker(wrappedFunction, options);

  // Event listeners para monitoreo
  sharedCircuitBreaker.on('open', () => {
    console.log('Circuit breaker OPENED - Task Types Service is down');
  });

  sharedCircuitBreaker.on('halfOpen', () => {
    console.log('Circuit breaker HALF-OPEN - Testing Task Types Service');
  });

  sharedCircuitBreaker.on('close', () => {
    console.log('Circuit breaker CLOSED - Task Types Service is healthy');
  });

  sharedCircuitBreaker.on('failure', (error) => {
    console.log('Circuit breaker failure:', error.message);
  });
};

// Función para crear un circuit breaker específico para una función
const createCircuitBreaker = (fn, options = {}) => {
  const defaultOptions = {
    timeout: 3000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000,
    rollingCountTimeout: 10000,
    rollingCountBuckets: 10
  };

  const breaker = new CircuitBreaker(fn, { ...defaultOptions, ...options });

  breaker.on('open', () => {
    console.log(`Circuit breaker OPENED for Task Types Service`);
  });

  breaker.on('halfOpen', () => {
    console.log(`Circuit breaker HALF-OPEN for Task Types Service`);
  });

  breaker.on('close', () => {
    console.log(`Circuit breaker CLOSED for Task Types Service`);
  });

  return breaker;
};

// Circuit breaker compartido para el servicio de tipos de tareas
const getCircuitBreaker = () => {
  if (!sharedCircuitBreaker) {
    initializeCircuitBreaker();
  }
  return sharedCircuitBreaker;
};

// Función helper para ejecutar funciones con circuit breaker
const executeWithCircuitBreaker = async (fn) => {
  if (!sharedCircuitBreaker) {
    initializeCircuitBreaker();
  }

  // Crear un circuit breaker específico para esta función
  const breaker = createCircuitBreaker(fn);
  return breaker.fire();
};

module.exports = {
  initializeCircuitBreaker,
  createCircuitBreaker,
  getCircuitBreaker,
  executeWithCircuitBreaker,
  circuitBreaker: {
    fire: executeWithCircuitBreaker
  }
};

