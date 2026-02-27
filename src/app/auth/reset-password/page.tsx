'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Lock, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function ResetPasswordPage() {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        if (password !== confirmPassword) {
            setError('Passwords do not match')
            setLoading(false)
            return
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            setLoading(false)
            return
        }

        const { error } = await supabase.auth.updateUser({
            password: password,
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            setSuccess(true)
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950 font-poppins">
                <Card className="w-full max-w-md border-none shadow-2xl bg-white dark:bg-zinc-900 overflow-hidden text-center">
                    <div className="h-2 bg-primary w-full" />
                    <CardContent className="pt-12 pb-12">
                        <div className="h-20 w-20 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Password Updated</h2>
                        <p className="text-zinc-500">Your password has been reset successfully. You can now sign in with your new password.</p>
                        <Button
                            className="mt-8 w-full h-11 rounded-xl"
                            onClick={() => router.push('/login')}
                        >
                            Back to Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950 font-poppins relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-md">
                <div className="flex justify-center mb-8">
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 italic">
                            WordFlow
                        </span>
                    </Link>
                </div>

                <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl dark:bg-zinc-900/80 ring-1 ring-zinc-200 dark:ring-zinc-800">
                    <CardHeader className="space-y-1 text-center">
                        <CardTitle className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Set New Password</CardTitle>
                        <CardDescription className="text-zinc-500">
                            Please enter your new password below.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-2">
                        <form onSubmit={handleReset} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider ml-1" htmlFor="password">
                                    New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-5 w-5 text-zinc-400" />
                                    <Input
                                        id="password"
                                        placeholder="••••••••"
                                        type="password"
                                        className="pl-10 h-11 rounded-xl bg-zinc-50 border-zinc-200 focus:bg-white transition-all dark:bg-zinc-800/50 dark:border-zinc-800"
                                        disabled={loading}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider ml-1" htmlFor="confirm">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-5 w-5 text-zinc-400" />
                                    <Input
                                        id="confirm"
                                        placeholder="••••••••"
                                        type="password"
                                        className="pl-10 h-11 rounded-xl bg-zinc-50 border-zinc-200 focus:bg-white transition-all dark:bg-zinc-800/50 dark:border-zinc-800"
                                        disabled={loading}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-3 rounded-lg">
                                    <p className="text-xs font-medium text-red-500">{error}</p>
                                </div>
                            )}

                            <Button className="w-full h-11 rounded-xl shadow-lg shadow-primary/20 group font-bold" type="submit" disabled={loading}>
                                {loading ? 'Updating...' : (
                                    <>
                                        Update Password
                                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
