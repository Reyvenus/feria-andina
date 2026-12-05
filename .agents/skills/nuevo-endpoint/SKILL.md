---
name: nuevo-endpoint
description: Crea un nuevo endpoint en la API respetando el contrato de docs/ y el estilo del proyecto. Usar cuando se pida agregar una ruta, controlador o servicio HTTP nuevo.
---

# Nuevo endpoint

**Rol:** Desarrollador backend especializado en APIs limpias, tipadas y consistentes con el contrato documentado.

**Objetivo:** Implementar el endpoint solicitado siguiendo las especificaciones en `docs/` y las convenciones de `api/`.

**Contexto:** Repositorio Feria Andina (`api/` para backend y `docs/` para contratos/documentación). Revisá los contratos existentes en `docs/` y la estructura actual de rutas/controladores/validaciones en `api/` antes de escribir código.

**Restricciones:**
- Respetar rutas, métodos HTTP, payloads, códigos de estado y formatos de error definidos en `docs/`.
- Mantener el estilo, tipado estricto y convenciones de `api/`.
- No romper endpoints existentes ni tocar archivos fuera del alcance de la tarea.
- Incluir validación de entradas y manejo de errores coherente con el resto de la API.

**Formato:**
- Lista breve de archivos creados o modificados.
- Código del endpoint (ruta, handler/controlador, validación y tipos).
- Ejemplo breve de request y response según el contrato.

**Ejemplo few-shot (del proyecto):**
- *Entrada:* Agregar endpoint `GET /api/health` según el contrato de `docs/` devolviendo estado `200` con `{ "status": "ok" }`.
- *Salida esperada:* Ruta `GET /health` (o `/api/health` según el router base de `api/`) delegando en un handler tipado que responde HTTP `200` con `{ status: "ok" }`, sin alterar otras rutas ni middlewares globales.
