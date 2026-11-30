# --- Build: JDK 21 + Maven 3.9 ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

# --- Runtime: JRE 21, usuario no root ---
FROM eclipse-temurin:21-jre
RUN groupadd --system pixieemix && useradd --system --gid pixieemix --home-dir /app pixieemix
WORKDIR /app
COPY --from=build /build/target/pixieemix-api-1.0.0.jar /app/app.jar
USER pixieemix
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
