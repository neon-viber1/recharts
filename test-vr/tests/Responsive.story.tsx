import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '../../src';

const data = [
  { date: 'Jan', value: 10 },
  { date: 'Feb', value: 30 },
  { date: 'Mar', value: 20 },
  { date: 'Apr', value: 50 },
  { date: 'May', value: 40 },
  { date: 'Jun', value: 60 },
];

type Kind = 'area' | 'bar' | 'pie';
type Layout = 'grid' | 'flex';
type Mode = 'responsive' | 'container';

function Chart({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'area':
      return (
        <AreaChart data={data} responsive style={{ width: '100%', height: '100%' }}>
          <CartesianGrid vertical={false} />
          <YAxis dataKey="value" width={40} />
          <XAxis dataKey="date" />
          <Tooltip />
          <Area dataKey="value" isAnimationActive={false} />
        </AreaChart>
      );
    case 'bar':
      return (
        <BarChart data={data} responsive style={{ width: '100%', height: '100%' }}>
          <CartesianGrid vertical={false} />
          <YAxis dataKey="value" width={40} />
          <XAxis dataKey="date" />
          <Bar dataKey="value" isAnimationActive={false} />
        </BarChart>
      );
    default:
      return (
        <PieChart responsive style={{ width: '100%', height: '100%' }}>
          <Pie data={data} dataKey="value" nameKey="date" isAnimationActive={false} />
        </PieChart>
      );
  }
}

function ContainerChart({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'area':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid vertical={false} />
            <YAxis dataKey="value" width={40} />
            <XAxis dataKey="date" />
            <Area dataKey="value" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      );
    case 'bar':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <YAxis dataKey="value" width={40} />
            <XAxis dataKey="date" />
            <Bar dataKey="value" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      );
    default:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="date" isAnimationActive={false} />
          </PieChart>
        </ResponsiveContainer>
      );
  }
}

/**
 * A card with a header and a content area that fills the rest of the card,
 * placed in a grid cell or in a flex row, inside an outer div whose width the test changes.
 */
export function ResizableCard({
  kind,
  layout,
  mode,
  outerWidth,
}: {
  kind: Kind;
  layout: Layout;
  mode: Mode;
  outerWidth: number;
}) {
  const card = (
    <div data-testid="cell" style={{ display: 'flex', flexDirection: 'column', height: 320, border: '1px solid gray' }}>
      <div style={{ flex: 'none' }}>this is a chart</div>
      <div style={{ flex: 1, minHeight: 0 }}>
        {mode === 'responsive' ? <Chart kind={kind} /> : <ContainerChart kind={kind} />}
      </div>
    </div>
  );
  if (layout === 'grid') {
    return (
      <div data-testid="outer" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: outerWidth }}>
        {card}
        <div />
      </div>
    );
  }
  return (
    <div data-testid="outer" style={{ width: outerWidth }}>
      <div style={{ display: 'flex' }}>
        <div style={{ flex: 1 }}>{card}</div>
      </div>
    </div>
  );
}

export function BlockParentWithHeightProp() {
  return (
    <div data-testid="block">
      <BarChart data={data} responsive style={{ width: '100%' }} height={300}>
        <Bar dataKey="value" isAnimationActive={false} />
      </BarChart>
    </div>
  );
}
