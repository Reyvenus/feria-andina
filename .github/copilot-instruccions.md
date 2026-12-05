# Copilot Instructions · Feria Andina

## Stack tecnológico
- **Frontend (`web/`):** TypeScript, Vite y Vitest para tests unitarios.
- **Backend (`api/`):** Node.js con TypeScript.

## Estructura del repositorio
- `web/`: aplicación frontend y lógica de negocio del cliente (`web/src/`).
- `api/`: servicios y endpoints del backend.
- `docs/`: documentación y comparativas técnicas del proyecto.

## Comandos principales
- Instalar dependencias: `npm install` (dentro de `web/` o `api/`).
- Levantar entorno de desarrollo: `npm run dev`
- Ejecutar tests: `npx vitest run` (o `npm test` dentro de `web/`).
- Verificar tipos / build: `npm run build`

## Convenciones de código
- Usar TypeScript estricto; evitar el uso de `any`.
- Nombrar funciones, variables y mensajes de error de dominio en español.
- Mantener funciones puras y pequeñas, con responsabilidades bien separadas.
- Ubicar los archivos de test junto al módulo correspondiente (`*.test.ts`).

## Qué NO hacer
- No modificar archivos de configuración (`tsconfig.json`, `package.json`, `.gitignore`) salvo que se pida explícitamente.
- No dejar `console.log` de depuración ni código comentado en la entrega.
- No omitir casos borde ni validaciones de entrada al escribir tests.

## Preferencias de trabajo con Copilot
- Al generar o modificar código, incluir siempre sus tests unitarios con Vitest y verificar que pasen antes de dar por terminada la tarea.
- Responder y documentar en español de forma directa y concisa.
