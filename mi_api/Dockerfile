# Usar Node.js 20 (LTS)
FROM node:20-alpine

# Directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json primero (para cache de capas)
COPY package*.json ./

# Instalar dependencias
RUN npm install --production

# Copiar todo el código fuente
COPY . .

# Exponer el puerto
EXPOSE 3000

# Comando para iniciar
CMD ["node", "server.js"]