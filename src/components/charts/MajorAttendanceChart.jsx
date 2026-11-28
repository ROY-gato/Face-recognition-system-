import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartTooltip from './ChartTooltip'

export default function MajorAttendanceChart({ data, height = 260 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis
            dataKey="short"
            axisLine={false}
            tickLine={false}
            dy={10}
            tick={{ fill: '#64748B', fontSize: 11 }}
          />
          <YAxis
            domain={[60, 100]}
            ticks={[60, 70, 80, 90, 100]}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
            width={52}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: 'rgba(37, 99, 235, 0.04)' }}
            labelFormatter={(label) => data.find((item) => item.short === label)?.major || label}
          />
          <Bar dataKey="rate" name="Attendance rate" fill="#2563EB" radius={[5, 5, 0, 0]} barSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
