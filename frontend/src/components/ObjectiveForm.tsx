import React from 'react';
import type { Objective } from '../services/api';

interface Props {
  objective: Objective;
  onChange: (o: Objective) => void;
}

const ObjectiveForm: React.FC<Props> = ({ objective, onChange }) => {
  return (
    <div className="section">
      <p className="section-title">Función objetivo</p>
      <div className="obj-row">
        <select
          value={objective.type}
          onChange={(e) =>
            onChange({ ...objective, type: e.target.value as 'max' | 'min' })
          }
          style={{ width: 110 }}
        >
          <option value="max">Maximizar</option>
          <option value="min">Minimizar</option>
        </select>
      </div>
      <div className="obj-row" style={{ marginTop: 8 }}>
        <input
          type="number"
          value={objective.x}
          step="any"
          style={{ width: 64 }}
          onChange={(e) =>
            onChange({ ...objective, x: parseFloat(e.target.value) || 0 })
          }
        />
        <span className="label-text">X  +</span>
        <input
          type="number"
          value={objective.y}
          step="any"
          style={{ width: 64 }}
          onChange={(e) =>
            onChange({ ...objective, y: parseFloat(e.target.value) || 0 })
          }
        />
        <span className="label-text">Y</span>
      </div>

      <style>{`
        .section { margin-bottom: 20px; }
        .section-title {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 8px;
        }
        .obj-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .label-text {
          font-size: 13px;
          color: var(--text-muted);
          font-family: var(--mono);
        }
      `}</style>
    </div>
  );
};

export default ObjectiveForm;
