import React from 'react';
import { describe, expect, it } from 'vitest';
import { Line, LineChart, XAxis } from '../../../src';
import { pageData } from '../../../storybook/stories/data';
import { rechartsTestRender } from '../../helper/createSelectorTestCase';

/**
 * jsdom does not render tick labels, so axes are identified by their tick count.
 */
const TICKS: Record<string, number[]> = {
  a: [0, 1],
  b: [0, 1, 2],
  c: [0, 1, 3, 4],
  d: [0, 1, 2, 3, 4],
};

function xAxisY(container: Element, id: string): number {
  const found = Array.from(container.querySelectorAll('.recharts-xAxis')).find(
    el => el.querySelectorAll('.recharts-cartesian-axis-tick-line').length === TICKS[id].length,
  );
  if (found == null) {
    throw new Error(`axis ${id} not found`);
  }
  return Number(found.querySelector('.recharts-cartesian-axis-line')?.getAttribute('y1'));
}

describe('XAxis sortOrder', () => {
  it('(i) orders XAxes by sortOrder for bottom and top', () => {
    const { container } = rechartsTestRender(
      <LineChart width={500} height={300} data={pageData}>
        <XAxis
          xAxisId="a"
          ticks={TICKS.a}
          type="number"
          domain={[0, 4]}
          orientation="bottom"
          height={30}
          sortOrder={1}
        />
        <XAxis
          xAxisId="b"
          ticks={TICKS.b}
          type="number"
          domain={[0, 4]}
          orientation="bottom"
          height={30}
          sortOrder={0}
        />
        <XAxis xAxisId="c" ticks={TICKS.c} type="number" domain={[0, 4]} orientation="top" height={30} sortOrder={1} />
        <XAxis xAxisId="d" ticks={TICKS.d} type="number" domain={[0, 4]} orientation="top" height={30} sortOrder={0} />
        <Line dataKey="uv" xAxisId="a" />
      </LineChart>,
    );
    expect(xAxisY(container, 'b')).toBeLessThan(xAxisY(container, 'a'));
    expect(xAxisY(container, 'd')).toBeGreaterThan(xAxisY(container, 'c'));
  });
});
