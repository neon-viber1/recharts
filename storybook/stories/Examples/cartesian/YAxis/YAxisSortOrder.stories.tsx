import React from 'react';
import { Line, LineChart, Tooltip, XAxis, YAxis } from '../../../../../src';
import { pageData } from '../../../data';

export default {
  component: YAxis,
  title: 'Examples/cartesian/YAxis/SortOrder',
};

/**
 * Both axes are on the left. The axis with the lower `sortOrder` sits closest to the plot area,
 * so axis "b" (sortOrder 0) is adjacent to the plot and axis "a" (sortOrder 1) is outermost,
 * although without sortOrder the axes would be ordered by id and "a" would be adjacent to the plot.
 */
export const YAxisSortOrder = {
  render: () => {
    return (
      <LineChart width={600} height={400} data={pageData}>
        <XAxis dataKey="name" />
        <YAxis yAxisId="a" orientation="left" width={60} stroke="#8884d8" sortOrder={1} />
        <YAxis yAxisId="b" orientation="left" width={60} stroke="#82ca9d" sortOrder={0} />
        <Line yAxisId="a" dataKey="uv" stroke="#8884d8" />
        <Line yAxisId="b" dataKey="pv" stroke="#82ca9d" />
        <Tooltip />
      </LineChart>
    );
  },
};
