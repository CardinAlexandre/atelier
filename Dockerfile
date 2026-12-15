# The build runs on the machine's own architecture: only the last image can be for ARM
FROM --platform=$BUILDPLATFORM node:24-alpine AS web
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM --platform=$BUILDPLATFORM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /app
COPY Directory.Build.props .editorconfig ./
COPY src/ src/
RUN dotnet publish src/Atelier.Api --configuration Release --output /publish -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
WORKDIR /app
COPY --from=api /publish ./
COPY --from=web /web/dist ./wwwroot
USER $APP_UID
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --start-interval=1s \
  CMD wget --quiet --spider http://127.0.0.1:8080/api/health || exit 1
ENTRYPOINT ["dotnet", "Atelier.Api.dll"]
