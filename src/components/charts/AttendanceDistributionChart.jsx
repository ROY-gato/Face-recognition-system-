import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import ChartTooltip from './ChartTooltip'

export default function AttendanceDistributionChart({ data, height = 190 }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const present = data.find((item) => item.name === 'Present')

  return (
    <div>
      <div className="relative mx-auto" style={{ width: '100%', maxWidth: 230, height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={3}
              cornerRadius={4}
              strokeWidth={0}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip suffix="%" />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[26px] font-bold tracking-[-0.03em] text-ink">{present?.value ?? total}%</span>
          <span className="mt-0.5 text-[11px] font-medium text-muted">Present rate</span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="flex-1 text-[12.5px] text-slate-600">{item.name}</span>
            <span className="text-[12.5px] font-semibold text-ink">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
