FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Copy package files first to leverage Docker cache
COPY src/package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY src/ .

# Create a non-root user and set permissions
RUN addgroup -S appgroup && adduser -S appuser -G appgroup && \
    chown -R appuser:appgroup /usr/src/app

# Switch to non-root user
USER appuser

EXPOSE 3001

CMD ["npm", "start"] 