# GitFlow y entrega

## Ramas

- `main`: versión estable/entregable.
- `develop`: integración del trabajo.
- `feature/<nombre>`: una funcionalidad concreta.
- `fix/<nombre>`: corrección de un defecto.

## Inicio recomendado

```bash
git init
git add .
git commit -m "chore: initialize backend project"
git branch -M main
git switch -c develop
git switch -c feature/authentication
```

## Conventional Commits útiles

```text
feat(auth): implement JWT authentication
feat(requests): add supply request lifecycle
feat(database): define medicare model associations
docs(swagger): document API endpoints
fix(validation): reject requests without enough stock
chore(docker): add PostgreSQL compose service
```

Haz commits pequeños después de resultados verificables. Antes de entregar:

```bash
npm run build
git status
git log --oneline --decorate -10
```

No subas `.env`, `node_modules`, `dist` ni credenciales reales.
