# LLM Chat Front

Frontend en **React + TypeScript + Vite** con **TanStack Router** y **TanStack Query** para interactuar con un servicio de *completions* de LLM.  
Este proyecto incluye una **sección de Configuración** para ajustar parámetros del modelo antes de enviar cada mensaje.

## ✅ Cambios implementados Nuevos para la Práctica
1. **Sección de Configuración** junto al input del usuario (ubicada **encima** del área de entrada, parte inferior de la interf).
2. **Inputs agregados** para los parámetros:
   - `temperature` (numérico)
   - `top_p` (numérico)
   - `top_k` (numérico)
   - `reasoning_effort` (selector)
3. **Validaciones aplicadas**:
   - `temperature ∈ [0, 2]`
   - `top_p ∈ [0, 1]`
   - `top_k ∈ [0, 20]`
   - **Exclusión mutua**: solo se permite enviar **top_p o top_k**, no ambos simultáneamente.
   - `reasoning_effort ∈ {high, medium, low, minimal}`
4. **Body de la petición** actualizado al formato requerido:

```json
{
  "input": "mensaje del usuario",
  "params": {
    "temperature": 0.8,
    "top_p": 0.9,
    "top_k": 10,
    "reasoning_effort": "medium"
  }
}
```


## 🧭 Estructura relevante

```
src/
  components/
    ChatInterface.tsx   # Pantalla principal de chat + Configuración y validaciones
  routes/
    index.tsx           # Monta <ChatInterface />
  integrations/
    tanstack-query/
      root-provider.tsx
      devtools.tsx
```

## 🛠️ Instalación y ejecución

```bash
# instalar dependencias
npm install

# modo desarrollo
npm run start

```

## 🌐 Endpoint de backend

Por defecto, el frontend envía las peticiones a:

```
http://localhost:4000/api/completion
```


## 🧩 Uso de la sección de Configuración

- **Temperature (0–2)**: controla aleatoriedad.
- **top-p (0–1)**: *nucleus sampling*.
- **top-k (0–20)**: *k-best sampling*.
- **Reasoning effort**: selecciona entre `minimal`, `low`, `medium` o `high`.

**Reglas de validación al enviar:**
- Si `temperature` se sale de `[0,2]` → error.
- Si `top_p` se sale de `[0,1]` → error.
- Si `top_k` se sale de `[0,20]` → error.
- Si `top_p` y `top_k` están ambos presentes → error (elige solo uno).
- Si `reasoning_effort` no es uno de los valores permitidos → error.

Los errores se muestran debajo de la sección de Configuración.

## 🧾 Ejemplo de solicitud

```ts
// ChatInterface.tsx (fragmento)
await fetch('http://localhost:4000/api/completion', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    input: request.message,
    params: {
      temperature: request.params.temperature,     // opcional
      top_p: request.params.top_p,                 // opcional, excluyente con top_k
      top_k: request.params.top_k,                 // opcional, excluyente con top_p
      reasoning_effort: request.params.reasoning_effort, // opcional
    },
  }),
})
```