'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Sparkles, PenTool, Hash, TrendingUp, Loader2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

const PLAN_LIMITS = {
    free: 10000,
    pro: 50000,
    business: 100000,
}

export default function DashboardPage() {
    const [loading, setLoading] = useState(true)
    const [usage, setUsage] = useState(0)
    const [limit, setLimit] = useState(10000)
    const [chartData, setChartData] = useState<any[]>([])
    const supabase = createClient()

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                setLoading(false)
                return
            }

            // Fetch Subscription for limit
            const { data: subData } = await supabase
                .from('subscriptions')
                .select('plan')
                .eq('user_id', user.id)
                .single()

            if (subData) {
                const planKey = subData.plan as keyof typeof PLAN_LIMITS
                setLimit(PLAN_LIMITS[planKey] || 10000)
            }

            // Fetch Usage Logs for the current month
            const startOfMonth = new Date()
            startOfMonth.setDate(1)
            startOfMonth.setHours(0, 0, 0, 0)

            const { data: logs } = await supabase
                .from('usage_logs')
                .select('word_count, created_at')
                .eq('user_id', user.id)
                .gte('created_at', startOfMonth.toISOString())

            if (logs) {
                const total = logs.reduce((acc, log) => acc + log.word_count, 0)
                setUsage(total)

                // Prepare chart data (last 7 days)
                const last7Days = Array.from({ length: 7 }, (_, i) => {
                    const d = new Date()
                    d.setDate(d.getDate() - (6 - i))
                    return d.toISOString().split('T')[0]
                })

                const dailyUsage = last7Days.map(dateStr => {
                    const dayTotal = logs
                        .filter(log => log.created_at.startsWith(dateStr))
                        .reduce((acc, log) => acc + log.word_count, 0)

                    const date = new Date(dateStr)
                    return {
                        name: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                        usage: dayTotal
                    }
                })
                setChartData(dailyUsage)
            }

            setLoading(false)
        }

        fetchData()
    }, [supabase])

    if (loading) {
        return (
            <div className="flex h-[600px] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const remaining = Math.max(0, limit - usage)
    const usagePercent = Math.min(100, (usage / limit) * 100)

    const stats = [
        { title: "Monthly Usage", value: usage.toLocaleString(), sub: "Words generated", icon: PenTool, color: "text-primary" },
        { title: "Monthly Limit", value: limit.toLocaleString(), sub: "Current Plan words", icon: Hash, color: "text-zinc-500" },
        { title: "Remaining", value: remaining.toLocaleString(), sub: "Words left", icon: TrendingUp, color: "text-emerald-500" },
        { title: "Usage %", value: `${usagePercent.toFixed(1)}%`, sub: "Plan utilization", icon: Sparkles, color: "text-violet-500" },
    ]

    return (
        <div className="space-y-8 font-poppins">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 italic">Welcome back!</h2>
                <p className="text-zinc-500">Here's an overview of your AI content usage.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <Card key={i} className="border-none shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                            <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-zinc-500">{stat.sub}</p>
                            {stat.title === "Usage %" && (
                                <div className="mt-4 h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary transition-all duration-500" style={{ width: stat.value }} />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="border-none shadow-sm">
                <CardHeader>
                    <CardTitle>Usage Analytics</CardTitle>
                    <p className="text-sm text-zinc-500">Daily word generation history for the last 7 days.</p>
                </CardHeader>
                <CardContent className="h-[350px]">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#888' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#888' }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar
                                    dataKey="usage"
                                    fill="#2665f9"
                                    radius={[4, 4, 0, 0]}
                                    barSize={40}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-zinc-400 text-sm">
                            No usage data recorded for the last 7 days.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
