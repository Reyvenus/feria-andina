# API de pedidos — Feria Andina

## 1. Modelo de datos

### Supuesto de diseño

Un pedido puede incluir productos de varias cooperativas. Se representa como un pedido principal con un subpedido por cooperativa, para que cada cooperativa pueda preparar y entregar su parte de forma independiente.

Los tipos son sugeridos y agnósticos al motor de base de datos. Para dinero y cantidades se usa `DECIMAL`, no `FLOAT`.

### `Cooperativa`

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | UUID | PK |
| `nombre` | VARCHAR(120) | Obligatorio |
| `identificacion_fiscal` | VARCHAR(20) | Opcional; UNIQUE si existe |
| `email_contacto` | VARCHAR(254) | Opcional |
| `telefono` | VARCHAR(30) | Opcional |
| `estado` | ENUM | `activa`, `inactiva`, `suspendida`; default `activa` |
| `creado_en` | TIMESTAMPTZ | Obligatorio |
| `actualizado_en` | TIMESTAMPTZ | Obligatorio |

### `Producto`

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | UUID | PK |
| `cooperativa_id` | UUID | FK → `Cooperativa.id`, obligatorio |
| `nombre` | VARCHAR(160) | Obligatorio |
| `descripcion` | TEXT | Opcional |
| `precio` | DECIMAL(12,2) | Obligatorio; `>= 0` |
| `moneda` | CHAR(3) | Obligatorio; por ejemplo, `ARS` |
| `descuento_vigente` | DECIMAL(5,4) | Default `0`; entre `0` y `1` |
| `stock` | DECIMAL(12,3) | Obligatorio; `>= 0` |
| `unidad_medida` | VARCHAR(20) | Obligatorio; por ejemplo, `unidad`, `kg` o `litro` |
| `estado` | ENUM | `activo`, `inactivo` |
| `creado_en` | TIMESTAMPTZ | Obligatorio |
| `actualizado_en` | TIMESTAMPTZ | Obligatorio |

### `Pedido`

Representa la compra completa del cliente.

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | UUID | PK |
| `numero` | VARCHAR(30) | Obligatorio; UNIQUE y legible para el cliente |
| `comprador_id` | UUID | FK a la entidad de usuarios/clientes, fuera de este modelo |
| `estado` | ENUM | Ver estados abajo |
| `total` | DECIMAL(12,2) | Total calculado a partir de sus subpedidos |
| `moneda` | CHAR(3) | Obligatorio; debe coincidir con la moneda de sus ítems |
| `creado_en` | TIMESTAMPTZ | Obligatorio |
| `actualizado_en` | TIMESTAMPTZ | Obligatorio |
| `confirmado_en` | TIMESTAMPTZ | Opcional |

### `PedidoCooperativa`

Agrupa los ítems de un pedido que corresponden a una cooperativa.

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | UUID | PK |
| `pedido_id` | UUID | FK → `Pedido.id`, obligatorio |
| `cooperativa_id` | UUID | FK → `Cooperativa.id`, obligatorio |
| `estado` | ENUM | Estado de preparación/entrega de esta cooperativa |
| `modalidad_entrega` | ENUM | `retiro`, `domicilio` |
| `direccion_entrega` | TEXT | Opcional; requerida si corresponde a domicilio |
| `subtotal` | DECIMAL(12,2) | Suma de sus ítems |
| `creado_en` | TIMESTAMPTZ | Obligatorio |
| `actualizado_en` | TIMESTAMPTZ | Obligatorio |

Restricción: UNIQUE (`pedido_id`, `cooperativa_id`).

### `PedidoItem`

