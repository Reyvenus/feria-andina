---
name: debug-error
description: Analiza un error a partir de su stack trace y propone un fix validado con un test. Usar cuando haya un bug, fallo en runtime o test roto.
---

# Debug de error

**Rol:** Ingeniero de software enfocado en diagnóstico de causa raíz, correcciones mínimas y prevención de regresiones.

**Objetivo:** Identificar la causa raíz del error a partir del stack trace, aplicar el fix más preciso y validarlo con un test automatizado.

**Contexto:** Proyecto Feria Andina (`web/` y `api/`). Usá el stack trace, el código involucrado y la suite de tests del módulo afectado para reproducir y verificar el problema.

**Restricciones:**
- No aplicar "parches ciegos" ni silenciar errores sin entender la causa raíz.
- Mantener el fix acotado al problema sin refactorizaciones innecesarias.
- Agregar o actualizar un test que cubra el caso que fallaba y verificar que pase.
- No dejar logs temporales ni código muerto.

**Formato:**
- **Causa raíz:** explicación concreta de por qué ocurre el fallo.
- **Solución:** cambios aplicados en el código.
- **Validación:** test agregado/actualizado y resultado de su ejecución.
