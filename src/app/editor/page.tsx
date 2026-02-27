'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Copy, Download, RefreshCw, PenTool, AlertCircle, Hash, Link as LinkIcon } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'

const PLAN_LIMITS = {
    free: 10000,
    pro: 50000,
    business: 100000,
}

const intents = [
    "Informational",
    "Commercial",
    "Navigational",
    "Transactional",
    "Creative",
]

const tones = [
    "Professional",
    "Friendly",
    "Authoritative",
    "Funny",
    "Empathetic",
    "Casual",
]

export default function EditorPage() {
    const [keywords, setKeywords] = useState('')
    const [intent, setIntent] = useState(intents[0])
    const [tone, setTone] = useState(tones[0])
    const [wordCount, setWordCount] = useState('1000')
    const [referenceLink, setReferenceLink] = useState('')
    const [loading, setLoading] = useState(false)
    const [pageLoading, setPageLoading] = useState(true)
    const [output, setOutput] = useState('')
    const [usage, setUsage] = useState(0)
    const [limit, setLimit] = useState(10000)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()

    useEffect(() => {
        const fetchUsage = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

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
                .select('word_count')
                .eq('user_id', user.id)
                .gte('created_at', startOfMonth.toISOString())

            if (logs) {
                const total = logs.reduce((acc, log) => acc + log.word_count, 0)
                setUsage(total)
            }
            setPageLoading(false)
        }

        fetchUsage()
    }, [supabase])

    const handleGenerate = async () => {
        if (usage >= limit) {
            setError("You have reached your monthly word limit. Please upgrade your plan.")
            return
        }

        setLoading(true)
        setError(null)

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    keywords,
                    intent,
                    tone,
                    wordCount,
                    referenceLink
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate content')
            }

            const generatedContent = data.content
            setOutput(generatedContent)

            // Calculate word count
            const generatedWordCount = generatedContent.split(/\s+/).length

            // Log usage to Supabase
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                await supabase.from('usage_logs').insert({
                    user_id: user.id,
                    word_count: generatedWordCount
                })

                // Update local usage state
                setUsage(prev => prev + generatedWordCount)
            }
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(output)
    }

    if (pageLoading) {
        return (
            <div className="flex h-[600px] w-full items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 font-poppins italic">AI Content Editor</h2>
                    <p className="text-zinc-500">Transform your ideas into high-quality content instantly.</p>
                </div>
                <div className="flex flex-col items-end">
                    <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Monthly Usage</div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 italic">
                        {usage.toLocaleString()} / {limit.toLocaleString()} words
                    </div>
                    <div className="w-32 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full mt-2 overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${Math.min(100, (usage / limit) * 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <div className="flex-1">
                        <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
                    </div>
                    <Link href="/billing">
                        <Button variant="outline" size="sm" className="bg-white dark:bg-zinc-900 border-red-200 text-red-600 hover:bg-red-50">
                            Upgrade Now
                        </Button>
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sidebar Settings */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg">Input Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Keywords (max 5)</label>
                                <Input
                                    placeholder="e.g. Next.js, AI, SaaS, Tailwind"
                                    value={keywords}
                                    onChange={(e) => setKeywords(e.target.value)}
                                    disabled={usage >= limit}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Content Intent</label>
                                    <select
                                        className="flex h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-950 dark:border-zinc-800"
                                        value={intent}
                                        onChange={(e) => setIntent(e.target.value)}
                                        disabled={usage >= limit}
                                    >
                                        {intents.map((i) => (
                                            <option key={i} value={i}>{i}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Content Tone</label>
                                    <select
                                        className="flex h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-950 dark:border-zinc-800"
                                        value={tone}
                                        onChange={(e) => setTone(e.target.value)}
                                        disabled={usage >= limit}
                                    >
                                        {tones.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Hash className="h-4 w-4" /> Word Count
                                </label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 1000"
                                    value={wordCount}
                                    onChange={(e) => setWordCount(e.target.value)}
                                    disabled={usage >= limit}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <LinkIcon className="h-4 w-4" /> Reference Link (Optional)
                                </label>
                                <Input
                                    placeholder="https://example.com/source"
                                    value={referenceLink}
                                    onChange={(e) => setReferenceLink(e.target.value)}
                                    disabled={usage >= limit}
                                />
                            </div>

                            <Button
                                onClick={handleGenerate}
                                disabled={loading || !keywords || usage >= limit}
                                className="w-full h-11 rounded-xl shadow-lg shadow-primary/20 group font-bold"
                            >
                                {loading ? (
                                    <>
                                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="mr-2 h-4 w-4" />
                                        Generate Content
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Editor Output */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-none shadow-sm min-h-[500px] flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-900 pb-4">
                            <CardTitle className="text-lg">Output</CardTitle>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={handleCopy} disabled={!output} className="rounded-lg h-9">
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copy
                                </Button>
                                <Button variant="outline" size="sm" disabled={!output} className="rounded-lg h-9">
                                    <Download className="h-4 w-4 mr-2" />
                                    Export
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-auto">
                            {output ? (
                                <div className="p-8 prose prose-zinc dark:prose-invert max-w-none">
                                    <ReactMarkdown>{output}</ReactMarkdown>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-400 p-8 text-center min-h-[400px]">
                                    <div className="h-16 w-16 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center mb-4">
                                        <PenTool className="h-8 w-8" />
                                    </div>
                                    <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 italic">Ready to write?</h3>
                                    <p className="max-w-xs mt-2 text-sm leading-relaxed">Fill in the details on the left and click generate to start creating magic.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