Registra cada producto y las condiciones vigentes al momento de la compra.

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | UUID | PK |
| `pedido_cooperativa_id` | UUID | FK → `PedidoCooperativa.id`, obligatorio |
| `producto_id` | UUID | FK → `Producto.id`, obligatorio |
| `nombre_producto` | VARCHAR(160) | Copia histórica del nombre al comprar |
| `unidad_medida` | VARCHAR(20) | Copia histórica de la unidad |
| `precio_unitario` | DECIMAL(12,2) | Copia histórica del precio; `>= 0` |
| `cantidad` | DECIMAL(12,3) | Obligatoria; `> 0` |
| `descuento_aplicado` | DECIMAL(5,4) | Copia histórica; entre `0` y `1` |
| `subtotal` | DECIMAL(12,2) | Precio × cantidad × (1 − descuento) |

Restricción: UNIQUE (`pedido_cooperativa_id`, `producto_id`); las unidades repetidas del mismo producto se consolidan en la cantidad.

### Relaciones

- **Cooperativa 1:N Producto:** una cooperativa ofrece varios productos; cada producto pertenece a una cooperativa.
- **Pedido 1:N PedidoCooperativa:** un pedido se divide en subpedidos por cooperativa.
- **Cooperativa 1:N PedidoCooperativa:** una cooperativa puede participar en muchos pedidos.
- **PedidoCooperativa 1:N PedidoItem:** cada subpedido contiene uno o más ítems.
- **Producto 1:N PedidoItem:** un producto puede aparecer en distintos pedidos.
- **Pedido N:M Cooperativa:** relación resuelta mediante `PedidoCooperativa`.
- **PedidoCooperativa N:M Producto:** relación resuelta mediante `PedidoItem`.

Al crear un ítem, debe validarse que el producto pertenezca a la cooperativa del subpedido. Se conserva la referencia a la cooperativa del subpedido para mantener el vendedor histórico aunque luego cambie la titularidad del producto.

### Estados

**Pedido:** `pendiente`, `confirmado`, `en_proceso`, `parcialmente_completado`, `completado`, `cancelado`.

**PedidoCooperativa:** `pendiente`, `aceptado`, `en_preparacion`, `listo_para_retiro`, `listo_para_envio`, `enviado`, `entregado`, `cancelado`.

El estado del pedido principal resume el avance de sus subpedidos. En general, el flujo de un subpedido es `pendiente → aceptado → en_preparacion → listo_para_retiro` o `listo_para_envio → enviado → entregado`. La cancelación se permite según las reglas comerciales y el estado alcanzado.

### Reglas de integridad

- No crear pedidos con productos inactivos, cooperativas inactivas o stock insuficiente.
- Validar que el precio, descuento, moneda y cooperativa correspondan al producto al confirmar la compra.
- Guardar precio, descuento, nombre y unidad como valores históricos en `PedidoItem`; los cambios futuros del catálogo no deben alterar pedidos existentes.
- Calcular `subtotal`, `PedidoCooperativa.subtotal` y `Pedido.total` con precisión decimal y mantenerlos consistentes.
- Actualizar el stock de forma atómica al confirmar el pedido; restaurarlo una sola vez si el pedido se cancela y la política lo permite.
- No eliminar físicamente productos o cooperativas con historial de pedidos; desactivarlos.
- Permitir únicamente transiciones válidas de estado y evitar cambios después de finalizar o cancelar una entrega.

## 2. Contrato de endpoints

### Convenciones

- JSON en `snake_case`; fechas ISO 8601; identificadores UUID.
- Los precios, descuentos, subtotales y totales los calcula el servidor desde el catálogo. No se aceptan como valores de entrada del cliente.
- La identidad y autorización se verifican en middleware. Un comprador solo accede a sus pedidos; la cooperativa asignada o un administrador puede actualizar el estado de un subpedido.

### Crear un pedido

`POST /api/pedidos`

**Body**

```json
{
  "comprador_id": "uuid",
  "subpedidos": [
    {
      "cooperativa_id": "uuid",
      "modalidad_entrega": "domicilio",
      "direccion_entrega": "Calle 123, Ciudad",
      "items": [
        {
          "producto_id": "uuid",
          "cantidad": 2
        }
      ]
    }
  ]
}
```

`modalidad_entrega` acepta `retiro` o `domicilio`; la dirección es obligatoria para domicilio. Cada producto debe pertenecer a la cooperativa indicada. La moneda se determina desde los productos y debe ser la misma en todo el pedido.

