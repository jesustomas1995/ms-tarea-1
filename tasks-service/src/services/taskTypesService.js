const axios = require('axios');
const axiosRetry = require('axios-retry').default;
const { circuitBreaker } = require('../utils/circuitBreaker');

// Configurar axios con retry
const axiosInstance = axios.create({
  baseURL: process.env.TASK_TYPES_SERVICE_URL || 'http://task-types-service:3002',
  timeout: 5000
});

// Configurar retry con exponential backoff
axiosRetry(axiosInstance, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    // Reintentar en errores de red o 5xx
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || 
           (error.response && error.response.status >= 500);
  },
  onRetry: (retryCount, error) => {
    console.log(`Retry attempt ${retryCount} for task-types-service: ${error.message}`);
  }
});

const getTaskTypeById = async (id) => {
  try {
    // Usar Circuit Breaker para envolver la llamada HTTP
    const response = await circuitBreaker.fire(() => 
      axiosInstance.get(`/api/task-types/${id}`)
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      // El servidor respondió con un código de error
      throw new Error(`Task type service error: ${error.response.status} - ${error.response.data?.error || error.message}`);
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      throw new Error('Task type service is unavailable');
    } else {
      // Error al configurar la petición
      throw new Error(`Error requesting task type: ${error.message}`);
    }
  }
};

const getAllTaskTypes = async () => {
  try {
    const response = await circuitBreaker.fire(() => 
      axiosInstance.get('/api/task-types')
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`Task type service error: ${error.response.status} - ${error.response.data?.error || error.message}`);
    } else if (error.request) {
      throw new Error('Task type service is unavailable');
    } else {
      throw new Error(`Error requesting task types: ${error.message}`);
    }
  }
};

module.exports = {
  getTaskTypeById,
  getAllTaskTypes
};

