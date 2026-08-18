# VelozPack — MVP de gestión para cadetería / mensajería / encomiendas

Sistema de gestión operativa para una empresa de envíos: alta de empleados y vehículos,
clientes, tickets de envío con ubicaciones y seguimiento de estados, tarifario y
liquidación de comisiones.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Zustand (persistido en `localStorage`).

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
npm run lint
```

No hace falta base de datos: los datos viven en el navegador (`localStorage`, clave
`cadeteria-mvp`) y arrancan con un juego de datos de demostración. El botón
**Restaurar demo** del encabezado vuelve todo al estado inicial.

## Estructura

```
src/
  app/                    # rutas (páginas finas: solo montan la pantalla)
    page.tsx              # panel operativo
    tickets/              # listado + detalle del envío
    clientes/  empleados/  vehiculos/  costos/  liquidaciones/
  components/
    layout/               # AppShell, Sidebar, Topbar, PageHeader, HydrationGate
    ui/                   # Button, Card, Modal, DataTable, Badge, Field, …
    dashboard/  tickets/  clientes/  empleados/  vehiculos/  costos/
  types/                  # modelo de dominio + catálogos de opciones
  store/                  # Zustand: un store con slices por dominio
    slices/               # empleados, clientes, vehículos, costos, tickets, ui
    selectors.ts          # derivados: KPIs, liquidaciones, cuentas corrientes
  api/                    # capa de acceso a datos (async) con validaciones
  lib/                    # formato, cálculo de tarifas, filtros, datos semilla
```

Un componente por archivo. Las páginas no tienen lógica: cada una monta un componente
`*Screen` que resuelve estado, filtros y modales.

### Capa `api`

`src/api/*` expone funciones **asíncronas** (`listar`, `crear`, `actualizar`, `eliminar`, …)
que hoy resuelven contra el store en memoria y concentran las reglas de negocio
(DNI/CUIT duplicado, capacidad del vehículo, transiciones de estado válidas, borrado
bloqueado si hay envíos asociados). Cuando exista un backend real solo hay que
reemplazar el cuerpo de esas funciones por un `fetch` — los componentes no cambian.

Las pantallas **leen** del store (reactivo) y **escriben** por la capa `api`.

## Módulos

| Pantalla | Qué resuelve |
|---|---|
| **Panel** | Envíos del día, pendientes de asignar, facturación, margen, ranking de cadetes |
| **Envíos** | Alta con origen/destino, filtros, asignación de cadete, cambio de estado con seguimiento |
| **Clientes** | Datos fiscales, condiciones comerciales, descuento, límite y saldo de cuenta corriente |
| **Empleados** | Datos personales, domicilio, rol, comisión, vehículo asignado, licencia y seguro |
| **Vehículos** | Catálogo de tipos: capacidad (kg / m³), costo por km, requisitos |
| **Tarifario** | Precio por servicio + zona; alerta de combinaciones sin tarifa vigente |
| **Liquidaciones** | Comisiones por cadete, efectivo a rendir, por período |

## Modelo de dominio

- **Envío (`Ticket`)** — número correlativo, cliente, servicio (express / normal /
  programado / encomienda), zona, origen y destino (`Ubicacion` con contacto y
  referencia), fechas, bultos, peso, distancia, valor declarado, forma de pago,
  desglose de costos e historial de estados.
- **Ciclo de vida** — `pendiente → asignado → retirado → en_transito → entregado`,
  con desvíos a `no_entregado` y `cancelado`. Las transiciones válidas están en
  `TRANSICIONES_ESTADO`; entregar exige receptor y no entregar exige motivo.
- **Tarifación** (`src/lib/tarifas.ts`) — la tarifa se elige por *servicio + zona*:

  ```
  base
  + km excedentes × precio/km
  + kg excedentes × precio/kg
  + seguro (% del valor declarado)
  + recargo de retorno
  − descuento comercial del cliente
  = subtotal  → + IVA 21% = total
  ```

  Sobre el subtotal se calcula la **comisión del cadete**; con el costo/km del
  vehículo se estima el **margen** del envío. El total se puede pisar a mano.

## Qué quedó fuera del MVP

Autenticación y roles reales, facturación electrónica (AFIP), hojas de ruta y
optimización de recorridos, geocodificación / mapas, app para el cadete, y
persistencia en base de datos.
