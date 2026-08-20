# VelozPack — MVP de gestión para cadetería / mensajería / encomiendas

Tres aplicaciones sobre un mismo dominio: el **backoffice** de la empresa, la
**aplicación del cadete** y el **portal del cliente**. Alta de empleados y vehículos,
clientes, envíos con ubicaciones en el mapa y seguimiento de estados, hojas de ruta
optimizadas, tarifario y liquidación de comisiones.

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

### Ingresar

Todo entra por `/ingresar`, que redirige según el rol. **En la demo el usuario y la
contraseña son iguales.** La pantalla los lista y completa los campos con un clic.

| Usuario / clave | Rol | Quién es | Va a |
|---|---|---|---|
| `admin` | Administrador | Hernán Peralta | `/panel` — backoffice |
| `operador` | Operador | Carolina Ferreyra | `/panel` — backoffice |
| `cadete` | Cadete | Martín Gómez | `/cadete` — su jornada (móvil) |
| `cadete2`, `cadete3` | Cadete | Sofía Ramírez, Diego Sosa | `/cadete` |
| `cliente` | Cliente | Álvarez Abogados | `/portal` — sus envíos (móvil) |
| `cliente2`, `cliente3` | Cliente | Farmacia Del Puerto, Andrea Vera | `/portal` |

También se puede entrar con el correo del usuario en lugar del nombre de ingreso.

> **La autenticación es simulada.** Valida contra los usuarios del store, en el
> mismo navegador que guarda los datos: no hay secreto que proteger ni control de
> acceso real. Sirve para separar roles y probar los circuitos. `GuardRol` es un
> guard de navegación, no de seguridad. Cuando exista un backend, `authApi` pasa a
> ser un `fetch`, la sesión una cookie httpOnly y el corte real queda en el servidor.

## Estructura

