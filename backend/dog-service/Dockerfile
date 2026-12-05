#local builds (docker compose): compile inside docker
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app
#security fixes newer than the base tag, non-root user and group with no shell
RUN apk upgrade --no-cache && apk add --no-cache curl &&     addgroup --system appgroup &&     adduser --system --ingroup appgroup --no-create-home appuser
USER appuser
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]

#ci: the jar built and tested by the build job, no maven downloads inside docker
FROM runtime AS ci
COPY --chown=appuser:appgroup prebuilt/app.jar app.jar

#default target, used by docker compose
FROM runtime AS local
COPY --from=build --chown=appuser:appgroup /app/target/*.jar app.jar
