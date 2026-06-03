# LP Solver — Método Gráfico

Calculadora de Programación Lineal para **2 variables (X, Y)** usando el método gráfico. Interfaz web con gráfica interactiva.

```
Maximizar/Minimizar   Z = cₓX + cᵧY
Sujeto a              aᵢX + bᵢY  ≤/≥/=  dᵢ
                      X ≥ 0, Y ≥ 0
```

---

## Stack

| Capa      | Tecnología                              |
|-----------|-----------------------------------------|
| Backend   | Node.js · Express · ES Modules          |
| Frontend  | React · Vite · TypeScript               |
| Gráfica   | Plotly.js / react-plotly.js             |
| HTTP      | Axios                                   |

---

## Requisitos

- **Node.js 18+** (incluye `--watch` nativo)
- npm 9+

---

## Instalación y ejecución

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

El servidor queda en **http://localhost:3001**

Verificar que funciona:
```bash
curl http://localhost:3001/health
```

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abrir **http://localhost:5173** en el navegador.

---

## Uso

1. Seleccionar **Maximizar** o **Minimizar**.
2. Ingresar los coeficientes de la función objetivo (X e Y).
3. Agregar las restricciones con sus coeficientes, operador (≤ ≥ =) y valor.
4. Presionar **Resolver**.

La gráfica muestra:
- Líneas de cada restricción (colores distintos)
- Región factible sombreada
- Vértices etiquetados
- Punto óptimo marcado con ★

La tabla inferior muestra el valor de Z en cada vértice y resalta el punto óptimo.

---

## API

### `GET /health`

```json
{ "status": "ok", "timestamp": "2024-01-01T00:00:00.000Z" }
```

### `POST /api/solve`

**Request:**
```json
{
  "objective": {
    "type": "max",
    "x": 3,
    "y": 5
  },
  "constraints": [
    { "x": 2, "y": 1, "operator": "<=", "value": 10 },
    { "x": 1, "y": 3, "operator": "<=", "value": 12 },
    { "x": 0, "y": 1, "operator": "<=", "value": 4  }
  ]
}
```

**Response:**
```json
{
  "vertices": [{ "x": 0, "y": 0 }, { "x": 5, "y": 0 }, ...],
  "feasibleRegion": [...],
  "intersections": [...],
  "evaluations": [{ "x": 0, "y": 0, "z": 0 }, ...],
  "optimalPoint": { "x": 3, "y": 3 },
  "optimalValue": 24,
  "constraintLines": [
    { "index": 1, "label": "R1: 2x + 1y <= 10", "points": [...] }
  ],
  "objective": { "type": "max", "x": 3, "y": 5 }
}
```

---

## Algoritmo

El servicio `linearProgramming.service.js` implementa los siguientes pasos:

1. **Generación de candidatos** — intersecciones entre pares de restricciones, intersecciones con el eje X, intersecciones con el eje Y y el origen.
2. **Filtrado de factibilidad** — cada candidato se verifica contra todas las restricciones incluyendo X ≥ 0, Y ≥ 0.
3. **Convex Hull** — algoritmo de cadena monotónica de Andrew sobre los vértices factibles.
4. **Evaluación** — se calcula Z = cₓX + cᵧY en cada vértice del hull.
5. **Punto óptimo** — máximo o mínimo según el tipo de problema.

---

## Estructura del proyecto

```
lp-solver/
├── backend/
│   ├── src/
│   │   ├── app.js                          # Express + middlewares
│   │   ├── server.js                       # Entry point
│   │   ├── routes/solver.routes.js
│   │   ├── controllers/solver.controller.js
│   │   └── services/linearProgramming.service.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.tsx                         # Layout principal
    │   ├── main.tsx
    │   ├── index.css
    │   ├── components/
    │   │   ├── ObjectiveForm.tsx
    │   │   ├── ConstraintsTable.tsx
    │   │   ├── GraphView.tsx
    │   │   └── ResultsTable.tsx
    │   └── services/api.ts                 # Axios + tipos TS
    ├── .env
    ├── tsconfig.json
    ├── vite.config.ts
    └── package.json
```

---

## Variables de entorno

**backend/.env**
```
PORT=3001
```

**frontend/.env**
```
VITE_API_URL=http://localhost:3001/api
```
