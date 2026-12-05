# BAW

Dog show platform: Spring Boot microservices, React frontend, deployed to Kubernetes with Helm and Argo CD.

| Folder | Content |
|---|---|
| `backend/` | user, dog, rating services, API gateway, Helm chart (`charts/baw`), local cluster setup (`cluster/`), docker-compose |
| `frontend/` | React + Vite client served by nginx |
| `.github/` | CI pipeline and Dependabot |

Previous history: `Arroyo75/BAW-backend` and `DanielWajd/BAW-frontend` (archived).

## Before your first commit

Enable the secret-scanning pre-commit hook once per clone (needs `gitleaks` on PATH or Docker running):

```
git config core.hooksPath .githooks
```

It runs Gitleaks on staged changes and blocks the commit when it finds a secret, before anything reaches this public repository.
