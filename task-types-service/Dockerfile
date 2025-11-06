FROM node:18-alpine

# Instalar curl para healthchecks
RUN apk add --no-cache curl

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install --production

# Copiar código de la aplicación
COPY . .

# Crear directorio para la base de datos
RUN mkdir -p data

# Exponer puerto
EXPOSE 3002

# Comando para iniciar la aplicación
CMD ["node", "src/index.js"]

