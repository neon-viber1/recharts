import React, { useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Cell, Scatter, ScatterChart, XAxis, YAxis } from '../../../../../src';

export default {
  title: 'Examples/cartesian/Scatter/ScatterCellMouseLeave',
};

const data = [
  { x: 100, y: 200 },
  { x: 120, y: 100 },
  { x: 170, y: 300 },
  { x: 140, y: 250 },
];

function HoverableCells() {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <ScatterChart width={400} height={400}>
      <XAxis dataKey="x" type="number" />
      <YAxis dataKey="y" type="number" />
      <Scatter data={data}>
        {data.map((_entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={hovered === index ? 'red' : 'blue'}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
      </Scatter>
    </ScatterChart>
  );
}

function getRedSymbols(canvasElement: HTMLElement): number {
  return Array.from(canvasElement.querySelectorAll('.recharts-scatter-symbol path')).filter(
    path => path.getAttribute('fill') === 'red',
  ).length;
}

export const CellMouseLeave = {
  render: () => <HoverableCells />,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('.recharts-scatter-symbol')).toHaveLength(data.length));
    const symbols = Array.from(canvasElement.querySelectorAll('.recharts-scatter-symbol'));
    for (const symbol of symbols) {
      // eslint-disable-next-line no-await-in-loop
      await userEvent.hover(symbol);
      // eslint-disable-next-line no-await-in-loop
      await waitFor(() => expect(getRedSymbols(canvasElement)).toBe(1));
    }
    await userEvent.unhover(symbols[symbols.length - 1]);
    await waitFor(() => expect(getRedSymbols(canvasElement)).toBe(0));
  },
};
