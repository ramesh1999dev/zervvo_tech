# ---- Base image ----
FROM node:20-alpine

# sharp needs these libs on Alpine for some platforms; node:20-alpine ships prebuilt binaries
WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm install --omit=dev

# Copy source
COPY . .

# Ensure uploads dir exists
RUN mkdir -p uploads

EXPOSE 3000

CMD ["node", "src/server.js"]
