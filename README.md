# CloudMart MVP: Production-Grade E-Commerce Platform

CloudMart is a basic, functional e-commerce platform mapping out a full B2C shopping experience. The system is architected as a decoupled, multi-tier system leveraging relational and document databases, asynchronous message queuing, container orchestration, and real-time observability.

---

## 🌟 Key Features Implemented

1. **Authentication & Identity**:
   - Secured endpoints with JWT access tokens.
   - BCrypt password hashing.
   - Role-based authorization rules separating **CUSTOMERS** (browse, buy) and **ADMINS** (catalog configuration).

2. **Data Tier Evolution (Polyglot Persistence)**:
   - **MySQL 8.0**: Houses transactional schemas (users, products metadata, orders, order items).
   - **Redis 7.0**: Backs volatile shopping carts with client-server syncing and a strict **30-day Time-To-Live (TTL)**.
   - **MongoDB 6.0**: Stores rich unstructured specifications (HTML layouts, FAQs list) and customer ratings/reviews.
   - **Data Stitching**: Merges relational parameters and Mongo document structures into single unified JSON schemas.

3. **Event-Driven Decoupling (Kafka Messaging)**:
   - Checkout charges trigger asynchronous event dispatches to the `payment.completed` topic.
   - **Order Consumer**: Listens to events, sets the SQL record status to `CONFIRMED` inside safe transaction bounds.
   - **Notification Microservice**: Runs in isolation, subscribing to payment topics to mock client email confirmations.

4. **Container Orchestration (Kubernetes)**:
   - Declarative Deployments, Services, ConfigMaps, and Secrets.
   - Stateful database nodes deployed via StatefulSets claiming persistent storage volumes (PVCs).
   - External access configured through local NodePorts.

5. **Observability & Telemetry**:
   - Exposes JVM metrics and request latencies using Spring Boot Actuator and Micrometer Prometheus.
   - Prometheus scraper capturing health checks.
   - Grafana dashboard bindings for visual analytics.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Storefront** | React, Vite, Vanilla CSS, Lucide Icons, React Router DOM |
| **Backend Monolith** | Java 17, Spring Boot 3, Spring Security 6, Spring Data JPA |
| **Notification Service** | Java 17, Spring Boot 3, Spring Kafka |
| **Databases** | MySQL 8.0, Redis 7.0, MongoDB 6.0 |
| **Message Broker** | Apache Kafka (KRaft mode) |
| **Container Engine** | Docker, Docker Compose |
| **Orchestrator** | Kubernetes (Minikube / Kind) |
| **Telemetry** | Prometheus v2.45, Grafana v10.0 |

---

## 🚀 How to Run Locally

### Option 1: Run with Docker Compose (Recommended for Local Testing)

Prerequisites: Make sure your Docker Daemon (Docker Desktop) is active.

1. Navigate to the project root directory.
2. Build and launch the containerized stack:
   ```bash
   docker compose up --build
   ```
3. The services will bind to the following local ports:

| Service | Address | Description |
| :--- | :--- | :--- |
| **React Storefront** | [http://localhost](http://localhost) | Customer Portal & Admin Panel |
| **Spring Boot Monolith** | [http://localhost:8080](http://localhost:8080) | REST Backend Core APIs |
| **Notification Service** | `http://localhost:8085` | Asynchronous Consumer logs |
| **MySQL Database** | `localhost:3306` | SQL Schema storage |
| **Redis Cache** | `localhost:6379` | Cart caching |
| **MongoDB** | `localhost:27017` | Unstructured catalog info |
| **Apache Kafka** | `localhost:9092` | Message broker |

---

### Option 2: Deploy to Kubernetes Cluster

Prerequisites: Start your local Kubernetes cluster (e.g. Minikube):
```bash
minikube start
```

1. **Build Container Images**:
   Point your terminal docker-cli to Minikube's Docker daemon so it can locate the built images:
   ```bash
   eval $(minikube docker-env)
   ```
   Build the application containers:
   ```bash
   docker build -t cloudmart-backend:latest ./backend
   docker build -t cloudmart-notification:latest ./notification-service
   # Compile frontend mapping API requests to Backend NodePort (30080)
   docker build --build-arg VITE_API_URL=http://localhost:30080 -t cloudmart-frontend:latest ./frontend
   ```

2. **Apply Manifests**:
   Apply the Kubernetes manifest sheets in order:
   ```bash
   kubectl apply -f k8s/env-config.yaml
   kubectl apply -f k8s/databases.yaml
   kubectl apply -f k8s/kafka.yaml
   kubectl apply -f k8s/backend.yaml
   kubectl apply -f k8s/notification.yaml
   kubectl apply -f k8s/frontend.yaml
   kubectl apply -f k8s/observability.yaml
   ```

3. **Port Access (Minikube NodePorts)**:
   Since Minikube runs inside a VM, the services are exposed on NodePorts. Access the stack using `localhost` ports mapped by Minikube tunnels:

| Service | Kubernetes Type | Access Address |
| :--- | :--- | :--- |
| **React Storefront** | Service NodePort (30000) | `http://localhost:30000` (via `minikube service frontend`) |
| **Monolith Backend** | Service NodePort (30080) | `http://localhost:30080` |
| **Prometheus Metrics** | Service NodePort (30090) | `http://localhost:30090` |
| **Grafana Dashboard** | Service NodePort (32000) | `http://localhost:32000` (Default credentials: `admin` / `admin`) |
