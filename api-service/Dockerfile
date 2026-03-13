# Use lightweight Node image
FROM node:18-alpine

# Create working directory
WORKDIR /app

# Copy package files first (for caching dependencies)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY src ./src
COPY tests ./tests

# Expose API port
EXPOSE 8000

# Start API server
CMD ["node", "src/index.js"]