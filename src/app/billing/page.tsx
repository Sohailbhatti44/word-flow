'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, CreditCard, Zap, ShieldCheck, Loader2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

const plans = [
    {
        name: "Free",
        id: "free",
        price: "0",
        words: "10,000",
        description: "Perfect for exploring our AI capabilities.",
        features: ["10k words/mo", "GPT-4o Mini", "Basic Tones", "Standard Support"],
    },
    {
        name: "Pro",
        id: "pro",
        price: "10",
        words: "50,000",
        description: "For creators who need more power and words.",
        features: ["50k words/mo", "GPT-4o, Claude 3.5", "All Tones & Intents", "Priority Support"],
        popular: true,
    },
    {
        name: "Business",
        id: "business",
        price: "20",
        words: "100,000",
        description: "Scale your content production with unlimited potential.",
        features: ["100k words/mo", "Deepseek, Grok, Gemini", "API Access", "Dedicated Success Manager"],
    },
]

export default function BillingPage() {
    const [currentPlan, setCurrentPlan] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchPlan = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data } = await supabase
                .from('subscriptions')
                .select('plan')
                .eq('user_id', user.id)
                .single()

            if (data) {
                setCurrentPlan(data.plan)
            }
            setLoading(false)
        }

        fetchPlan()
    }, [supabase])

    if (loading) {
        return (
            <div className="flex h-[600px] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto font-poppins">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 italic">Billing & Subscription</h2>
                <p className="text-zinc-500">Manage your plan, billing details, and usage limits.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map((p, i) => (
                    <Card key={i} className={`relative flex flex-col p-6 shadow-sm transition-all duration-300 ${p.popular ? 'border-primary ring-1 ring-primary' : 'border-none'}`}>
                        {p.popular && (
                            <div className="absolute top-0 right-6 -translate-y-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                                Popular
                            </div>
                        )}
                        <CardHeader className="p-0 mb-6">
                            <CardTitle className="text-xl flex items-center justify-between">
                                {p.name}
                                {currentPlan === p.id && (
                                    <span className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">Active</span>
                                )}
                            </CardTitle>
                            <CardDescription className="text-sm mt-2">{p.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 flex-1">
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">${p.price}</span>
                                <span className="text-zinc-500 text-sm">/mo</span>
                            </div>
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-4">{p.words} words included</p>
                            <div className="space-y-3">
                                {p.features.map((f, j) => (
                                    <div key={j} className="flex items-center gap-3">
                                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <Check className="h-3 w-3 text-primary font-bold" />
                                        </div>
                                        <span className="text-sm text-zinc-600 dark:text-zinc-400">{f}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                        <CardFooter className="p-0 mt-8">
                            {currentPlan === p.id ? (
                                <Button className="w-full h-11 rounded-xl" variant="outline" disabled>
                                    Current Plan
                                </Button>
                            ) : (
                                <Button className={`w-full h-11 rounded-xl shadow-lg font-bold ${p.popular ? 'shadow-primary/20 bg-primary hover:bg-primary/90' : 'shadow-zinc-200 dark:shadow-none'}`} variant={p.popular ? 'primary' : 'outline'}>
                                    {p.id === 'free' ? 'Downgrade' : 'Upgrade Plan'}
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
                <div className="h-1 bg-primary w-full opacity-50" />
                <CardHeader className="flex flex-row items-center gap-6 p-6">
                    <div className="h-12 w-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0 shadow-inner">
                        <CreditCard className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <div className="flex-1">
                        <CardTitle className="text-lg font-bold">Payment Method</CardTitle>
                        <CardDescription className="text-zinc-500">Update your payment options and billing address.</CardDescription>
                    </div>
                    <Button variant="outline" className="rounded-xl h-11 font-semibold">Manage in Stripe</Button>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8">
                <Card className="border-none shadow-sm bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center shadow-sm">
                            <ShieldCheck className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                            <CardTitle className="text-base font-bold text-emerald-900 dark:text-emerald-400">Secure Billing</CardTitle>
                            <CardDescription className="text-xs">Managed by Stripe for your security and privacy.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
                <Card className="border-none shadow-sm bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center shadow-sm">
                            <Zap className="h-5 w-5 text-violet-600" />
                        </div>
                        <div>
                            <CardTitle className="text-base font-bold text-violet-900 dark:text-violet-400">Instant Upgrades</CardTitle>
                            <CardDescription className="text-xs">Switch plans anytime. Changes apply immediately to your account.</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </div>
        </div>
    )
}
