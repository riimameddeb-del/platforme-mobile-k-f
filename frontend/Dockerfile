FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build Expo Web
ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_SOCKET_URL
ARG EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG EXPO_PUBLIC_GOOGLE_CLIENT_ID
ARG EXPO_PUBLIC_GITHUB_CLIENT_ID

ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
ENV EXPO_PUBLIC_SOCKET_URL=$EXPO_PUBLIC_SOCKET_URL
ENV EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=$EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV EXPO_PUBLIC_GOOGLE_CLIENT_ID=$EXPO_PUBLIC_GOOGLE_CLIENT_ID
ENV EXPO_PUBLIC_GITHUB_CLIENT_ID=$EXPO_PUBLIC_GITHUB_CLIENT_ID

RUN npx expo export --platform web

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install serve to run the web app (v13 uses plain port numbers with -l)
RUN npm install -g serve@13

# Copy built files from builder
COPY --from=builder /app/dist ./dist

EXPOSE 8081

CMD ["serve", "-s", "dist", "-l", "8081"]
