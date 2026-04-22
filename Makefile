.PHONY: help setup up down logs test build clean

help:
	@echo "Ko-Fi Creator Platform - Available Commands"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make setup          - Setup environment and install dependencies"
	@echo "  make install        - Install all dependencies"
	@echo ""
	@echo "Docker:"
	@echo "  make up             - Start all services with Docker Compose"
	@echo "  make down           - Stop all services"
	@echo "  make logs           - View logs from all services"
	@echo "  make build          - Build Docker images"
	@echo "  make clean          - Remove containers and volumes"
	@echo ""
	@echo "Development:"
	@echo "  make dev-backend    - Start backend in development mode"
	@echo "  make dev-frontend   - Start frontend in development mode"
	@echo "  make dev-worker     - Start worker in development mode"
	@echo ""
	@echo "Database:"
	@echo "  make migrate        - Run database migrations"
	@echo "  make seed           - Seed database with sample data"
	@echo "  make migrate-reset  - Reset database"
	@echo ""
	@echo "Testing:"
	@echo "  make test           - Run all tests"
	@echo "  make test-backend   - Run backend tests"
	@echo "  make test-frontend  - Run frontend tests"
	@echo "  make test-coverage  - Run tests with coverage"
	@echo ""
	@echo "Linting & Formatting:"
	@echo "  make lint           - Run linters"
	@echo "  make format         - Format code"
	@echo ""

setup:
	@echo "Setting up Ko-Fi Creator Platform..."
	@cp .env.example .env
	@echo "✓ Created .env file"
	@make install
	@echo "✓ Setup complete!"

install:
	@echo "Installing dependencies..."
	@cd backend && npm install
	@cd ../frontend && npm install
	@cd ../worker && npm install
	@echo "✓ Dependencies installed"

up:
	@echo "Starting services..."
	@docker-compose up -d
	@echo "✓ Services started"
	@echo ""
	@echo "Access points:"
	@echo "  Frontend: http://localhost:8081"
	@echo "  Backend:  http://localhost:3000"
	@echo "  RabbitMQ: http://localhost:15672"

down:
	@echo "Stopping services..."
	@docker-compose down
	@echo "✓ Services stopped"

logs:
	@docker-compose logs -f

build:
	@echo "Building Docker images..."
	@docker-compose build
	@echo "✓ Build complete"

clean:
	@echo "Cleaning up..."
	@docker-compose down -v
	@rm -rf backend/node_modules frontend/node_modules worker/node_modules
	@echo "✓ Cleanup complete"

dev-backend:
	@cd backend && npm run dev

dev-frontend:
	@cd frontend && npm start

dev-worker:
	@cd worker && npm run dev

migrate:
	@cd backend && npm run migrate

seed:
	@cd backend && npm run seed

migrate-reset:
	@cd backend && npm run migrate:reset

test:
	@echo "Running all tests..."
	@cd backend && npm run test
	@cd ../frontend && npm run test
	@echo "✓ Tests complete"

test-backend:
	@cd backend && npm run test

test-frontend:
	@cd frontend && npm run test

test-coverage:
	@echo "Running tests with coverage..."
	@cd backend && npm run test:coverage
	@cd ../frontend && npm run test:coverage
	@echo "✓ Coverage reports generated"

lint:
	@echo "Running linters..."
	@cd backend && npm run lint
	@cd ../frontend && npm run lint
	@echo "✓ Linting complete"

format:
	@echo "Formatting code..."
	@cd backend && npm run format
	@cd ../frontend && npm run format
	@echo "✓ Formatting complete"