**Éxito — `201 Created`**

Incluye `Location: /api/pedidos/{pedido_id}`.

```json
{
  "data": {
    "id": "uuid",
    "numero": "PED-000123",
    "comprador_id": "uuid",
    "estado": "pendiente",
    "total": 1250.00,
    "moneda": "ARS",
    "creado_en": "2026-12-04T20:00:00Z",
    "subpedidos": [
      {
        "id": "uuid",
        "cooperativa_id": "uuid",
        "estado": "pendiente",
        "modalidad_entrega": "domicilio",
        "direccion_entrega": "Calle 123, Ciudad",
        "subtotal": 1250.00,
        "items": [
          {
            "id": "uuid",
            "producto_id": "uuid",
            "nombre_producto": "Producto",
            "unidad_medida": "unidad",
            "precio_unitario": 625.00,
            "cantidad": 2,
            "descuento_aplicado": 0,
            "subtotal": 1250.00
          }
        ]
      }
    ]
  }
}
```

### Consultar un pedido

`GET /api/pedidos/{pedido_id}`

**Parámetro de ruta:** `pedido_id` (UUID).

**Éxito — `200 OK`:** devuelve `data` con la estructura completa del pedido, incluidos subpedidos e ítems.

### Listar pedidos

`GET /api/pedidos?comprador_id={uuid}&estado={estado}&desde={fecha}&hasta={fecha}&pagina=1&limite=20`

Los filtros son opcionales para usuarios con permisos administrativos. Para un comprador, la identidad limita los resultados a sus pedidos.

**Éxito — `200 OK`**

```json
{
  "data": [
    {
      "id": "uuid",
      "numero": "PED-000123",
      "estado": "en_proceso",
      "total": 1250.00,
      "moneda": "ARS",
      "creado_en": "2026-12-04T20:00:00Z"
    }
  ],
  "paginacion": {
    "pagina": 1,
    "limite": 20,
    "total": 1,
    "paginas": 1
  }
}
```

### Cambiar el estado de un pedido

`PATCH /api/pedidos/{pedido_id}/estado`

El body acepta únicamente `confirmado` o `cancelado`. Los demás estados del pedido son agregados y se actualizan desde sus subpedidos.

```json
{
  "estado": "confirmado"
}
```

**Éxito — `200 OK`:** devuelve `data` con el pedido actualizado y sus subpedidos. La confirmación valida y reserva el stock de forma atómica. La cancelación se propaga a los subpedidos cuando sus estados lo permiten.

### Cambiar el estado de un subpedido

`PATCH /api/pedidos/{pedido_id}/subpedidos/{subpedido_id}/estado`

```json
{
  "estado": "en_preparacion"
}
```

Se admiten los estados de `PedidoCooperativa`: `aceptado`, `en_preparacion`, `listo_para_retiro`, `listo_para_envio`, `enviado`, `entregado` o `cancelado`. La operación valida la transición y recalcula el estado agregado del pedido.

**Éxito — `200 OK`**

```json
{
  "data": {
    "pedido_id": "uuid",
    "estado_pedido": "en_proceso",
    "subpedido": {
      "id": "uuid",
      "cooperativa_id": "uuid",
      "estado": "en_preparacion",
      "actualizado_en": "2026-12-04T20:15:00Z"
    }
  }
}
```

