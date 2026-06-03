import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

export interface Constraint {
  x: number;
  y: number;
  operator: '<=' | '>=' | '=';
  value: number;
}

export interface Objective {
  type: 'max' | 'min';
  x: number;
  y: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Evaluation {
  x: number;
  y: number;
  z: number;
}

export interface ConstraintLine {
  index: number;
  label: string;
  points: Point[];
}

export interface SolveResponse {
  vertices: Point[];
  feasibleRegion: Point[];
  intersections: Point[];
  evaluations: Evaluation[];
  optimalPoint: Point;
  optimalValue: number;
  constraintLines: ConstraintLine[];
  objective: { type: string; x: number; y: number };
}

export async function solveLP(
  objective: Objective,
  constraints: Constraint[]
): Promise<SolveResponse> {
  const { data } = await axios.post<SolveResponse>(`${API_URL}/solve`, {
    objective,
    constraints,
  });
  return data;
}
