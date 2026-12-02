# Stage 1: Build the Spring Boot JAR using Maven + Java 25
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Run the compiled JAR on a lightweight Java 25 runtime
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/clinic-queue-backend-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]