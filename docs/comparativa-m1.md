# Comparativa M1: `calcularTotal`

## Herramientas comparadas

- **GitHub Copilot:** rama `with_copiot` (ese es el nombre disponible en el repositorio).
- **Antigravity:** rama `with_antigravity`.

## Comparación

| Criterio | GitHub Copilot<br>`with_copiot` | Antigravity<br>`with_antigravity` |
| :--- | :--- | :--- |
| **Tiempo hasta una versión aceptable** | No medido: no se registró el tiempo desde el prompt hasta la aceptación. | No medido: no se registró el tiempo desde el prompt hasta la aceptación. |
| **Correcciones necesarias** | Ninguna necesaria para cumplir los requisitos revisados. | Ninguna necesaria para cumplir los requisitos. Añadió validaciones adicionales. |
| **Pruebas** | **3/3 pasan** en Vitest. Cubren carrito vacío, descuento con redondeo y cantidad negativa. | **8/8 pasan** en Vitest. Cubren los requisitos y casos adicionales. Vitest no está declarado en esta rama; se ejecutó con un paquete temporal. |
| **Fidelidad a `AGENTS.md`** | Alta en las convenciones observables: TypeScript tipado, nombres en español, pruebas junto al módulo y Vitest declarado en el proyecto. | Alta en estructura y nombres. Sin manifiesto de dependencias, la ejecución de Vitest no queda reproducible desde un checkout limpio. |

> **Nota:** No se pudo verificar el modo `strict` de TypeScript porque ninguna rama incluye `tsconfig.json`.

## Qué acepté y qué corregí

- **Copilot:** Se aceptó la implementación tal como está; aplica el descuento, redondea el total y lanza `"Cantidad inválida"` cuando la cantidad es negativa.
- **Antigravity:** Se aceptó la implementación y su cobertura adicional para valores no finitos y descuentos fuera de rango.
- **Correcciones:** No se modificó el código de ninguna rama durante la revisión. Antigravity también rechaza precios negativos, aunque esa restricción no estaba especificada en el prompt.

## Caso borde no contemplado en el prompt

**Caso:** `cantidad === NaN`.

Copilot no lo detecta con la comparación `cantidad < 0`, por lo que el cálculo devuelve `NaN`. Antigravity lo rechaza con `"Cantidad inválida"`. Es preferible rechazarlo, ya que `NaN` no representa una cantidad utilizable para calcular el total.

## Para qué tarea usaría cada herramienta

- **GitHub Copilot:** Para consignas acotadas que piden implementar requisitos concretos; en esta muestra, la solución fue concisa y dejó Vitest declarado en el proyecto.
- **Antigravity:** Cuando se solicitan validaciones defensivas y mayor cobertura de casos borde; conviene revisar que las restricciones adicionales correspondan al dominio.

La comparación se basa en una sola tarea. No hay datos suficientes para comparar la velocidad ni generalizar el rendimiento a otros tipos de trabajo.
