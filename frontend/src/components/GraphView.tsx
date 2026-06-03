import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';
import type { SolveResponse } from '../services/api';

interface Props {
  result: SolveResponse | null;
}

const CONSTRAINT_COLORS = [
  '#22c55e', '#f59e0b', '#ec4899', '#a78bfa',
  '#67e8f9', '#fb923c', '#86efac', '#fde68a',
];

const GraphView: React.FC<Props> = ({ result }) => {
  const traces = useMemo(() => {
    if (!result) return [];

    const data: Plotly.Data[] = [];

    // Región factible (relleno)
    const region = [...result.feasibleRegion, result.feasibleRegion[0]];
    data.push({
      x: region.map((p) => p.x),
      y: region.map((p) => p.y),
      fill: 'toself',
      fillcolor: 'rgba(59,130,246,0.12)',
      line: { color: 'rgba(59,130,246,0.4)', width: 1.5 },
      mode: 'lines',
      name: 'Región factible',
      type: 'scatter',
      hoverinfo: 'skip',
    });

    // Líneas de restricción
    result.constraintLines.forEach((cl, i) => {
      if (cl.points.length < 2) return;
      data.push({
        x: cl.points.map((p) => p.x),
        y: cl.points.map((p) => p.y),
        mode: 'lines',
        line: {
          color: CONSTRAINT_COLORS[i % CONSTRAINT_COLORS.length],
          width: 1.5,
          dash: 'dot',
        },
        name: cl.label,
        type: 'scatter',
        hoverinfo: 'name',
      });
    });

    // Vértices
    data.push({
      x: result.vertices.map((p) => p.x),
      y: result.vertices.map((p) => p.y),
      mode: 'markers+text',
      marker: { size: 7, color: '#3b82f6', symbol: 'circle' },
      text: result.vertices.map((p) => `(${p.x}, ${p.y})`),
      textposition: 'top center',
      textfont: { size: 10, color: '#7a7f8e' } as object,
      name: 'Vértices',
      type: 'scatter',
      hovertemplate: '(%{x}, %{y})<extra>Vértice</extra>',
    } as unknown as Plotly.Data);

    // Punto óptimo
    const op = result.optimalPoint;
    data.push({
      x: [op.x],
      y: [op.y],
      mode: 'markers+text',
      marker: {
        size: 14,
        color: '#f59e0b',
        symbol: 'star',
        line: { color: '#b45309', width: 1.5 },
      },
      text: [`★ (${op.x}, ${op.y})`],
      textposition: 'top right',
      textfont: { size: 11, color: '#f59e0b' } as object,
      name: `Óptimo (Z=${result.optimalValue})`,
      type: 'scatter',
      hovertemplate: `Óptimo<br>x=%{x}, y=%{y}<br>Z=${result.optimalValue}<extra></extra>`,
    } as unknown as Plotly.Data);

    return data;
  }, [result]);

  const layout = useMemo<Partial<Plotly.Layout>>(() => {
    let maxVal = 15;
    if (result) {
      const coords = result.vertices.flatMap((p) => [p.x, p.y]);
      if (coords.length > 0) maxVal = Math.max(...coords, 10) * 1.3;
    }
    return {
      margin: { l: 40, r: 20, t: 16, b: 40 },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: "'IBM Plex Sans', sans-serif", color: '#7a7f8e', size: 11 },
      xaxis: {
        range: [0, maxVal],
        title: { text: 'X', font: { size: 12, color: '#7a7f8e' } },
        gridcolor: 'rgba(255,255,255,0.05)',
        zerolinecolor: 'rgba(255,255,255,0.15)',
        zerolinewidth: 1.5,
        tickcolor: '#2a2d35',
        linecolor: '#2a2d35',
      },
      yaxis: {
        range: [0, maxVal],
        title: { text: 'Y', font: { size: 12, color: '#7a7f8e' } },
        gridcolor: 'rgba(255,255,255,0.05)',
        zerolinecolor: 'rgba(255,255,255,0.15)',
        zerolinewidth: 1.5,
        tickcolor: '#2a2d35',
        linecolor: '#2a2d35',
      },
      legend: {
        orientation: 'h',
        y: -0.18,
        font: { size: 10, color: '#7a7f8e' },
        bgcolor: 'rgba(0,0,0,0)',
      },
      showlegend: true,
    };
  }, [result]);

  if (!result) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-dim)',
        fontSize: 13,
        height: '100%',
      }}>
        Ingresa los datos y presiona Resolver
      </div>
    );
  }

  return (
    <Plot
      data={traces}
      layout={layout}
      config={{ responsive: true, displayModeBar: false }}
      style={{ width: '100%', height: '100%' }}
      useResizeHandler
    />
  );
};

export default GraphView;
