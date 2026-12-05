import * as React from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from '../../src';

/*
 * Stories used to check how ResponsiveContainer behaves when the page is rendered with print media styles.
 */

const data = [
  { name: 'A', uv: 400 },
  { name: 'B', uv: 300 },
  { name: 'C', uv: 200 },
  { name: 'D', uv: 278 },
];

function PrintChart() {
  return (
    <LineChart data={data}>
      <XAxis dataKey="name" />
      <YAxis />
      <Line dataKey="uv" isAnimationActive={false} />
    </LineChart>
  );
}

export const FixedHeightAncestor = () => (
  <div style={{ width: 600, height: 300 }}>
    <ResponsiveContainer width="100%" height="100%">
      <PrintChart />
    </ResponsiveContainer>
  </div>
);

export const NumericHeight = () => (
  <div style={{ width: 600 }}>
    <ResponsiveContainer width="100%" height={300}>
      <PrintChart />
    </ResponsiveContainer>
  </div>
);

export const Aspect = () => (
  <div style={{ width: 600 }}>
    <ResponsiveContainer width="100%" aspect={2}>
      <PrintChart />
    </ResponsiveContainer>
  </div>
);

/**
 * Simulates an application print stylesheet that removes the definite height from the chart's ancestor.
 * In that case the percentage height of ResponsiveContainer resolves to 0 and there is nothing to render into.
 */
export const CollapsedInPrint = () => (
  <div>
    <style>{'@media print { .print-shell { height: auto !important; } }'}</style>
    <div className="print-shell" style={{ width: 600, height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PrintChart />
      </ResponsiveContainer>
    </div>
  </div>
);
