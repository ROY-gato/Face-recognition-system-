import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartTooltip from './ChartTooltip'

export default function ReportTrendChart({ data, height = 300, color = '#2563EB' }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} dy={10} />
          <YAxis
            domain={[60, 100]}
            ticks={[60, 70, 80, 90, 100]}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
            width={52}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(37, 99, 235, 0.04)' }} />
          <Bar dataKey="rate" name="Attendance rate" fill={color} radius={[5, 5, 0, 0]} barSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
