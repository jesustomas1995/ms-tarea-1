FROM nginx:alpine

# Copiar configuración de NGINX
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Crear directorio para logs
RUN mkdir -p /var/log/nginx

# Exponer puerto 80
EXPOSE 80

# NGINX se inicia automáticamente con el comando por defecto
CMD ["nginx", "-g", "daemon off;"]

