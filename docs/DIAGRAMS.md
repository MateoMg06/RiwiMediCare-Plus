# Diagramas base

## Arquitectura

```mermaid
flowchart TD
    HTTP["Petición HTTP"] --> R["Routes y middlewares"]
    R --> C[Controller]
    C --> S["Service: reglas"]
    S --> P[Repository]
    P --> DB["Sequelize + PostgreSQL"]
```

## Modelo de datos

```mermaid
erDiagram
    USER ||--o{ RESOURCE : owns
    CATEGORY ||--o{ RESOURCE : classifies
    USER {
        uuid id PK
        string name
        string email UK
        string password
        enum role
    }
    CATEGORY {
        uuid id PK
        string name UK
        string description
    }
    RESOURCE {
        uuid id PK
        string title
        decimal price
        enum status
        uuid categoryId FK
        uuid ownerId FK
    }
```

## Código DBML para dbdiagram.io

```dbml
Enum role_enum {
  ADMIN
  USER
}

Enum resource_status {
  ACTIVE
  INACTIVE
}

Table users {
  id uuid [pk]
  name varchar(100) [not null]
  email varchar(150) [not null, unique]
  password varchar [not null]
  role role_enum [not null, default: 'USER']
  is_active boolean [not null, default: true]
  created_at timestamp [not null]
  updated_at timestamp [not null]
}

Table categories {
  id uuid [pk]
  name varchar(100) [not null, unique]
  description varchar(255)
  created_at timestamp [not null]
  updated_at timestamp [not null]
}

Table resources {
  id uuid [pk]
  title varchar(150) [not null]
  description text
  price decimal(12,2) [not null]
  status resource_status [not null, default: 'ACTIVE']
  category_id uuid [not null, ref: > categories.id]
  owner_id uuid [not null, ref: > users.id]
  created_at timestamp [not null]
  updated_at timestamp [not null]

  indexes {
    category_id
    owner_id
    status
  }
}
```
