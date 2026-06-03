import React from 'react';
import type { Constraint } from '../services/api';

interface Props {
  constraints: Constraint[];
  onChange: (cs: Constraint[]) => void;
}

const ConstraintsTable: React.FC<Props> = ({ constraints, onChange }) => {
  const update = (i: number, field: keyof Constraint, value: string | number) => {
    const updated = constraints.map((c, idx) => {
      if (idx !== i) return c;
      if (field === 'operator') return { ...c, operator: value as Constraint['operator'] };
      return { ...c, [field]: parseFloat(value as string) || 0 };
    });
    onChange(updated);
  };

  const add = () => {
    onChange([...constraints, { x: 1, y: 1, operator: '<=', value: 10 }]);
  };

  const remove = (i: number) => {
    onChange(constraints.filter((_, idx) => idx !== i));
  };

  return (
    <div className="section">
      <div className="ct-header">
        <p className="section-title">Restricciones</p>
        <button className="add-btn" onClick={add}>+ Agregar</button>
      </div>

      {constraints.length === 0 && (
        <p style={{ color: 'var(--text-dim)', fontSize: 12, padding: '8px 0' }}>
          Sin restricciones. Agrega al menos una.
        </p>
      )}

      <div className="ct-list">
        {constraints.map((c, i) => (
          <div key={i} className="ct-row">
            <span className="ct-idx">{i + 1}</span>
            <input
              type="number"
              value={c.x}
              step="any"
              style={{ width: 52 }}
              onChange={(e) => update(i, 'x', e.target.value)}
              title="Coeficiente X"
            />
            <span className="ct-label">x</span>
            <input
              type="number"
              value={c.y}
              step="any"
              style={{ width: 52 }}
              onChange={(e) => update(i, 'y', e.target.value)}
              title="Coeficiente Y"
            />
            <span className="ct-label">y</span>
            <select
              value={c.operator}
              style={{ width: 52 }}
              onChange={(e) => update(i, 'operator', e.target.value)}
            >
              <option value="<=">≤</option>
              <option value=">=">≥</option>
              <option value="=">=</option>
            </select>
            <input
              type="number"
              value={c.value}
              step="any"
              style={{ width: 60 }}
              onChange={(e) => update(i, 'value', e.target.value)}
              title="Valor RHS"
            />
            <button className="del-btn" onClick={() => remove(i)} title="Eliminar">×</button>
          </div>
        ))}
      </div>

      <style>{`
        .ct-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .section-title {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin: 0;
        }
        .add-btn {
          font-size: 11px;
          padding: 4px 10px;
          background: var(--bg-card);
          color: var(--text-muted);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .add-btn:hover { color: var(--text); border-color: var(--border-light); }
        .ct-list { display: flex; flex-direction: column; gap: 6px; }
        .ct-row {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .ct-idx {
          font-size: 10px;
          color: var(--text-dim);
          font-family: var(--mono);
          width: 14px;
          text-align: right;
          flex-shrink: 0;
        }
        .ct-label {
          font-size: 12px;
          color: var(--text-muted);
          font-family: var(--mono);
        }
        .del-btn {
          font-size: 14px;
          padding: 4px 8px;
          background: transparent;
          color: var(--text-dim);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          line-height: 1;
        }
        .del-btn:hover { color: var(--danger); border-color: var(--danger); }
        .section { margin-bottom: 20px; }
      `}</style>
    </div>
  );
};

export default ConstraintsTable;
