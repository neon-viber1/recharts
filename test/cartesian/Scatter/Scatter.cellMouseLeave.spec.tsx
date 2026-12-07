import React, { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Cell, Scatter, ScatterChart, XAxis, YAxis } from '../../../src';
import { rechartsTestRender } from '../../helper/createSelectorTestCase';
import { userEventSetup } from '../../helper/userEventSetup';

const data = [
  { x: 100, y: 200 },
  { x: 120, y: 100 },
  { x: 170, y: 300 },
  { x: 140, y: 250 },
];

function getSymbols(container: Element): ReadonlyArray<Element> {
  return Array.from(container.querySelectorAll('.recharts-scatter-symbol'));
}

function getFill(symbol: Element): string | null {
  return symbol.querySelector('path')?.getAttribute('fill') ?? null;
}

function flush() {
  act(() => {
    vi.runOnlyPendingTimers();
  });
}

function getRedCount(container: Element): number {
  return getSymbols(container).filter(s => getFill(s) === 'red').length;
}

describe('Scatter Cell mouse events on fast pointer movement', () => {
  const calls: string[] = [];

  beforeEach(() => {
    calls.length = 0;
    vi.useFakeTimers();
  });

  function CellChart() {
    const [hovered, setHovered] = useState<number | null>(null);
    return (
      <ScatterChart width={400} height={400}>
        <XAxis dataKey="x" type="number" />
        <YAxis dataKey="y" type="number" />
        <Scatter data={data} isAnimationActive={false}>
          {data.map((_entry, i) => (
            <Cell
              key={`cell-${i}`}
              fill={hovered === i ? 'red' : 'blue'}
              onMouseEnter={() => {
                calls.push(`enter${i}`);
                setHovered(i);
              }}
              onMouseLeave={() => {
                calls.push(`leave${i}`);
                setHovered(null);
              }}
            />
          ))}
        </Scatter>
      </ScatterChart>
    );
  }

  it('calls enter and leave once for a single dot', async () => {
    const user = userEventSetup();
    const { container } = rechartsTestRender(<CellChart />);
    const symbols = getSymbols(container);
    expect(symbols).toHaveLength(4);
    await user.hover(symbols[0]);
    flush();
    expect(getFill(getSymbols(container)[0])).toBe('red');
    await user.unhover(symbols[0]);
    expect(calls).toEqual(['enter0', 'leave0']);
    expect(getRedCount(container)).toBe(0);
  });

  it('pairs every enter with one leave when moving across dots', async () => {
    const user = userEventSetup();
    const { container } = rechartsTestRender(<CellChart />);
    const symbols = getSymbols(container);
    for (let i = 0; i < 4; i++) {
      // eslint-disable-next-line no-await-in-loop
      await user.hover(symbols[i]);
      flush();
      expect(getRedCount(container)).toBe(1);
    }
    await user.unhover(symbols[3]);
    expect(calls).toEqual(['enter0', 'leave0', 'enter1', 'leave1', 'enter2', 'leave2', 'enter3', 'leave3']);
    expect(getRedCount(container)).toBe(0);
  });

  it('keeps the DOM node of the hovered symbol across the re-render', async () => {
    const user = userEventSetup();
    const { container } = rechartsTestRender(<CellChart />);
    const before = getSymbols(container);
    const pathBefore = before[1].querySelector('path');
    await user.hover(before[1]);
    flush();
    const after = getSymbols(container);
    expect(after[1]).toBe(before[1]);
    expect(after[1].querySelector('path')).toBe(pathBefore);
    expect(getFill(after[1])).toBe('red');
    fireEvent.mouseLeave(before[1]);
    expect(calls).toEqual(['enter1', 'leave1']);
  });

  it('pairs Scatter-level handlers when moving across dots', async () => {
    const user = userEventSetup();
    const received: unknown[] = [];
    const onMouseEnter = vi.fn((entry: unknown) => {
      received.push(entry);
      calls.push(`enter${received.length - 1}`);
    });
    const onMouseLeave = vi.fn(() => {
      calls.push(`leave${received.length - 1}`);
    });
    const { container } = rechartsTestRender(
      <ScatterChart width={400} height={400}>
        <XAxis dataKey="x" type="number" />
        <YAxis dataKey="y" type="number" />
        <Scatter data={data} isAnimationActive={false} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />
      </ScatterChart>,
    );
    const symbols = getSymbols(container);
    for (let i = 0; i < 4; i++) {
      // eslint-disable-next-line no-await-in-loop
      await user.hover(symbols[i]);
    }
    await user.unhover(symbols[3]);
    expect(calls).toEqual(['enter0', 'leave0', 'enter1', 'leave1', 'enter2', 'leave2', 'enter3', 'leave3']);
    // each enter receives a distinct point
    expect(new Set(received).size).toBe(4);
  });
});