### Formato común de error

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "La cantidad debe ser mayor que cero.",
    "detalles": [
      {
        "campo": "subpedidos[0].items[0].cantidad",
        "codigo": "VALOR_INVALIDO"
      }
    ]
  }
}
```

## 3. Estructura en Express

```text
api/
└── src/
    ├── app.ts
    ├── server.ts
    ├── rutas/
    │   └── api.routes.ts
    ├── modulos/
    │   ├── pedidos/
    │   │   ├── pedidos.routes.ts
    │   │   ├── pedidos.controller.ts
    │   │   ├── pedidos.service.ts
    │   │   ├── pedidos.repository.ts
    │   │   ├── pedidos.validation.ts
    │   │   ├── pedidos.dto.ts
    │   │   └── pedidos.types.ts
    │   ├── cooperativas/
    │   │   └── cooperativas.repository.ts
    │   └── productos/
    │       └── productos.repository.ts
    ├── middlewares/
    │   ├── autenticar.ts
    │   ├── autorizarCooperativa.ts
    │   ├── validarSolicitud.ts
    │   ├── manejarErrores.ts
    │   └── rutaNoEncontrada.ts
    ├── errores/
    │   └── ErrorAplicacion.ts
    └── infraestructura/
        └── baseDatos/
            ├── cliente.ts
            └── transaccion.ts
