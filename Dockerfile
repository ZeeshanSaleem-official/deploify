# /backend-deploify/Dockerfile

# Step 1: Build the Go binary
FROM golang:1.25-alpine AS builder
WORKDIR /app

# Copy dependency files first to cache them
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the code and build
COPY . .
# We build the api from the cmd/api folder
RUN go build -o /app/api ./cmd/api

# Step 2: Create a tiny image to run the binary
FROM alpine:latest
WORKDIR /app

# Install git for repo analysis and docker-cli for engine deployment
RUN apk add --no-cache git docker-cli

COPY --from=builder /app/api .

# Expose your backend port (assuming 8080)
EXPOSE 8080
CMD ["./api"]
