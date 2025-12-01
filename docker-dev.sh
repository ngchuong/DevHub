#!/bin/bash

# Script to run Development environment
# Usage: ./docker-dev.sh [up|down|logs|restart]

set -e

COMPOSE_FILE="docker-compose.yml"
PROD_COMPOSE_FILE="docker-compose.prod.yml"

case "${1:-up}" in
  up)
    echo "🛑 Stopping production environment if running..."
    docker-compose -f "$PROD_COMPOSE_FILE" down 2>/dev/null || true
    
    echo "🚀 Starting development environment..."
    docker-compose -f "$COMPOSE_FILE" up -d --build
    
    echo "✅ Development environment started!"
    echo "📝 Frontend: http://localhost:3001"
    echo "📝 Backend: http://localhost:3000"
    echo "📝 PgAdmin: http://localhost:8080"
    echo ""
    echo "View logs: ./docker-dev.sh logs"
    ;;
  down)
    echo "🛑 Stopping development environment..."
    docker-compose -f "$COMPOSE_FILE" down
    echo "✅ Development environment stopped!"
    ;;
  logs)
    docker-compose -f "$COMPOSE_FILE" logs -f
    ;;
  restart)
    echo "🔄 Restarting development environment..."
    docker-compose -f "$COMPOSE_FILE" down
    docker-compose -f "$COMPOSE_FILE" up -d --build
    echo "✅ Development environment restarted!"
    ;;
  *)
    echo "Usage: $0 [up|down|logs|restart]"
    echo "  up      - Start development environment (default)"
    echo "  down    - Stop development environment"
    echo "  logs    - View logs"
    echo "  restart - Restart development environment"
    exit 1
    ;;
esac

