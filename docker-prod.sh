#!/bin/bash

# Script to run Production environment
# Usage: ./docker-prod.sh [up|down|logs|restart]

set -e

COMPOSE_FILE="docker-compose.yml"
PROD_COMPOSE_FILE="docker-compose.prod.yml"

case "${1:-up}" in
  up)
    echo "🛑 Stopping development environment if running..."
    docker-compose -f "$COMPOSE_FILE" down 2>/dev/null || true
    
    echo "🏭 Starting production environment..."
    docker-compose -f "$PROD_COMPOSE_FILE" up -d --build
    
    echo "✅ Production environment started!"
    echo "📝 Frontend: http://localhost:3001"
    echo "📝 Backend: http://localhost:3000"
    echo ""
    echo "View logs: ./docker-prod.sh logs"
    ;;
  down)
    echo "🛑 Stopping production environment..."
    docker-compose -f "$PROD_COMPOSE_FILE" down
    echo "✅ Production environment stopped!"
    ;;
  logs)
    docker-compose -f "$PROD_COMPOSE_FILE" logs -f
    ;;
  restart)
    echo "🔄 Restarting production environment..."
    docker-compose -f "$PROD_COMPOSE_FILE" down
    docker-compose -f "$PROD_COMPOSE_FILE" up -d --build
    echo "✅ Production environment restarted!"
    ;;
  *)
    echo "Usage: $0 [up|down|logs|restart]"
    echo "  up      - Start production environment (default)"
    echo "  down    - Stop production environment"
    echo "  logs    - View logs"
    echo "  restart - Restart production environment"
    exit 1
    ;;
esac

