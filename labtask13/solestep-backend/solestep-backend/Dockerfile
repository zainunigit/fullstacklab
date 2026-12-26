
# Stage 1: Build the NestJS application
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all dependencies, including development dependencies
RUN npm ci

# Copy application source code
COPY . .

# Compile TypeScript into JavaScript
RUN npm run build


# Stage 2: Production image
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy dependency files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled application from builder stage
COPY --from=builder /app/dist ./dist

# Railway will provide the PORT environment variable
EXPOSE 3000

# Start the production application
CMD ["node", "dist/main.js"]