```
src/
  app/                    # rutas (páginas finas: solo montan la pantalla)
    layout.tsx            # raíz: fuentes y toasts — nada más
    page.tsx              # home pública: promoción del servicio, sin sesión
    ingresar/             # ingreso público, redirige según el rol
    (bo)/                 # backoffice — admin y operador
      layout.tsx          #   HydrationGate + GuardRol + AppShell
      panel/              #   panel operativo
      tickets/            #   listado + detalle del envío
      recorridos/         #   hojas de ruta
      clientes/  empleados/  vehiculos/  costos/  liquidaciones/
    cadete/               # aplicación del cadete — GuardRol + ShellMovil
      envios/[id]/  perfil/
    portal/               # portal del cliente — GuardRol + ShellMovil
      pedir/  perfil/  envios/[id]/
    seguimiento/[codigo]/ # seguimiento público, sin sesión
  components/
    home/                 # home pública: hero, hoja de ruta, servicios, cobertura
    auth/                 # GuardRol, IngresoScreen, BotonSalir
    layout/               # AppShell + Sidebar/Topbar (BO), ShellMovil (cadete y
                          #   cliente), NavPublica (pantallas públicas)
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

Las tres aplicaciones comparten dominio, store y capa `api`, y se separan por route
group: el grupo `(bo)` no cambia las URLs del backoffice, así que `/tickets` sigue
siendo `/tickets`. Cada grupo pone su propio `GuardRol` y su propio marco.

**Responsive:** `/cadete` y `/portal` están pensadas para el teléfono — barra fija
arriba, navegación al alcance del pulgar, áreas seguras del dispositivo respetadas y
contenido centrado en pantallas grandes en vez de estirado. El backoffice sigue siendo
de escritorio.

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
| **Mi recorrido** (cadete) | Su hoja de ruta ordenada con mapa, y confirmación de cada paso |
| **Portal** (cliente) | Sus envíos, pedido nuevo con mapa y precio estimado, perfil y cuenta corriente |
| **Seguimiento** (público) | Estado de un envío por código, sin ingresar |
| **Home** (pública) | Promoción del servicio: servicios, cobertura, cómo viaja un envío |
| **Liquidaciones** | Comisiones por cadete, efectivo a rendir, por período |

## Home pública

`/` es la cara comercial: qué se puede mandar, hasta dónde llega y cómo viaja un
envío. No lee del store ni pide sesión, así que es la única pantalla que se
prerenderiza entera y se ve antes de que el navegador rehidrate nada. Por eso
`HydrationGate` bajó del layout raíz a cada aplicación (`(bo)`, `cadete`,
`portal`) y a las dos pantallas públicas que sí consultan datos (`ingresar` y
`seguimiento`).

La sección central cuenta el envío como una **hoja de ruta de cinco paradas** —
pendiente, asignado, retirado, en tránsito, entregado—, que son los mismos
estados que maneja el ticket: la numeración es el orden real en el que el envío
cambia de mano, no un adorno. La línea que las une se traza sola con
`animation-timeline: view()`, y donde el navegador no la soporta aparece dibujada
de entrada.

El esquema de color es el de la aplicación (`marca-*` sobre grises `slate`). Suma
una tercera familia tipográfica, **Archivo** en ancho semicondensado, solo para
titulación (`.tipo-titulo`), y usa la mono del sistema para volantas y códigos
(`.tipo-volanta`). Las fotografías son de Unsplash y se sirven desde su CDN:
`images.unsplash.com` es el único origen remoto habilitado en `next.config.ts`.

La barra de arriba (`NavPublica`) es la misma en las tres pantallas públicas
—home, seguimiento e ingreso—, así que desde cualquiera se vuelve al inicio. Sus
enlaces de sección apuntan a `/` con ancla para funcionar fuera de la home, y la
prop `actual` oculta el acceso de la pantalla en la que ya se está: en `/ingresar`
queda "Seguir un envío" y en `/seguimiento`, "Ingresar".

## Aplicación del cadete

El cadete entra en `/cadete` y ve **su recorrido del día**: el mapa con el trayecto,
las paradas numeradas en orden y, en cada una, el botón de lo que toca hacer. El
recorrido se recalcula solo después de cada confirmación, porque lo que queda por
hacer cambió. Las otras dos secciones son **Envíos** (todos los suyos, para buscar
uno puntual) y **Perfil** (vehículo, vencimientos, comisión del mes y efectivo a
rendir).

Cada parada tiene botón de mapa y de llamada al contacto — el cadete está en la calle
con una mano ocupada.

### El retorno es una tarea, no un estado

Hay dos motivos por los que algo tiene que volver al origen: el envío se contrató
**con retorno** (documentación firmada, remito conformado) o **no se pudo entregar** y
la mercadería vuelve. En los dos casos el envío ya llegó a su estado final —
`entregado` o `no_entregado`— y queda una tarea pendiente.

Por eso el retorno **no** es un estado del ciclo de vida sino un campo,
`retornoConfirmado`. Si fuera un estado, un envío entregado con retorno pendiente
dejaría de contar como entregado y se rompería la liquidación de comisiones.

`retornoPendiente(ticket)` decide si queda algo por volver, y de ahí salen tres cosas:
una **parada más en la hoja de ruta**, ubicada en el origen y siempre después de la
entrega; el envío **sigue en la lista del cadete** aunque ya esté entregado; y el
backoffice lo **avisa en el detalle** del envío.

### Qué puede hacer el cadete

`asignado → retirado → en_transito → entregado` (exige receptor) o `no_entregado`
(exige motivo), más *Dejé el retorno*. Un cadete **solo puede tocar los envíos que
tiene asignados**: `ticketsApi` lo verifica contra la sesión, no contra lo que muestre
la pantalla.

## Portal del cliente

El cliente entra en `/portal` y tiene tres secciones: **Envíos** (los suyos, en curso
o históricos), **Pedir** y **Perfil** (datos fiscales, contacto y cuenta corriente).

### El pedido entra "a confirmar"

`a_confirmar` es un estado nuevo, anterior a `pendiente`. El cliente **no elige zona,
tarifa ni forma de pago**: de la zona depende el precio y la forma de pago sale de las
condiciones comerciales de su cuenta. El portal:

- **sugiere la zona** con `zonaSugerida` (`src/lib/zonas.ts`), a partir de las
  localidades — gana el extremo más lejano, y ante la duda cae en `interior`, que es
  el supuesto conservador para el precio;
- **calcula la distancia real** por calle con el mismo mapa del backoffice;
- **muestra un precio estimado**, siempre rotulado como tal;
- **corta por límite de cuenta corriente** en el momento del pedido, no después.

El operador ve los pedidos en el panel (tarjeta *A confirmar*), corrige lo que haga
falta y recién ahí pasa el envío a `pendiente`. Confirmar exige que exista una tarifa
vigente para el par servicio + zona: sin eso el envío entraría al circuito con costo
cero.

El cliente puede cancelar su envío mientras esté `a_confirmar` o `pendiente`.

### Código de seguimiento

Cada envío nace con un `codigoSeguimiento` público (`VP-XXXXXXXX`, alfabeto sin
caracteres que se confundan al dictarlos: sin `0/O`, sin `1/I/L`). **No se deriva del
número correlativo**: quien lo tiene ve el estado sin ingresar, así que no debe poder
adivinarse probando números.

`/seguimiento/[codigo]` es público y muestra estado, movimientos, localidades y quién
recibió. **No muestra** direcciones exactas, teléfonos, precios ni qué cadete lo lleva:
el código circula por WhatsApp. Esa vista se arma a mano en `portalApi.seguimiento`
en vez de devolver el `Ticket` completo, justamente para que agregar un campo al
dominio no lo publique sin querer.

## Modelo de dominio

- **Usuario y sesión** — `Usuario` (rol `admin` / `operador` / `cadete` / `cliente`)
  vinculado a un `Empleado` o a un `Cliente`. La `Sesion` firma el historial de los
  envíos: lo que antes era un nombre fijo ahora es quien realmente hizo el cambio.
- **Envío (`Ticket`)** — número correlativo, cliente, servicio (express / normal /
  programado / encomienda), zona, origen y destino (`Ubicacion` con contacto y
  referencia), fechas, bultos, peso, distancia, valor declarado, forma de pago,
  desglose de costos e historial de estados.
- **Ciclo de vida** — `a_confirmar → pendiente → asignado → retirado → en_transito → entregado`,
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
  cadete (retiro + entrega de cada envío abierto, solo la entrega si ya lo retiró, y
  una parada de retorno al origen si quedó algo por devolver), pide a OSRM la matriz
  de tiempos y ordena con una construcción
  golosa + mejora local (mover / intercambiar paradas), respetando siempre el orden
  natural: no se entrega lo que no se retiró, ni se vuelve al origen antes de haber
  pasado por la entrega.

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

Autenticación real (ver la nota de arriba), ABM de usuarios, facturación
electrónica (AFIP), ventanas horarias duras y capacidad del vehículo dentro del
optimizador, reparto automático de envíos entre varios cadetes, y persistencia en
base de datos.

## Hoja de ruta del producto

| Entrega | Estado |
|---|---|
| 1 · Identidad y sesión — login, roles, guards, tres marcos | **hecha** |
| 2A · Portal del cliente — pedido a confirmar, envíos, perfil, seguimiento público | **hecha** |
| 2B · Talonarios — planes de preventa de cupones de envíos | pendiente |
| 3 · App del cadete — hoja de ruta, mapa del recorrido, confirmar retiro/entrega/retorno | **hecha** |
| 4 · Permisos y cierre — matriz de permisos en la capa `api`, retorno en el ciclo de vida | pendiente |
