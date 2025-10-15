# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Set Node.js memory limit to prevent heap out of memory
# ENV NODE_OPTIONS="--max-old-space-size=16384"

# Configure npm for better network resilience
RUN npm config set registry https://registry.npmjs.org/
RUN npm config set fetch-retry-mintimeout 20000
RUN npm config set fetch-retry-maxtimeout 120000
RUN npm config set fetch-retries 5

# Install dependencies first (better caching)
COPY package*.json ./
# Try npm ci first, fallback to npm install if needed
RUN npm ci --legacy-peer-deps --network-timeout=100000 || npm install --legacy-peer-deps --network-timeout=100000

# Copy source files
COPY . .

# Set environment variables
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
ENV NODE_ENV=production
ENV NODE_PATH=${NODE_PATH}

# Build the app
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 for HTTP
EXPOSE 80

# Start Nginx server
CMD ["nginx", "-g", "daemon off;"]
