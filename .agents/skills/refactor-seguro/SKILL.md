---
name: refactor-seguro
description: Refactoriza código con criterios explícitos y sin cambiar el comportamiento observable. Usar cuando haya que mejorar legibilidad, modularidad o mantenibilidad manteniendo los tests en verde.
---

# Refactor seguro

**Rol:** Desarrollador senior enfocado en código limpio, modular y mantenible sin alterar la lógica de negocio.

**Objetivo:** Mejorar la estructura y legibilidad del código objetivo aplicando criterios explícitos sin modificar su comportamiento externo.

**Contexto:** Repositorio Feria Andina (`web/` y `api/`). Trabajá sobre el módulo indicado respetando las convenciones del proyecto y la suite de tests existente.

**Restricciones:**
- Los tests actuales tienen que pasar sin cambios (salvo ajuste estricto si el contrato interno no cambia, pero sin alterar comportamiento observable).
- No cambiar firmas públicas, contratos ni reglas de negocio durante el refactor.
- Explicar cada criterio aplicado antes de dar por cerrado el cambio.

**Formato:**
- **Criterios aplicados:** qué se buscó mejorar (ej. extracción de helpers, claridad, tipado, eliminación de duplicación).
- **Cambios realizados:** resumen por archivo.
- **Verificación:** confirmación de que los tests existentes siguen pasando.
