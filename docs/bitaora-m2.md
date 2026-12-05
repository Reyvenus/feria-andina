# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada

GitHub Copilot en VS Code, mediante una cadena incremental de prompts con revisión y aprobación humana entre etapas. La actividad produjo diseño y documentación; no se implementó código Express.

## Cadena de prompts

### Paso 1 · Modelo de datos
- **Prompt:** Diseñar el modelo para cooperativas, productos, pedidos e ítems, incluyendo relaciones, estados e integridad, sin escribir código Express.
- **Qué revisé:** Cardinalidades, snapshots de precio y producto, estados del pedido y de cada cooperativa, y reglas de stock.
- **Qué corregí y por qué:** No se pidieron cambios después de la revisión. La propuesta dejó explícito el supuesto de que un pedido puede incluir varias cooperativas y se divide en subpedidos.

### Paso 2 · Contrato HTTP
- **Prompt:** Definir endpoints para crear, consultar y cambiar el estado de pedidos, con entradas, respuestas y errores.
- **Qué revisé:** Que el contrato use las entidades del modelo, que los precios y totales se calculen en el servidor y que los estados por cooperativa no contradigan el estado agregado del pedido.
- **Qué corregí y por qué:** No se solicitaron cambios tras la revisión. El contrato separa la confirmación/cancelación del pedido principal del avance de estado de cada subpedido.

### Paso 3 · Estructura en Express
- **Prompt:** Proponer carpetas y responsabilidades para rutas, controladores, servicios, validaciones y componentes de apoyo.
- **Qué revisé:** La separación entre HTTP, reglas de negocio y persistencia; además, dónde ubicar autorización, errores y transacciones.
- **Qué corregí y por qué:** No se pidieron cambios. Se mantuvo como diseño de capas, sin implementar archivos ni código.

### Paso 4 · Validaciones y errores
- **Prompt:** Definir validaciones por endpoint, transiciones permitidas y códigos HTTP para errores.
- **Qué revisé:** Diferencias entre errores de formato, reglas de negocio y conflictos de estado/stock; también la atomicidad de la reserva de stock y el formato común de error.
- **Qué corregí y por qué:** No se solicitaron cambios tras la aprobación. La matriz distingue `400`, `403`, `404`, `409`, `422` y `500` según la causa.

## Una decisión que tomó el equipo (y no la IA)

Se reviso cada etapa antes de avanzar a la siguiente y se decidió consolidar las cuatro respuestas en `docs/api-pedidos.md` solo después de revisar el modelo, el contrato, la estructura y la matriz de errores. También se aprobó el supuesto de pedidos que agrupan productos de varias cooperativas, con un subpedido por cooperativa.

## Qué skill usaría más y por qué

Usaría `refactor-seguro` cuando el diseño pase a una implementación existente que necesite reorganización: la skill prioriza preservar el comportamiento y verificar los tests. No se aplicó en esta cadena porque el trabajo fue de diseño y documentación, no de refactor de código.