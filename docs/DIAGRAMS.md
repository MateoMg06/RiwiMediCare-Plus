# Diagramas de RiwiMediCare Plus

## Arquitectura

```mermaid
flowchart LR
    HTTP[Petición HTTP] --> R[Routes]
    R --> M[Middlewares]
    M --> C[Controllers]
    C --> S[Services]
    S --> P[Repositories]
    P --> ORM[Sequelize]
    ORM --> DB[(PostgreSQL)]
```

## Modelo relacional

```mermaid
erDiagram
    USER ||--o{ SUPPLY_REQUEST : creates
    CLINIC ||--o{ SUPPLY_REQUEST : requests
    WAREHOUSE ||--o{ SUPPLY_REQUEST : fulfills
    MEDICATION ||--o{ SUPPLY_REQUEST : contains
    WAREHOUSE ||--o{ INVENTORY : has
    MEDICATION ||--o{ INVENTORY : stocked_as

    USER {
        int id PK
        string name
        string email UK
        string password
        enum role
        boolean is_active
    }
    CLINIC {
        int id PK
        string name
        string nit UK
        string responsible_name
        string responsible_email
        string responsible_phone
        string address
        boolean is_active
    }
    WAREHOUSE {
        int id PK
        string name UK
        string location
        boolean is_active
    }
    MEDICATION {
        int id PK
        string name
        string code UK
        text description
        boolean is_active
    }
    INVENTORY {
        int id PK
        int warehouse_id FK
        int medication_id FK
        int quantity
        boolean is_active
    }
    SUPPLY_REQUEST {
        int id PK
        int clinic_id FK
        int medication_id FK
        int warehouse_id FK
        int requested_by_id FK
        int quantity
        enum status
        text notes
        boolean is_active
    }
```

## DBML

```dbml
Enum role_enum {
  ADMIN
  REQUEST_MANAGER
}

Enum request_status {
  PENDING
  APPROVED
  DISPATCHED
  DELIVERED
  CANCELLED
}

Table users {
  id integer [pk, increment]
  name varchar(100) [not null]
  email varchar(150) [not null, unique]
  password varchar [not null]
  role role_enum [not null, default: 'REQUEST_MANAGER']
  is_active boolean [not null, default: true]
}

Table clinics {
  id integer [pk, increment]
  name varchar(120) [not null]
  nit varchar(30) [not null, unique]
  responsible_name varchar(120) [not null]
  responsible_email varchar(150)
  responsible_phone varchar(30)
  address varchar(200)
  is_active boolean [not null, default: true]
}

Table warehouses {
  id integer [pk, increment]
  name varchar(120) [not null, unique]
  location varchar(200) [not null]
  is_active boolean [not null, default: true]
}

Table medications {
  id integer [pk, increment]
  name varchar(150) [not null]
  code varchar(50) [not null, unique]
  description text
  is_active boolean [not null, default: true]
}

Table inventories {
  id integer [pk, increment]
  warehouse_id integer [not null, ref: > warehouses.id]
  medication_id integer [not null, ref: > medications.id]
  quantity integer [not null]
  is_active boolean [not null, default: true]

  indexes {
    (warehouse_id, medication_id) [unique]
  }
}

Table supply_requests {
  id integer [pk, increment]
  clinic_id integer [not null, ref: > clinics.id]
  medication_id integer [not null, ref: > medications.id]
  warehouse_id integer [not null, ref: > warehouses.id]
  requested_by_id integer [not null, ref: > users.id]
  quantity integer [not null]
  status request_status [not null, default: 'PENDING']
  notes text
  is_active boolean [not null, default: true]
}
```
