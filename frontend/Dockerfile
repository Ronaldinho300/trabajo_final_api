# Etapa 1: Construcción de la aplicación
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias (incluye desarrollo para construir)
RUN npm ci

# Copiar el resto del código fuente
COPY . .

# Construir la aplicación (genera carpeta /dist)
RUN npm run build

# Etapa 2: Servir con nginx (producción)
FROM nginx:alpine

# Copiar la configuración personalizada de nginx (para SPA - rutas internas)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar los archivos construidos desde la etapa builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Exponer el puerto 80
EXPOSE 80

# Comando para iniciar nginx
CMD ["nginx", "-g", "daemon off;"]