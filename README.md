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
    recorridos/           # hojas de ruta
    clientes/  empleados/  vehiculos/  costos/  liquidaciones/
  components/
    layout/               # AppShell, Sidebar, Topbar, PageHeader, HydrationGate
    ui/                   # Button, Card, Modal, DataTable, Badge, Field, …
    dashboard/  tickets/  clientes/  empleados/  vehiculos/  costos/
    mapa/                 # mapa (MapLibre + OpenFreeMap): selector de punto y trazado de ruta
    recorridos/           # hoja de ruta optimizada por cadete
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
| **Envíos** | Alta con origen/destino ubicados en el mapa, distancia real por calle, filtros, asignación de cadete, cambio de estado con seguimiento |
| **Clientes** | Datos fiscales, condiciones comerciales, descuento, límite y saldo de cuenta corriente |
| **Empleados** | Datos personales, domicilio, rol, comisión, vehículo asignado, licencia y seguro |
| **Vehículos** | Catálogo de tipos: capacidad (kg / m³), costo por km, requisitos |
| **Tarifario** | Precio por servicio + zona; alerta de combinaciones sin tarifa vigente |
| **Hojas de ruta** | Recorrido óptimo de un cadete sobre el mapa, con prioridades y horarios |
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

## Mapas, distancias y recorridos

Todo el módulo geográfico usa servicios públicos de OpenStreetMap, sin API key ni
paquetes nuevos: MapLibre GL se descarga desde CDN recién cuando se abre un mapa
(`src/lib/maplibre.ts`).

| Qué | Servicio | Archivo |
|---|---|---|
| Tiles del mapa | OpenFreeMap (estilo *positron*) | `src/lib/maplibre.ts` |
| Buscar direcciones y resolver un punto | Photon | `src/lib/geocoding.ts` |
| Distancia y tiempo por calle, matriz de tiempos | OSRM | `src/lib/ruteo.ts` |

Cada uno está detrás de una constante con su URL: para pasar a una instancia
propia alcanza con cambiarla. **Si OSRM no responde**, el ruteo se estima con la
distancia en línea recta × 1,35 y el resultado queda marcado como *estimado* en
pantalla, así que la aplicación nunca se queda sin recorrido.

- **Ubicar un punto** — el fieldset de dirección abre un selector con buscador y
  pin arrastrable; la ubicación queda con `lat`/`lng`. El operador conserva piso,
  depto, contacto y referencia: el geocodificador solo pisa los campos de calle.
- **Distancia real** — con retiro y entrega ubicados, el alta del envío traza el
  tramo y ofrece llevar los kilómetros por calle al campo de distancia, que es el
  que tarifa. Nunca se pisa solo: el precio lo decide el operador.
- **Envíos viejos** — los que se cargaron sin pasar por el mapa no tienen
  coordenadas y quedan fuera del recorrido. La pantalla los lista y los geocodifica
  en lote con **Ubicar direcciones** (o se vuelve al juego de datos nuevo, que ya
  las trae, con **Restaurar demo**).
- **Recorrido óptimo** (`src/lib/optimizadorRecorrido.ts`) — arma las paradas del
  cadete (retiro + entrega de cada envío abierto; solo la entrega si ya lo
  retiró), pide a OSRM la matriz de tiempos y ordena con una construcción
  golosa + mejora local (mover / intercambiar paradas), siempre respetando que el
  retiro vaya antes que su entrega.

  Dos criterios:

  ```
  distancia   → minimiza los kilómetros del recorrido
  prioridad   → minimiza  tiempo total
                         + Σ peso(prioridad) × hora de llegada de cada entrega
                         + Σ peso(prioridad) × 3 × minutos de demora
                con peso  alta 4 · normal 1,5 · baja 1
  ```

  Es decir: hacer esperar a un envío de prioridad alta cuesta cuatro veces más
  que a uno de prioridad baja, así que el recorrido se estira si con eso llega
  antes; además penaliza pasarse del horario comprometido (`fechaRetiro` para los
  retiros, `fechaEntregaEstimada` para las entregas). Con los datos de demo,
  priorizar cuesta ~7 km más y adelanta media hora las tres entregas urgentes.

## Qué quedó fuera del MVP

Autenticación y roles reales, facturación electrónica (AFIP), ventanas horarias
duras y capacidad del vehículo dentro del optimizador, reparto automático de
envíos entre varios cadetes, app para el cadete, y persistencia en base de datos.
