import React, { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { Line, LineChart, YAxis } from '../../../src';
import { pageData } from '../../../storybook/stories/data';
import { rechartsTestRender } from '../../helper/createSelectorTestCase';

/**
 * jsdom does not render tick labels, so axes are identified by their tick count: see TICKS below.
 */
const TICKS: Record<string, number[]> = {
  abc: [0, 100],
  def: [0, 100, 200],
  '1': [0, 100],
  '2': [0, 100, 200],
};

function findAxis(container: Element, axisClass: string, id: string): Element {
  const found = Array.from(container.querySelectorAll(`.${axisClass}`)).find(
    el => el.querySelectorAll('.recharts-cartesian-axis-tick-line').length === TICKS[id].length,
  );
  if (found == null) {
    throw new Error(`axis ${id} not found`);
  }
  return found;
}

function yAxisX(container: Element, id: string): number {
  const line = findAxis(container, 'recharts-yAxis', id).querySelector('.recharts-cartesian-axis-line');
  return Number(line?.getAttribute('x1'));
}

function renderY(axes: ReactNode) {
  return rechartsTestRender(
    <LineChart width={500} height={300} data={pageData}>
      {axes}
      <Line dataKey="uv" yAxisId="abc" />
      <Line dataKey="pv" yAxisId="def" />
    </LineChart>,
  );
}

describe('YAxis sortOrder', () => {
  it('(a) keeps id order regardless of JSX order when sortOrder is not set', () => {
    const { container, rerender } = renderY(
      <>
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} />
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} />
      </>,
    );
    const before = { abc: yAxisX(container, 'abc'), def: yAxisX(container, 'def') };
    expect(before.def).toBeLessThan(before.abc);
    rerender(
      <LineChart width={500} height={300} data={pageData}>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} />
        <Line dataKey="uv" yAxisId="abc" />
        <Line dataKey="pv" yAxisId="def" />
      </LineChart>,
    );
    expect({ abc: yAxisX(container, 'abc'), def: yAxisX(container, 'def') }).toEqual(before);
  });

  it('(b) reverses id order when sortOrder says so', () => {
    const { container } = renderY(
      <>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} sortOrder={1} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} sortOrder={0} />
      </>,
    );
    expect(yAxisX(container, 'abc')).toBeLessThan(yAxisX(container, 'def'));
  });

  it('(c) works for right orientation', () => {
    const { container } = renderY(
      <>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="right" width={40} sortOrder={1} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="right" width={40} sortOrder={0} />
      </>,
    );
    expect(yAxisX(container, 'def')).toBeLessThan(yAxisX(container, 'abc'));
  });

  it('(d) works for mirrored left axes', () => {
    const { container } = renderY(
      <>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" mirror width={40} sortOrder={1} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" mirror width={40} sortOrder={0} />
      </>,
    );
    expect(yAxisX(container, 'def')).toBeLessThan(yAxisX(container, 'abc'));
  });

  it('(e) mixed: axes without sortOrder default to 0', () => {
    const { container } = renderY(
      <>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} sortOrder={-1} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} />
      </>,
    );
    // abc has the lowest sortOrder so it is closest to the plot, i.e. to the right of def
    expect(yAxisX(container, 'abc')).toBeGreaterThan(yAxisX(container, 'def'));
  });

  it('(f) equal sortOrder falls back to id order, also for numeric ids', () => {
    const { container } = rechartsTestRender(
      <LineChart width={500} height={300} data={pageData}>
        <YAxis yAxisId={2} ticks={TICKS['2']} orientation="left" width={40} sortOrder={5} />
        <YAxis yAxisId={1} ticks={TICKS['1']} orientation="left" width={40} sortOrder={5} />
        <Line dataKey="uv" yAxisId={1} />
        <Line dataKey="pv" yAxisId={2} />
      </LineChart>,
    );
    expect(yAxisX(container, '2')).toBeLessThan(yAxisX(container, '1'));
  });

  it('(g) negative sortOrder places the axis closest to the plot', () => {
    const { container } = renderY(
      <>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} sortOrder={0} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} sortOrder={-10} />
      </>,
    );
    expect(yAxisX(container, 'def')).toBeGreaterThan(yAxisX(container, 'abc'));
  });

  it('(h) repositions axes when sortOrder changes on rerender', () => {
    const chart = (abcOrder: number) => (
      <LineChart width={500} height={300} data={pageData}>
        <YAxis yAxisId="abc" ticks={TICKS.abc} orientation="left" width={40} sortOrder={abcOrder} />
        <YAxis yAxisId="def" ticks={TICKS.def} orientation="left" width={40} sortOrder={0} />
        <Line dataKey="uv" yAxisId="abc" />
        <Line dataKey="pv" yAxisId="def" />
      </LineChart>
    );
    const { container, rerender } = rechartsTestRender(chart(-1));
    expect(yAxisX(container, 'abc')).toBeGreaterThan(yAxisX(container, 'def'));
    rerender(chart(1));
    expect(yAxisX(container, 'abc')).toBeLessThan(yAxisX(container, 'def'));
  });
});
