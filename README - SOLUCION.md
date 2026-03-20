# TechCorp Soporte - Solución Challenge Técnico

##  Problemas Resueltos

| # | Problema | Solución |
|---|----------|----------|
| 1 | Botón "Resolver" no funciona en móvil (footer tapa el último ticket) | Agregado `pb-20 md:pb-0` al contenedor principal |
| 2 | Necesitan recargar la página para ver cambios de estado | Cambio de mutación a `setTickets(prev => prev.map(...))` |
| 3 | Tickets urgentes se quedan cargando infinitamente | Promesa `sendEmailNotification` corregida con `resolve()` y ejecución sin `await` |
| 4 | Fuga de datos: usuario ve tickets de otra empresa (CRÍTICO) | Filtro por `companyId` en todas las consultas + validación de permisos |

---

##  Archivos Modificados

### `app/page.tsx`
- Bug 1: Padding inferior `pb-20 md:pb-0` para móvil
- Bug 2: Actualización inmutable del estado
- Selector de usuarios con persistencia en localStorage

### `app/api/tickets/route.ts`
- Bug 4: Filtro por `companyId` usando header `x-mock-user`

### `app/api/tickets/[id]/route.ts`
- Bug 3: Promesa corregida y ejecución no bloqueante
- Bug 4: Validación de permisos antes de modificar ticket

### `prisma/seed.ts`
- Datos separados por empresa (TechCorp: 4 tickets, OtherCorp: 3 tickets)

---

##  Usuarios de Prueba

| Usuario | Empresa | Tickets |
|---------|---------|---------|
| Admin TechCorp | TechCorp |
| Admin OtherCorp | OtherCorp |

---

##  Instalación y Ejecución

```bash
npm install
npm run db:setup
npm run dev

