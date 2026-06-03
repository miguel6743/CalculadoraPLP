import React from 'react';
import type { SolveResponse } from '../services/api';

interface Props {
  result: SolveResponse;
}

const ResultsTable: React.FC<Props> = ({ result }) => {
  const { evaluations, optimalPoint, optimalValue, objective } = result;

  const isOptimal = (x: number, y: number) =>
    Math.abs(x - optimalPoint.x) < 1e-8 && Math.abs(y - optimalPoint.y) < 1e-8;

  return (
    <div className="rt-wrapper">
      <p className="rt-title">Evaluación en vértices</p>

      <div className="rt-table-wrapper">
        <table className="rt-table">
          <thead>
            <tr>
              <th>X</th>
              <th>Y</th>
              <th>Z = {objective.x}x + {objective.y}y</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {evaluations.map((e, i) => {
              const opt = isOptimal(e.x, e.y);
              return (
                <tr key={i} className={opt ? 'row-optimal' : ''}>
                  <td>{e.x}</td>
                  <td>{e.y}</td>
                  <td style={{ fontWeight: opt ? 500 : 400 }}>{e.z}</td>
                  <td>{opt && <span className="badge-opt">óptimo</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rt-summary">
        <div className="rt-item">
          <span className="rt-label">Punto óptimo</span>
          <span className="rt-value">({optimalPoint.x},&nbsp;{optimalPoint.y})</span>
        </div>
        <div className="rt-sep" />
        <div className="rt-item">
          <span className="rt-label">Valor {objective.type === 'max' ? 'máximo' : 'mínimo'}</span>
          <span className="rt-value highlight">Z = {optimalValue}</span>
        </div>
      </div>

      <style>{`
        .rt-wrapper { padding: 16px 20px; border-top: 1px solid var(--border); }
        .rt-title {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 10px;
        }
        .rt-table-wrapper { overflow-x: auto; margin-bottom: 14px; }
        .rt-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          font-family: var(--mono);
        }
        .rt-table th {
          text-align: left;
          padding: 5px 12px;
          font-size: 11px;
          font-weight: 500;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border);
          white-space: nowrap;
          font-family: var(--font);
          letter-spacing: .04em;
        }
        .rt-table td {
          padding: 6px 12px;
          border-bottom: 1px solid var(--border);
          color: var(--text);
        }
        .row-optimal td { background: var(--optimal-dim); color: var(--optimal); }
        .badge-opt {
          font-size: 10px;
          font-family: var(--font);
          padding: 2px 8px;
          border-radius: 20px;
          background: rgba(245,158,11,0.15);
          color: var(--optimal);
          letter-spacing: .04em;
        }
        .rt-summary {
          display: flex;
          align-items: center;
          gap: 16px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 12px 16px;
        }
        .rt-item { display: flex; flex-direction: column; gap: 2px; }
        .rt-label { font-size: 10px; color: var(--text-muted); text-transform: uppercase; letter-spacing: .06em; }
        .rt-value { font-family: var(--mono); font-size: 14px; font-weight: 500; color: var(--text); }
        .rt-value.highlight { color: var(--optimal); }
        .rt-sep { width: 1px; height: 32px; background: var(--border); }
      `}</style>
    </div>
  );
};

export default ResultsTable;
