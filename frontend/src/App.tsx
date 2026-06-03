import React, { useState } from 'react';
import ObjectiveForm from './components/ObjectiveForm';
import ConstraintsTable from './components/ConstraintsTable';
import GraphView from './components/GraphView';
import ResultsTable from './components/ResultsTable';
import { solveLP } from './services/api';
import type { Objective, Constraint, SolveResponse } from './services/api';

const DEFAULT_OBJECTIVE: Objective = { type: 'max', x: 3, y: 5 };
const DEFAULT_CONSTRAINTS: Constraint[] = [
  { x: 2, y: 1, operator: '<=', value: 10 },
  { x: 1, y: 3, operator: '<=', value: 12 },
  { x: 0, y: 1, operator: '<=', value: 4 },
];

const App: React.FC = () => {
  const [objective, setObjective] = useState<Objective>(DEFAULT_OBJECTIVE);
  const [constraints, setConstraints] = useState<Constraint[]>(DEFAULT_CONSTRAINTS);
  const [result, setResult] = useState<SolveResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSolve = async () => {
    if (constraints.length === 0) {
      setError('Agrega al menos una restricción.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await solveLP(objective, constraints);
      setResult(res);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { error?: string } } })
              ?.response?.data?.error ?? 'Error al resolver el problema.';
      setError(msg);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="logo-dot" />
          <span className="logo-text">LP Solver</span>
          <span className="logo-sub">método gráfico</span>
        </div>

        <div className="sidebar-body">
          <ObjectiveForm objective={objective} onChange={setObjective} />
          <ConstraintsTable constraints={constraints} onChange={setConstraints} />

          {/* Non-negativity notice */}
          <div className="constraint-note">
            X ≥ 0, Y ≥ 0 se aplican siempre
          </div>
        </div>

        <div className="sidebar-footer">
          {error && <div className="error-box">{error}</div>}
          <button
            className={`solve-btn ${loading ? 'loading' : ''}`}
            onClick={handleSolve}
            disabled={loading}
          >
            {loading ? 'Calculando…' : 'Resolver'}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main-area">
        <div className="graph-area">
          <GraphView result={result} />
        </div>
        {result && <ResultsTable result={result} />}
      </main>

      <style>{`
        .app-layout {
          display: flex;
          height: 100vh;
          overflow: hidden;
        }

        /* ── Sidebar ── */
        .sidebar {
          width: 280px;
          min-width: 280px;
          background: var(--bg-panel);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .logo-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
          flex-shrink: 0;
        }
        .logo-text {
          font-size: 13px;
          font-weight: 600;
          color: var(--text);
          letter-spacing: .03em;
        }
        .logo-sub {
          font-size: 11px;
          color: var(--text-dim);
        }
        .sidebar-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 20px;
        }
        .sidebar-footer {
          padding: 12px 20px 16px;
          border-top: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex-shrink: 0;
        }
        .constraint-note {
          font-size: 11px;
          color: var(--text-dim);
          font-family: var(--mono);
          padding: 6px 10px;
          background: var(--bg-card);
          border-radius: var(--radius);
          border: 1px solid var(--border);
          margin-top: -8px;
          margin-bottom: 16px;
        }

        /* ── Solve button ── */
        .solve-btn {
          width: 100%;
          padding: 10px;
          font-size: 13px;
          font-weight: 500;
          background: var(--accent);
          color: #fff;
          border-radius: var(--radius);
          letter-spacing: .03em;
        }
        .solve-btn:hover:not(:disabled) { background: var(--accent-hover); }
        .solve-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .solve-btn.loading { background: var(--accent-hover); }

        /* ── Error ── */
        .error-box {
          font-size: 12px;
          color: var(--danger);
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.25);
          border-radius: var(--radius);
          padding: 8px 10px;
          line-height: 1.5;
        }

        /* ── Main area ── */
        .main-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
        }
        .graph-area {
          flex: 1;
          min-height: 0;
          padding: 12px;
        }
      `}</style>
    </div>
  );
};

export default App;
