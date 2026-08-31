# GitFlow and delivery

## Branches

- `main`: stable, deliverable version.
- `develop`: integration branch.
- `feature/<name>`: one specific feature.
- `fix/<name>`: one specific defect correction.

## Recommended setup

```bash
git init
git add .
git commit -m "chore: initialize backend project"
git branch -M main
git switch -c develop
git switch -c feature/authentication
```

## Useful Conventional Commits

```text
feat(auth): implement JWT authentication
feat(requests): add supply request lifecycle
feat(database): define medicare model associations
docs(swagger): document API endpoints
fix(validation): reject requests without enough stock
chore(docker): add PostgreSQL compose service
```

Create small commits after verifiable results. Before delivery:

```bash
npm run build
git status
git log --oneline --decorate -10
```

Never commit `.env`, `node_modules`, `dist`, or real credentials.
