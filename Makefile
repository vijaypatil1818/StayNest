# StayNest - run commands for the whole stack.
# Run `make` or `make help` to list targets.

SHELL := /bin/bash
.DEFAULT_GOAL := help

# Spring Boot 3.3.4 predates JDK 24+, and a newer default JDK fails at startup
# on class file versions. Find a 21 via the macOS helper, else the usual Linux
# install paths. If neither turns one up, leave JAVA_HOME alone.
JAVA_21 := $(shell /usr/libexec/java_home -v 21 2>/dev/null \
                   || ls -d /usr/lib/jvm/*java-21* /usr/lib/jvm/*-21-openjdk* 2>/dev/null | head -1)
ifneq ($(JAVA_21),)
export JAVA_HOME := $(JAVA_21)
endif

# Every backend target needs the DB and JWT settings in the environment.
# Spring Boot does not read .env itself, so source it here.
LOAD_ENV = set -a && [ -f .env ] && . ./.env; set +a

# Fail fast with a clear message if something already listens on a port (works in bash on macOS and Linux).
port_free = if (exec 3<>/dev/tcp/127.0.0.1/$(1)) 2>/dev/null; then \
	  echo "Port $(1) is already in use: $(2) is probably already running. Check with 'make health' or free it with 'make stop'."; exit 1; fi

DB_CONTAINER := staynest-mysql
# How `make db-create` authenticates to a local MySQL as an admin
MYSQL_ROOT ?= -uroot
# Must match the database named in DB_URL in .env
DB_NAME := staynest_db

.PHONY: help setup db-up db-create db-down db-logs db-shell backend \
        backend-test install frontend build test health stop clean reset

help: ## List available targets
	@echo "StayNest — make <target>"
	@echo
	@grep -E '^[a-z-]+:.*?## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'
	@echo
	@echo "First run:  make setup && make db-up && make backend"
	@echo "            (use db-create instead of db-up for a non-Docker MySQL)"
	@echo "Then, in a second terminal:  make frontend"

setup: .env ## Create .env with a generated JWT secret
	@echo "✓ .env ready. Review it, then: make db-up && make backend"

.env:
	@cp .env.example .env
	@secret=$$(openssl rand -hex 32); \
	 sed -i.bak "s|^JWT_SECRET=.*|JWT_SECRET=\"$$secret\"|" .env && rm -f .env.bak
	@echo "✓ wrote .env with a freshly generated JWT_SECRET"

# ---------------------------------------------------------------- database

# The container is created with the credentials from .env, so the backend and
# the database agree on one source of truth. Changing them afterwards needs a
# `make reset` first, since MySQL only reads these on first initialisation.
db-up: .env ## Start MySQL 8 in Docker (creates db + user on first run)
	@$(LOAD_ENV); docker start $(DB_CONTAINER) 2>/dev/null \
	 || docker run -d --name $(DB_CONTAINER) -p 3306:3306 \
	      -e MYSQL_ROOT_PASSWORD="$$DB_PASSWORD" \
	      -e MYSQL_DATABASE=$(DB_NAME) \
	      -e MYSQL_USER="$$DB_USERNAME" \
	      -e MYSQL_PASSWORD="$$DB_PASSWORD" \
	      mysql:8
	@echo "waiting for MySQL to accept connections..."
	@for i in $$(seq 60); do \
	   docker exec $(DB_CONTAINER) mysqladmin ping -h localhost --silent 2>/dev/null && break; \
	   sleep 1; \
	   [ $$i = 60 ] && { echo "MySQL did not come up; try: make db-logs"; exit 1; }; \
	 done
	@echo "✓ MySQL ready on localhost:3306"

# For a MySQL installed directly on the machine (Homebrew, apt, …) rather than
# the Docker container above. Idempotent: safe to re-run, and the ALTER USER
# resets the password when the user already exists with a different one, which
# is the usual cause of "Access denied ... (using password: YES)" at startup.
# If your root account needs a password: make db-create MYSQL_ROOT='-uroot -p'
db-create: .env ## Create the database and user in a locally installed MySQL
	@$(LOAD_ENV); mysql $(MYSQL_ROOT) -e "CREATE DATABASE IF NOT EXISTS $(DB_NAME) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS '$$DB_USERNAME'@'localhost' IDENTIFIED BY '$$DB_PASSWORD'; ALTER USER '$$DB_USERNAME'@'localhost' IDENTIFIED BY '$$DB_PASSWORD'; GRANT ALL PRIVILEGES ON $(DB_NAME).* TO '$$DB_USERNAME'@'localhost'; FLUSH PRIVILEGES;" \
	  || { echo; \
	       echo "Could not connect to MySQL as an admin using:  mysql $(MYSQL_ROOT)"; \
	       echo; \
	       echo "  'using password: NO' above means your root account HAS a password."; \
	       echo "  Re-run and let it prompt you:"; \
	       echo; \
	       echo "      make db-create MYSQL_ROOT='-uroot -p'"; \
	       echo; \
	       echo "  It must go on the make command line. Setting MYSQL_ROOT as a plain"; \
	       echo "  shell variable does not reach make; only exported ones do."; \
	       echo; \
	       exit 1; }
	@$(LOAD_ENV); mysql -u"$$DB_USERNAME" -p"$$DB_PASSWORD" $(DB_NAME) -e "SELECT 'connected as', CURRENT_USER();" 2>/dev/null \
	  || { echo "created, but connecting as $$DB_USERNAME still fails"; exit 1; }
	@echo "✓ $(DB_NAME) ready for the credentials in .env"

db-down: ## Stop the MySQL container (data is kept)
	@docker stop $(DB_CONTAINER) >/dev/null && echo "✓ stopped $(DB_CONTAINER)"

db-logs: ## Tail MySQL logs
	@docker logs -f $(DB_CONTAINER)

db-shell: ## Open a mysql prompt against the StayNest database
	@$(LOAD_ENV); if docker ps --format '{{.Names}}' 2>/dev/null | grep -qx $(DB_CONTAINER); then \
	   docker exec -it $(DB_CONTAINER) mysql -u"$$DB_USERNAME" -p"$$DB_PASSWORD" $(DB_NAME); \
	 else \
	   mysql -u"$$DB_USERNAME" -p"$$DB_PASSWORD" $(DB_NAME); \
	 fi

# ---------------------------------------------------------------- backend

backend: .env ## Run the Spring Boot API on :8080 (Flyway migrates on boot)
	@$(call port_free,8080,the backend)
	@$(LOAD_ENV); cd backend && mvn spring-boot:run

backend-test: ## Run backend tests (in-memory H2, no MySQL needed)
	@cd backend && mvn test

health: ## Check that the API is up
	@curl -fsS http://localhost:8080/api/v1/health && echo

# ---------------------------------------------------------------- frontend

install: node_modules ## Install frontend dependencies

node_modules: package.json
	@npm install
	@touch node_modules

frontend: .env node_modules ## Run the Vite dev server on :3000
	@$(call port_free,3000,the frontend)
	@npm run dev

build: node_modules ## Type check and build the production bundle
	@npm run lint && npm run build

# ---------------------------------------------------------------- misc

test: ## Run frontend and backend tests
	@npm test
	@cd backend && mvn test

stop: ## Stop whatever is serving the backend (:8080) and frontend (:3000)
	@for port in 8080 3000; do \
	   pids=$$(lsof -ti tcp:$$port -sTCP:LISTEN 2>/dev/null); \
	   if [ -n "$$pids" ]; then kill $$pids && echo "✓ stopped :$$port (pid $$pids)"; else echo "  :$$port not running"; fi; \
	 done

clean: ## Remove build output
	@rm -rf dist backend/target
	@echo "✓ removed dist/ and backend/target/"

reset: ## Delete the MySQL container and its data
	@docker rm -f $(DB_CONTAINER) 2>/dev/null && echo "✓ removed $(DB_CONTAINER)" || true
