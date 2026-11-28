import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartTooltip from './ChartTooltip'

const colors = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD']

export default function CourseAttendanceChart({ data, height = 280 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 4, bottom: 0 }}
          barCategoryGap={14}
        >
          <CartesianGrid horizontal={false} strokeDasharray="4 4" />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <YAxis
            type="category"
            dataKey="code"
            axisLine={false}
            tickLine={false}
            width={48}
            tick={{ fill: '#475569', fontSize: 11.5, fontWeight: 600 }}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: 'rgba(37, 99, 235, 0.04)' }}
            labelFormatter={(label) => data.find((item) => item.code === label)?.name || label}
          />
          <Bar dataKey="rate" name="Attendance rate" radius={[0, 5, 5, 0]} barSize={16} background={{ fill: '#F1F5F9' }}>
            {data.map((entry, index) => (
              <Cell key={entry.code} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
