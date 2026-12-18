# BookHaven Commerce Platform

A containerized, microservices-based e-commerce application for browsing books, managing shopping carts, placing orders, and viewing order details.

Built with Java 21, Spring Boot, Spring Cloud, PostgreSQL, RabbitMQ, Keycloak, and Docker.

## Overview

BookHaven is a microservices-based commerce platform organized around independent services for catalog management, order processing, notifications, API routing, and the customer-facing storefront.

The project demonstrates service-to-service communication, OAuth2 authentication, asynchronous messaging, database migrations, scheduled background processing, resilience patterns, automated testing, containerization, and observability configuration.

## Architecture

```mermaid
flowchart TB
    User[Customer / Browser]

    subgraph Application["BookHaven Application"]
        Storefront["Storefront Webapp<br/>Spring Boot / Thymeleaf"]
        Gateway["API Gateway<br/>Spring Cloud Gateway"]
        Catalog["Catalog Service"]
        Order["Order Service"]
        Notification["Notification Service"]
    end

    subgraph Infrastructure["Infrastructure"]
        Keycloak["Keycloak<br/>Authentication"]
        CatalogDB[("Catalog PostgreSQL")]
        OrderDB[("Order PostgreSQL")]
        NotificationDB[("Notification PostgreSQL")]
        RabbitMQ["RabbitMQ"]
        MailHog["MailHog<br/>SMTP Testing"]
    end

    subgraph Observability["Observability Stack"]
        Prometheus["Prometheus"]
        Grafana["Grafana"]
        Loki["Loki"]
        Promtail["Promtail"]
        Tempo["Grafana Tempo"]
    end

    User --> Storefront
    Storefront --> Gateway
    Gateway --> Catalog
    Gateway --> Order

    Storefront -. "OAuth2" .-> Keycloak
    Order -. "JWT validation" .-> Keycloak

    Catalog --> CatalogDB
    Order --> OrderDB
    Notification --> NotificationDB

    Order --> RabbitMQ
    RabbitMQ --> Notification
    Notification --> MailHog

    Catalog -. "Metrics" .-> Prometheus
    Order -. "Metrics" .-> Prometheus
    Notification -. "Metrics" .-> Prometheus
    Gateway -. "Metrics" .-> Prometheus
    Storefront -. "Metrics" .-> Prometheus

    Promtail --> Loki
    Grafana --> Prometheus
    Grafana --> Loki
    Grafana --> Tempo
```

### Application Services

