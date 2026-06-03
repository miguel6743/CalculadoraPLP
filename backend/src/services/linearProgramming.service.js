/**
 * Servicio de Programación Lineal — Método Gráfico para 2 variables (X, Y).
 *
 * Pasos:
 *  1. Generar puntos candidatos (intersecciones entre restricciones, con ejes y origen).
 *  2. Filtrar los que satisfacen todas las restricciones y la no-negatividad X≥0, Y≥0.
 *  3. Calcular el convex hull de los vértices factibles.
 *  4. Evaluar la función objetivo en cada vértice.
 *  5. Retornar el punto óptimo y toda la información para graficar.
 */

const EPS = 1e-9;

// ─── Utilidades geométricas ───────────────────────────────────────────────────

function cross2D(ax, ay, bx, by) {
  return ax * by - ay * bx;
}

/**
 * Intersección de dos rectas en forma implícita:
 *   a1x·x + a1y·y = b1
 *   a2x·x + a2y·y = b2
 */
function lineIntersection(a1x, a1y, b1, a2x, a2y, b2) {
  const det = a1x * a2y - a1y * a2x;
  if (Math.abs(det) < EPS) return null;
  const x = (b1 * a2y - a1y * b2) / det;
  const y = (a1x * b2 - b1 * a2x) / det;
  return { x, y };
}

function round6(n) {
  return Math.round(n * 1e6) / 1e6;
}

// ─── Factibilidad ─────────────────────────────────────────────────────────────

function satisfiesConstraint(x, y, c) {
  const lhs = c.x * x + c.y * y;
  if (c.operator === '<=' && lhs > c.value + EPS) return false;
  if (c.operator === '>=' && lhs < c.value - EPS) return false;
  if (c.operator === '=' && Math.abs(lhs - c.value) > EPS) return false;
  return true;
}

function isFeasible(x, y, constraints) {
  if (x < -EPS || y < -EPS) return false;
  return constraints.every((c) => satisfiesConstraint(x, y, c));
}

// ─── Convex Hull (Andrew's monotone chain) ────────────────────────────────────

function convexHull(points) {
  if (points.length <= 1) return points.slice();
  const pts = points
    .slice()
    .sort((a, b) => a.x - b.x || a.y - b.y);

  const lower = [];
  for (const p of pts) {
    while (
      lower.length >= 2 &&
      cross2D(
        lower[lower.length - 1].x - lower[lower.length - 2].x,
        lower[lower.length - 1].y - lower[lower.length - 2].y,
        p.x - lower[lower.length - 2].x,
        p.y - lower[lower.length - 2].y
      ) <= 0
    )
      lower.pop();
    lower.push(p);
  }

  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (
      upper.length >= 2 &&
      cross2D(
        upper[upper.length - 1].x - upper[upper.length - 2].x,
        upper[upper.length - 1].y - upper[upper.length - 2].y,
        p.x - upper[upper.length - 2].x,
        p.y - upper[upper.length - 2].y
      ) <= 0
    )
      upper.pop();
    upper.push(p);
  }

  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

// ─── Generación de puntos candidatos ─────────────────────────────────────────

function generateCandidates(constraints) {
  const candidates = [];

  // Origen
  candidates.push({ x: 0, y: 0 });

  // Intersecciones con el eje Y (x=0)
  for (const c of constraints) {
    if (Math.abs(c.y) > EPS) {
      candidates.push({ x: 0, y: c.value / c.y });
    }
    if (Math.abs(c.x) > EPS) {
      candidates.push({ x: c.value / c.x, y: 0 });
    }
  }

  // Intersecciones entre pares de restricciones
  for (let i = 0; i < constraints.length; i++) {
    for (let j = i + 1; j < constraints.length; j++) {
      const c1 = constraints[i];
      const c2 = constraints[j];
      const pt = lineIntersection(c1.x, c1.y, c1.value, c2.x, c2.y, c2.value);
      if (pt) candidates.push(pt);
    }
    // Intersección con x=0 e y=0 para cada restricción (ya cubre arriba)
  }

  return candidates;
}

// ─── Líneas de restricción para graficar ─────────────────────────────────────

function buildConstraintLines(constraints, maxVal) {
  return constraints.map((c, idx) => {
    const points = [];

    if (Math.abs(c.y) > EPS) {
      // y = (value - cx·x) / cy
      const x0 = 0;
      const y0 = (c.value - c.x * x0) / c.y;
      const x1 = maxVal;
      const y1 = (c.value - c.x * x1) / c.y;
      points.push({ x: x0, y: y0 }, { x: x1, y: y1 });
    } else if (Math.abs(c.x) > EPS) {
      // Línea vertical: x = value / cx
      const xv = c.value / c.x;
      points.push({ x: xv, y: 0 }, { x: xv, y: maxVal });
    }

    return {
      index: idx + 1,
      label: `R${idx + 1}: ${c.x}x + ${c.y}y ${c.operator} ${c.value}`,
      points,
    };
  });
}

// ─── Solver principal ─────────────────────────────────────────────────────────

export function solve(objective, constraints) {
  const candidates = generateCandidates(constraints);

  // Deduplicar y filtrar candidatos factibles
  const seen = new Set();
  const vertices = [];

  for (const pt of candidates) {
    const rx = round6(pt.x);
    const ry = round6(pt.y);
    const key = `${rx},${ry}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isFeasible(rx, ry, constraints)) {
      vertices.push({ x: rx, y: ry });
    }
  }

  if (vertices.length === 0) {
    throw new Error('No existe región factible para las restricciones dadas.');
  }

  // Convex hull → región factible
  const hull = convexHull(vertices);
  const feasibleRegion = hull.map((p) => ({ x: p.x, y: p.y }));

  // Intersecciones (todos los vértices del hull)
  const intersections = feasibleRegion.slice();

  // Evaluar función objetivo en vértices
  const cx = objective.x ?? 0;
  const cy = objective.y ?? 0;

  const evaluations = hull.map((p) => ({
    x: p.x,
    y: p.y,
    z: round6(cx * p.x + cy * p.y),
  }));

  // Óptimo
  let optimalEval;
  if (objective.type === 'max') {
    optimalEval = evaluations.reduce((best, e) => (e.z > best.z ? e : best));
  } else {
    optimalEval = evaluations.reduce((best, e) => (e.z < best.z ? e : best));
  }

  const optimalPoint = { x: optimalEval.x, y: optimalEval.y };
  const optimalValue = optimalEval.z;

  // Escala para líneas de restricción
  const maxCoord = Math.max(...hull.map((p) => Math.max(p.x, p.y)), 10) * 1.5;
  const constraintLines = buildConstraintLines(constraints, maxCoord);

  return {
    vertices: hull.map((p) => ({ x: p.x, y: p.y })),
    feasibleRegion,
    intersections,
    evaluations,
    optimalPoint,
    optimalValue,
    constraintLines,
    objective: { type: objective.type, x: cx, y: cy },
  };
}
