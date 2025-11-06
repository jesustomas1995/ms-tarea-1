# Arquitectura de Microservicios - Sistema de Tareas

Este proyecto implementa una arquitectura de microservicios para la gestión de tareas, dividida en dos servicios principales con sus propias bases de datos independientes.

## Arquitectura

### Microservicios

1. **Tasks Service (Microservicio A)**: Gestión de tareas
   - Base de datos: SQLite independiente
   - Puerto: 3001 (réplicas 1 y 2)
   - Endpoints: `/api/tasks`
   - **2 réplicas** con Load Balancer

2. **Task Types Service (Microservicio B)**: Catálogo de tipos de tareas
   - Base de datos: SQLite independiente
   - Puerto: 3002
   - Endpoints: `/api/task-types`

### Componentes Adicionales

- **Load Balancer (NGINX)**: Balancea la carga entre las 2 réplicas del Tasks Service
  - Puerto: 8080
  - Estrategia: Least Connection

### Patrones Implementados

1. **Retry Pattern**: Implementado con `axios-retry`
   - 3 reintentos con exponential backoff
   - Reintenta en errores de red y códigos 5xx

2. **Circuit Breaker**: Implementado con `opossum`
   - Timeout: 3 segundos
   - Error threshold: 50%
   - Reset timeout: 30 segundos
   - Protege las llamadas HTTP entre microservicios

## Estructura del Proyecto

```
.
├── tasks-service/          # Microservicio A (Tareas)
│   ├── src/
│   │   ├── index.js
│   │   ├── database.js
│   │   ├── routes/
│   │   │   └── tasks.js
│   │   ├── services/
│   │   │   └── taskTypesService.js
│   │   └── utils/
│   │       └── circuitBreaker.js
│   ├── Dockerfile
│   └── package.json
├── task-types-service/     # Microservicio B (Tipos de Tareas)
│   ├── src/
│   │   ├── index.js
│   │   ├── database.js
│   │   └── routes/
│   │       └── taskTypes.js
│   ├── Dockerfile
│   └── package.json
├── load-balancer/          # Load Balancer NGINX
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Requisitos Previos

- Docker
- Docker Compose

## Instalación y Ejecución

### 1. Clonar o descargar el proyecto

```bash
cd "/home/jesus/Documentos/Uso Interno/maestria ucb"
```

### 2. Construir y ejecutar todos los servicios

```bash
docker-compose up --build
```

### 3. Verificar que los servicios estén corriendo

```bash
docker-compose ps
```

## Endpoints Disponibles

### Tasks Service (a través del Load Balancer)

- **Base URL**: `http://localhost:8080`

- `GET /api/tasks` - Obtener todas las tareas
- `GET /api/tasks/:id` - Obtener una tarea por ID (incluye información del tipo)
- `POST /api/tasks` - Crear una nueva tarea
  ```json
  {
    "title": "Tarea ejemplo",
    "description": "Descripción de la tarea",
    "task_type_id": 1,
    "status": "pending"
  }
  ```
- `PUT /api/tasks/:id` - Actualizar una tarea
- `DELETE /api/tasks/:id` - Eliminar una tarea
- `GET /health` - Health check

### Tasks Service (acceso directo a réplicas)

- Réplica 1: `http://localhost:3001`
- Réplica 2: `http://localhost:3003`

### Task Types Service

- **Base URL**: `http://localhost:3002`

- `GET /api/task-types` - Obtener todos los tipos de tareas
- `GET /api/task-types/:id` - Obtener un tipo de tarea por ID
- `POST /api/task-types` - Crear un nuevo tipo de tarea
  ```json
  {
    "name": "Nuevo Tipo",
    "description": "Descripción del tipo",
    "color": "#ff5733"
  }
  ```
- `PUT /api/task-types/:id` - Actualizar un tipo de tarea
- `DELETE /api/task-types/:id` - Eliminar un tipo de tarea
- `GET /health` - Health check

## Ejemplos de Uso

### Crear un tipo de tarea

```bash
curl -X POST http://localhost:3002/api/task-types \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Trabajo",
    "description": "Tareas relacionadas con el trabajo",
    "color": "#3498db"
  }'
```

### Crear una tarea (a través del Load Balancer)

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Completar proyecto",
    "description": "Finalizar el proyecto de microservicios",
    "task_type_id": 1,
    "status": "pending"
  }'
```

### Obtener todas las tareas

```bash
curl http://localhost:8080/api/tasks
```

### Obtener una tarea específica (con información del tipo)

```bash
curl http://localhost:8080/api/tasks/1
```

## Comunicación entre Microservicios

El **Tasks Service** se comunica con el **Task Types Service** para:
- Validar que un tipo de tarea existe al crear/actualizar una tarea
- Obtener información completa del tipo de tarea al consultar una tarea

Esta comunicación está protegida por:
- **Retry Pattern**: Reintentos automáticos en caso de fallos temporales
- **Circuit Breaker**: Protección contra fallos en cascada cuando el servicio está caído

## Load Balancer

El Load Balancer (NGINX) distribuye las peticiones entre las 2 réplicas del Tasks Service usando la estrategia **Least Connection**, que envía las peticiones al servidor con menos conexiones activas.

### Verificar el Load Balancer

```bash
curl http://localhost:8080/nginx-health
```

## Detener los Servicios

```bash
docker-compose down
```

Para eliminar también los volúmenes (bases de datos):

```bash
docker-compose down -v
```

## Desarrollo Local

Si deseas ejecutar los servicios localmente sin Docker:

### Tasks Service

```bash
cd tasks-service
npm install
npm start
```

### Task Types Service

```bash
cd task-types-service
npm install
npm start
```

## Notas

- Cada microservicio tiene su propia base de datos SQLite independiente
- Las bases de datos se almacenan en volúmenes de Docker para persistencia
- El Circuit Breaker se abre automáticamente cuando el 50% de las peticiones fallan
- El Circuit Breaker intenta cerrarse después de 30 segundos
- Los reintentos se realizan con exponential backoff (1s, 2s, 4s)

## Monitoreo

Puedes monitorear el estado de los circuit breakers y los reintentos a través de los logs:

```bash
docker-compose logs -f tasks-service-1
```

Los logs mostrarán:
- Intentos de reintento
- Estado del Circuit Breaker (OPEN, HALF-OPEN, CLOSED)
- Errores de comunicación entre servicios

