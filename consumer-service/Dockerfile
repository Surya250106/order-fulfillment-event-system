# Use lightweight Node.js image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY src ./src
COPY tests ./tests

# Start consumer worker
CMD ["node", "src/consumer.js"]