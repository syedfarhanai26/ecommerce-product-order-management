# =============================================================================
# Multi-stage Dockerfile for Spring Boot 4.0.10 + Java 25 (Railway / Docker Ready)
# =============================================================================
FROM maven:3.9-eclipse-temurin-25-noble AS build
WORKDIR /workspace

COPY pom.xml ./
RUN mvn -B -DskipTests dependency:go-offline

COPY src/ src/
RUN mvn -B -DskipTests package

FROM eclipse-temurin:25-jre-noble AS runtime
WORKDIR /app

RUN groupadd --system appgroup && useradd --system --gid appgroup appuser
COPY --from=build /workspace/target/ecommerce-product-order-backend-*.jar /app/app.jar
RUN chown -R appuser:appgroup /app

USER appuser
EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-Xmx384m", "-XX:+ExitOnOutOfMemoryError", "-jar", "/app/app.jar"]