| Service | Responsibility | Local URL |
|---|---|---|
| Storefront Webapp | Customer-facing application | [http://localhost:8080](http://localhost:8080) |
| API Gateway | Routes requests to backend services | [http://localhost:8989](http://localhost:8989) |
| Catalog Service | Book catalog and product APIs | [http://localhost:8081](http://localhost:8081) |
| Order Service | Order creation, retrieval and processing | [http://localhost:8082](http://localhost:8082) |
| Notification Service | Processes order events | [http://localhost:8083](http://localhost:8083) |

The storefront communicates with backend services through the API Gateway. Catalog and Order services also have published local ports for development and API testing.

## Technology Stack

| Category | Technologies |
|---|---|
| Language | Java 21 |
| Backend | Spring Boot, Spring MVC, Spring WebFlux |
| Microservices | Spring Cloud Gateway |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL |
| Database Migrations | Flyway |
| Security | Spring Security, OAuth2, JWT, Keycloak |
| Inter-service Communication | Spring RestClient, Declarative HTTP Interfaces |
| Resilience | Resilience4j Circuit Breaker |
| Scheduling | Spring Scheduling, ShedLock |
| Messaging | RabbitMQ |
| Frontend | Thymeleaf, Alpine.js, Bootstrap |
| Containers | Docker, Docker Compose |
| Testing | JUnit 5, Testcontainers, REST Assured, MockMvc, Mockito |
| Observability | Prometheus, Grafana, Loki, Promtail, Tempo |
| API Documentation | Springdoc OpenAPI, Swagger UI |
| CI | GitHub Actions |
| Code Formatting | Spotless, Palantir Java Format |

## Features

### Catalog Management

- Browse the available book catalog.
- Retrieve book details using product codes.
- Support paginated catalog responses.
- Persist catalog data using PostgreSQL and Spring Data JPA.
- Manage database schema changes with Flyway.

### Order Management

- Create orders through REST APIs.
- Retrieve customer orders and individual order details.
- Validate incoming order requests.
- Persist orders and order items using PostgreSQL.
- Process orders using scheduled background jobs.

### Authentication and Security

- OAuth2-based login using Keycloak.
- JWT-based authentication for protected backend APIs.
- Spring Security resource-server configuration.
- Token propagation for authenticated service communication.

### Inter-service Communication

- Spring Cloud Gateway routes storefront requests to backend services.
- Order Service retrieves product information from Catalog Service using Spring RestClient.
- Storefront uses declarative HTTP service clients to communicate through the gateway.
- Resilience4j Circuit Breaker protects catalog-service calls.

### Asynchronous Messaging

- Order Service publishes order events through RabbitMQ.
- Notification Service consumes order events.
- Supports order-created, order-delivered, order-cancelled, and order-error event handling.
- ShedLock coordinates scheduled jobs across application instances.

### Monitoring and Observability

- Prometheus configuration for scraping application metrics.
- Grafana for metrics and log visualization.
- Promtail for Docker container log collection.
- Loki for centralized log storage.
- Grafana Tempo configured with OTLP and Zipkin receivers for distributed tracing.

## Project Structure

```text
bookhaven-commerce-platform/
│
├── api-gateway/
├── catalog-service/
├── order-service/
├── notification-service/
├── storefront-webapp/
│
├── deployment/
│   └── docker-compose/
│       ├── prometheus/
│       ├── promtail/
│       ├── realm-config/
│       ├── tempo/
│       ├── .env.example
│       ├── infra.yml
│       ├── apps.yml
│       └── monitoring.yml
│
├── docs/
│   └── screenshots/
│       ├── storefront-catalog.png
│       ├── cart-checkout.png
│       ├── order-status.png
│       └── order-history.png
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
├── LICENSE
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java 21
- Docker Desktop with Docker Compose
- Git
- IntelliJ IDEA or another Java IDE (optional)
- Postman or another REST client (optional)

The project includes the Maven Wrapper, so a separate Maven installation is not required.

Verify your environment:

```powershell
java -version
docker --version
docker compose version
```

## Getting Started

### 1. Clone the Repository

Replace the repository URL with your GitHub repository URL after publishing.

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/bookhaven-commerce-platform.git

cd bookhaven-commerce-platform
```

### 2. Configure Environment Variables

Create a local environment file from the example:

```powershell
Copy-Item deployment/docker-compose/.env.example deployment/docker-compose/.env
```

Set the required environment variables in your PowerShell session:

```powershell
$env:DOCKERHUB_USERNAME = "YOUR_DOCKERHUB_USERNAME"
$env:BOOKSTORE_WEBAPP_CLIENT_SECRET = Read-Host "Enter Keycloak client secret"
```

The client secret must match the Keycloak client's configured secret.

The Docker Compose configuration also uses development credentials for local infrastructure services. These are for local development only and must be replaced with secure values before any production deployment.

### 3. Start the Infrastructure and Application Services

Run the following command from the project root:

```powershell
docker compose `
  -f deployment/docker-compose/infra.yml `
  -f deployment/docker-compose/apps.yml `
  -f deployment/docker-compose/monitoring.yml `
  up -d
```

This starts the infrastructure, five application services, and the observability stack.

The Docker images must be available from the configured container registry.

### 4. Verify Running Containers

```powershell
docker compose `
  -f deployment/docker-compose/infra.yml `
  -f deployment/docker-compose/apps.yml `
  -f deployment/docker-compose/monitoring.yml `
  ps
```

View application logs:

```powershell
docker compose `
  -f deployment/docker-compose/infra.yml `
  -f deployment/docker-compose/apps.yml `
  -f deployment/docker-compose/monitoring.yml `
  logs -f
```

### 5. Access the Application

Open the storefront:

[http://localhost:8080](http://localhost:8080)

Log in through Keycloak and explore the catalog, shopping cart, checkout, and order details.

## Application and Infrastructure URLs

### Application

| Component | URL |
|---|---|
| Storefront | [http://localhost:8080](http://localhost:8080) |
| API Gateway | [http://localhost:8989](http://localhost:8989) |
| Catalog Service | [http://localhost:8081](http://localhost:8081) |
| Order Service | [http://localhost:8082](http://localhost:8082) |
| Notification Service | [http://localhost:8083](http://localhost:8083) |

### Authentication and Messaging

| Component | URL |
|---|---|
| Keycloak | [http://localhost:9191](http://localhost:9191) |
| RabbitMQ Management | [http://localhost:15672](http://localhost:15672) |
| MailHog | [http://localhost:8025](http://localhost:8025) |

### Observability

| Component | URL |
|---|---|
| Grafana | [http://localhost:3000](http://localhost:3000) |
| Prometheus | [http://localhost:9090](http://localhost:9090) |
| Loki | [http://localhost:3100](http://localhost:3100) |
| Tempo | [http://localhost:3200](http://localhost:3200) |

Development credentials and default ports are defined in the Docker Compose configuration. Change default credentials before exposing any service outside a trusted local environment.

## API Documentation

Swagger UI is available through the API Gateway:

[http://localhost:8989/swagger-ui.html](http://localhost:8989/swagger-ui.html)

OpenAPI specifications:

- Catalog API: [http://localhost:8989/v3/api-docs/catalog](http://localhost:8989/v3/api-docs/catalog)
- Order API: [http://localhost:8989/v3/api-docs/orders](http://localhost:8989/v3/api-docs/orders)

## Testing

The project uses JUnit 5 and Spring Boot testing support.

Testing libraries and tools include:

- Spring Boot Test
- Testcontainers
- PostgreSQL and RabbitMQ Testcontainers
- REST Assured
- MockMvc
- Mockito
- AssertJ
- Hamcrest
- Awaitility

### Run Tests

From the project root:

```powershell
.\mvnw.cmd test
```

### Verified Test Results

The complete Maven test run completed successfully on December 17, 2026.

| Metric | Result |
|---|---|
| Test suites | 10 |
| Tests executed | 22 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |
| Build result | SUCCESS |

Coverage includes catalog repository and REST API tests, order API and validation tests, notification event-handler tests, and application context tests.

The storefront module currently has no test class in its inspected test sources.

## Continuous Integration

The project includes five GitHub Actions workflows, one for each application service:

- API Gateway
- Catalog Service
- Order Service
- Notification Service
- Storefront Webapp

The workflows use Java 21 and Maven to verify the respective service, build Spring Boot container images, and publish images to Docker Hub when changes are pushed to the `main` branch.

Docker Hub credentials are configured using GitHub repository secrets.

These workflows build and publish container images; they do not perform deployment to a hosting platform.

## Screenshots

### Storefront and Book Catalog

Displays the BookHaven storefront and available books.

![BookHaven storefront and book catalog](docs/screenshots/storefront-catalog.png)

### Shopping Cart and Checkout

Displays the selected books, order total, customer information, delivery address, and Place Order option.

![BookHaven cart and checkout](docs/screenshots/cart-checkout.png)

### Order Status

Displays the order confirmation and current order status after placing an order.

![BookHaven order status](docs/screenshots/order-status.png)

### Order History

Displays the customer's order history.

![BookHaven order history](docs/screenshots/order-history.png)

## License

This project includes an Apache License 2.0 license file. Please review the license and applicable upstream attribution and third-party asset requirements before redistribution.

## Acknowledgements

This project was built as part of my hands-on learning journey with Spring Boot Microservices, using the SivaLabs course as a learning reference.

- [Spring Boot Microservices Course – SivaLabs](https://www.youtube.com/playlist?list=PLuNxlOYbv61g_ytin-wgkecfWDKVCEDmB)
- [SivaLabs Blog](https://sivalabs.in/)