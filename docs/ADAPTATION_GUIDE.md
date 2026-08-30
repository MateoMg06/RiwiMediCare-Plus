# Guía de adaptación rápida

## 1. Extrae el dominio antes de programar (15–20 min)

Del enunciado escribe:

1. Sustantivos principales → entidades/tablas.
2. Propiedades → columnas y tipos.
3. Verbos → endpoints y casos de uso.
4. Restricciones → reglas de servicio.
5. Quién puede hacer cada acción → roles/permisos.
6. Relaciones → llaves foráneas y asociaciones.

Ejemplo: “un administrador crea espacios y un usuario reserva un espacio si está disponible”.

- Entidades: `User`, `Workspace`, `Reservation`.
- Relaciones: User 1:N Reservation; Workspace 1:N Reservation.
- Regla: no aceptar reservas solapadas.
- Permisos: ADMIN gestiona espacios; USER crea sus reservas.

## 2. Mapa de reemplazos

| Plantilla | Cámbialo por | Ejemplos |
| --- | --- | --- |
| `Category` | entidad de clasificación/maestra | Author, Brand, Type, Specialty |
| `Resource` | entidad principal del negocio | Product, Book, Workspace, Vehicle, Course |
| `ownerId` | usuario responsable | sellerId, creatorId, managerId |
| `price` | métrica numérica | capacity, stock, hourlyRate |
| `status` | estados del dominio | AVAILABLE, RESERVED, CANCELLED |

Si el problema exige una tercera entidad transaccional (`Reservation`, `Loan`, `Order`), copia las piezas de `Resource`: model, DTO, repository, service, controller y route. Regístrala en `models/index.ts` y `routes/index.ts`.

## 3. Orden seguro para hacer cambios

1. Modelo: campos, tipos, nulabilidad, FK e índices.
2. Asociación: `belongsTo`, `hasMany` o `belongsToMany` en `models/index.ts`.
3. DTO: interfaces de creación, actualización y filtros.
4. Repository: consultas, includes, filtros y orden.
5. Service: reglas de negocio y errores esperados.
6. Controller: status HTTP y formato de respuesta.
7. Route: método, path, middlewares y Swagger.
8. Seed: datos que permitan demostrar cada relación.
9. Swagger/JSDoc: documenta entradas, respuestas, seguridad y errores.

Después de cada módulo ejecuta:

```bash
npm run typecheck
npm run build
```

## 4. Relaciones Sequelize que debes recordar

### Uno a muchos

```ts
Parent.hasMany(Child, { foreignKey: 'parentId', as: 'children' });
Child.belongsTo(Parent, { foreignKey: 'parentId', as: 'parent' });
```

### Muchos a muchos

```ts
Left.belongsToMany(Right, { through: LeftRight, foreignKey: 'leftId' });
Right.belongsToMany(Left, { through: LeftRight, foreignKey: 'rightId' });
```

La tabla intermedia debe tener ambos FK. Si guarda cantidad, precio o estado, trátala como entidad real y no como una unión invisible.

## 5. Dónde colocar cada regla

| Necesidad | Lugar |
| --- | --- |
| Campo obligatorio, formato, rango | `validation.middleware.ts` |
| JWT válido | middleware `authenticate` |
| Rol permitido | middleware `authorize` |
| Registro existe | service + repository |
| Disponibilidad, stock, fechas, duplicados | service |
| Consulta/relación SQL | repository |
| Código HTTP | controller |

Nunca pongas reglas importantes solamente en el controller.

## 6. Reglas frecuentes listas para adaptar

- No crear si la FK no existe → consulta la entidad padre y devuelve 404.
- No duplicar → índice `unique` y validación previa; devuelve 409.
- No eliminar un padre con hijos → `count` en service; devuelve 409.
- Solo propietario/ADMIN → compara `ownerId` con `req.auth.id` en service.
- Stock/cupo no puede ser negativo → validación directa + transacción al descontar.
- Fechas no pueden solaparse → consulta con `Op.lt`/`Op.gt` antes de crear.
- Cambio de estado válido → define transiciones permitidas en service.

## 7. Plan recomendado para cuatro horas

| Tiempo | Resultado obligatorio |
| --- | --- |
| 0:00–0:25 | Leer, identificar entidades, reglas, roles y dibujar DER |
| 0:25–1:15 | Adaptar modelos, relaciones, DTO, validaciones y seed |
| 1:15–2:15 | CRUD principal por capas |
| 2:15–2:50 | Autenticación, permisos y reglas especiales |
| 2:50–3:20 | Swagger/JSDoc y pruebas manuales desde Swagger |
| 3:20–3:40 | Build y Docker |
| 3:40–4:00 | README, commits, revisión y entrega |

Prioridad si falta tiempo: proyecto ejecutable → persistencia/relaciones → auth/roles → regla principal → Swagger/README → extras.

## 8. Checklist antes de entregar

- [ ] `.env` no está versionado y `.env.example` sí.
- [ ] `npm run build` termina sin errores.
- [ ] Docker levanta API y PostgreSQL.
- [ ] Todas las FK tienen asociaciones correctas.
- [ ] Registro/login y `Authorize` de Swagger funcionan.
- [ ] Un USER recibe 403 en una ruta ADMIN.
- [ ] Los errores 400, 401, 403, 404 y 409 son coherentes.
- [ ] El seed permite demostrar el sistema.
- [ ] README explica instalación y credenciales.
- [ ] No hay contraseñas ni secretos en respuestas o commits.
