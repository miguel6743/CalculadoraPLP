import { solve } from '../services/linearProgramming.service.js';

export function solveLP(req, res, next) {
  try {
    const { objective, constraints } = req.body;

    if (!objective || !constraints) {
      return res.status(400).json({ error: 'Se requieren objective y constraints' });
    }
    if (!['max', 'min'].includes(objective.type)) {
      return res.status(400).json({ error: 'objective.type debe ser "max" o "min"' });
    }
    if (!Array.isArray(constraints) || constraints.length === 0) {
      return res.status(400).json({ error: 'constraints debe ser un arreglo no vacío' });
    }

    const result = solve(objective, constraints);
    return res.json(result);
  } catch (err) {
    next(err);
  }
}
