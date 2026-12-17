'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const tagColor = index => `hsl(${(210 + index * 137.508) % 360}, 72%, 55%)`
const percentage = new Intl.NumberFormat('es-PE', { style: 'percent', maximumSignificantDigits: 3 })
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return <div className="rounded-lg border border-hairline/60 bg-canvas px-2.5 py-1.5 text-xs"><p className="font-medium text-[10px]">{label}</p>{payload.map((e, i) => <p key={i} style={{ color: e.color }} className="text-[10px] font-mono">{e.name}: {e.value}</p>)}</div>
  return null
}

export default function ChartView({ stats }) {
  if (!stats) return null
  const { ratingDistribution, temporalProgress, topTags } = stats
  const ratingData = ratingDistribution || []

  const getLast7 = (tp) => {
    if (!tp?.length) return []
    const today = new Date(); today.setHours(0, 0, 0, 0)
    return Array.from({ length: 7 }, (_, i) => {
      const target = new Date(today); target.setDate(target.getDate() - (6 - i))
      const existing = tp.find(item => {
        if (typeof item.month === 'string' && item.month.includes('-')) {
          const [y, m, d] = item.month.split('-').map(Number)
          const itemDate = new Date(y, m - 1, d)
          return itemDate.getFullYear() === target.getFullYear() && itemDate.getMonth() === target.getMonth() && itemDate.getDate() === target.getDate()
        }
        const id = new Date(item.month); id.setHours(0, 0, 0, 0)
        return id.getTime() === target.getTime()
      })
      return { month: target.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }), count: existing ? Number(existing.count) : 0 }
    })
  }

  const progressData = getLast7(temporalProgress)
  const tagsData = topTags || []
  const totalTags = tagsData.reduce((total, item) => total + item.count, 0)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="border-hairline">
        <CardHeader className="p-3 pb-1"><CardTitle className="text-xs">Distribución por Rating</CardTitle></CardHeader>
        <CardContent className="p-3"><div className="h-[220px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={ratingData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--hairline))" strokeOpacity={0.6} />
          <XAxis dataKey="category" angle={-30} textAnchor="end" height={55} fontSize={10} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
          <YAxis allowDecimals={false} fontSize={10} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#0066cc" radius={[3, 3, 0, 0]} />
        </BarChart></ResponsiveContainer></div></CardContent>
      </Card>

      <Card className="border-hairline">
        <CardHeader className="p-3 pb-1"><CardTitle className="text-xs">Últimos 7 Días</CardTitle></CardHeader>
        <CardContent className="p-3"><div className="h-[220px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={progressData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--hairline))" strokeOpacity={0.6} />
          <XAxis dataKey="month" angle={-30} textAnchor="end" height={55} fontSize={10} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
          <YAxis allowDecimals={false} fontSize={10} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="count" stroke="#0066cc" strokeWidth={2} dot={{ fill: '#0066cc', strokeWidth: 1.5, r: 3 }} activeDot={{ r: 4 }} />
        </LineChart></ResponsiveContainer></div></CardContent>
      </Card>

      {totalTags > 0 && (
        <Card className="min-w-0 md:col-span-2 border-hairline">
          <CardHeader className="p-3 pb-1">
            <CardTitle className="text-xs">Distribución de etiquetas</CardTitle>
            <p className="text-xs text-muted-foreground">Porcentajes sobre {totalTags} apariciones. Un problema puede tener varias etiquetas.</p>
          </CardHeader>
          <CardContent className="grid items-center gap-3 p-3 md:grid-cols-2">
            <div className="relative h-56 min-w-0 md:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={tagsData} dataKey="count" nameKey="tag" outerRadius="96%" innerRadius="62%" stroke="none">
                    {tagsData.map(({ tag }, i) => <Cell key={tag} fill={tagColor(i)} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tabular-nums">{tagsData.length}</span>
                <span className="text-xs text-muted-foreground">{tagsData.length === 1 ? 'etiqueta' : 'etiquetas'}</span>
              </div>
            </div>
            <div className="max-h-72 min-w-0 overflow-y-auto pr-2" tabIndex={0} role="region" aria-label="Frecuencias por etiqueta">
              <table className="w-full text-right text-xs tabular-nums">
                <thead className="text-muted-foreground">
                  <tr><th className="text-left">Etiqueta</th><th>Cantidad</th><th>%</th></tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {tagsData.map(({ tag, count }, i) => (
                    <tr key={tag}>
                      <th scope="row" className="py-2 pr-2 text-left font-normal">
                        <span className="flex items-center gap-2 [overflow-wrap:anywhere]">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: tagColor(i) }} />
                          {tag}
                        </span>
                      </th>
                      <td>{count}</td>
                      <td className="pl-2 whitespace-nowrap">{percentage.format(count / totalTags)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