```

| Capa | Responsabilidad | No debe contener |
|---|---|---|
| Rutas | Registrar endpoints y encadenar autenticación, autorización, validación y controlador. | Consultas a la base de datos o reglas de negocio. |
| Controlador | Adaptar HTTP al servicio: leer parámetros validados, invocar la operación y definir respuesta y código HTTP. | SQL, cálculos de precios, transiciones de estado o reglas de stock. |
| Servicio | Aplicar reglas de dominio y coordinar operaciones; calcular snapshots, validar transiciones, reservar stock y recalcular estados. | `Request`/`Response` de Express o consultas SQL directas. |
| Validaciones | Validar formato y estructura de parámetros, query y body: UUID, campos, tipos, cantidades, estados y datos de entrega. | Acceso a base de datos o reglas que requieren consultar entidades. |
| Repositorios | Encapsular lectura y escritura de pedidos, productos y cooperativas; soportar transacciones y bloqueos necesarios. | Códigos HTTP, mensajes de respuesta o decisiones de flujo del dominio. |
| DTO y tipos | Definir datos de entrada/salida, entidades y estados, sin acoplarlos a Express. | Persistencia o efectos secundarios. |
| Middlewares | Autenticar, autorizar, ejecutar validaciones, responder a rutas inexistentes y centralizar errores. | Reglas de negocio de creación o procesamiento de pedidos. |
| Infraestructura de base de datos | Configurar el cliente de persistencia y ofrecer soporte transaccional. | Lógica de pedidos o formato de respuestas HTTP. |
| `app.ts` / `server.ts` | Configurar Express, parsers, rutas y middlewares; iniciar el servidor. | Reglas del dominio o acceso directo a datos. |

`pedidos.routes.ts` registra:

- `POST /api/pedidos`
- `GET /api/pedidos`
- `GET /api/pedidos/:pedidoId`
- `PATCH /api/pedidos/:pedidoId/estado`
- `PATCH /api/pedidos/:pedidoId/subpedidos/:subpedidoId/estado`

Las rutas de consulta y cambio de estado incorporan autenticación y autorización antes del controlador. El servicio coordina los estados del pedido y subpedidos para mantenerlos consistentes.

Las pruebas se ubican junto al módulo: `pedidos.service.test.ts`, `pedidos.validation.test.ts` y `pedidos.routes.test.ts`. Deben cubrir reglas de negocio y transiciones en el servicio, entradas inválidas en validaciones y códigos/respuestas HTTP en rutas.

## 4. Validaciones y errores

### Códigos HTTP

| HTTP | Uso |
|---|---|
| `400 Bad Request` | JSON mal formado, UUID inválido, fecha o paginación con formato incorrecto. |
| `401 Unauthorized` | Falta autenticación válida. |
| `403 Forbidden` | Usuario autenticado sin permiso para el pedido o subpedido. |
| `404 Not Found` | Pedido, comprador, cooperativa, producto o subpedido inexistente. |
| `409 Conflict` | Stock insuficiente al confirmar, transición incompatible con el estado actual o conflicto de concurrencia. |
| `422 Unprocessable Entity` | Solicitud interpretable pero inválida según reglas de negocio. |
| `500 Internal Server Error` | Error inesperado; responder con mensaje genérico, registrar internamente y no exponer SQL ni stack traces. |

### Matriz por endpoint

| Endpoint | Validaciones | Errores específicos |
|---|---|---|
| `POST /api/pedidos` | `comprador_id` UUID y existente; subpedidos e ítems no vacíos; UUID válidos; `cantidad > 0` y precisión compatible con la unidad; modalidad válida; dirección requerida para domicilio; cooperativas y productos activos; pertenencia del producto a la cooperativa; moneda común; precio, descuento y totales calculados desde catálogo. | `400`: body o UUID inválidos. `404`: comprador, cooperativa o producto inexistente. `422`: lista vacía, cantidad inválida, entidad inactiva, relación producto-cooperativa incorrecta, monedas incompatibles o dirección faltante. `409`: stock insuficiente o cambiado concurrentemente. |
| `GET /api/pedidos/{pedido_id}` | UUID válido; pedido existente; autorización del comprador dueño o rol administrativo. | `400`: UUID inválido. `404`: pedido inexistente o no visible. `403`: sin permiso. |
| `GET /api/pedidos` | `comprador_id` UUID si se provee; estado permitido; fechas válidas y `desde <= hasta`; `pagina >= 1`; `limite` dentro del máximo definido (por ejemplo, 100). Limitar al comprador autenticado. | `400`: filtros, fechas o paginación inválidos. `403`: intento de consultar pedidos de otro comprador. |
| `PATCH /api/pedidos/{pedido_id}/estado` | UUID válido; body con estado requerido. Solo admite `confirmado` o `cancelado`. Confirmar requiere pedido pendiente y stock disponible, reservado atómicamente. Cancelar requiere estado compatible; liberar stock reservado una sola vez. | `400`: UUID o body mal formado. `404`: pedido inexistente. `422`: estado no admitido por el endpoint. `409`: estado incompatible o stock insuficiente al confirmar. `403`: sin permisos. |
| `PATCH /api/pedidos/{pedido_id}/subpedidos/{subpedido_id}/estado` | UUID válidos; subpedido perteneciente al pedido; estado válido; actor de la cooperativa asignada o administrador; transición permitida y compatible con modalidad de entrega. Recalcular el estado agregado del pedido. | `400`: UUID o body inválidos. `404`: pedido o subpedido inexistente, o subpedido ajeno al pedido. `403`: actor sin permisos. `422`: estado desconocido o incompatible con modalidad. `409`: transición inválida para el estado actual o subpedido finalizado. |

### Transiciones de subpedido

| Estado actual | Siguiente estado permitido |
|---|---|
| `pendiente` | `aceptado`, `cancelado` |
| `aceptado` | `en_preparacion`, `cancelado` |
| `en_preparacion` | `listo_para_retiro` (retiro), `listo_para_envio` (domicilio), `cancelado` |
| `listo_para_retiro` | `entregado`, `cancelado` |
| `listo_para_envio` | `enviado`, `cancelado` |
| `enviado` | `entregado` |
| `entregado`, `cancelado` | Estados finales; no admiten transición |

Un valor de estado desconocido devuelve `422`; una transición conocida pero incompatible con el estado actual devuelve `409`.

### Reglas de consistencia y autorización

- El `comprador_id` enviado al crear debe coincidir con la identidad autenticada, salvo para roles administrativos.
- El stock se reserva de forma atómica al confirmar. Si no alcanza, la confirmación falla con `409` y no deja cambios parciales.
- El estado del pedido principal no se modifica independientemente de sus subpedidos, excepto para confirmar o cancelar mediante el endpoint correspondiente.
- Si falla una actualización, no deben quedar cambios parciales en el subpedido, el pedido principal o el stock.
- El formato común de error es:

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Hay datos inválidos en la solicitud.",
    "detalles": [
      {
        "campo": "subpedidos[0].items[0].cantidad",
        "codigo": "VALOR_INVALIDO",
        "mensaje": "La cantidad debe ser mayor que cero."
      }
    ]
  }
}
```
