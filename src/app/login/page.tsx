'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowRight, CheckCircle2, Sparkles, KeyRound } from 'lucide-react'

export default function LoginPage() {
    const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'success'>('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const supabase = createClient()
    const router = useRouter()

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        if (mode === 'login') {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) {
                setError(error.message)
                setLoading(false)
            } else {
                router.push('/dashboard')
                router.refresh()
            }
        } else if (mode === 'signup') {
            if (password.length < 6) {
                setError('Password must be at least 6 characters')
                setLoading(false)
                return
            }

            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            })

            if (error) {
                setError(error.message)
                setLoading(false)
            } else {
                setMode('success')
                setSuccessMessage("We've sent a confirmation link to your email.")
                setLoading(false)
            }
        } else if (mode === 'forgot') {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/reset-password`,
            })

            if (error) {
                setError(error.message)
                setLoading(false)
            } else {
                setMode('success')
                setSuccessMessage("We've sent a password reset link to your email.")
                setLoading(false)
            }
        }
    }

    if (mode === 'success') {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
                <Card className="w-full max-w-md border-none shadow-2xl bg-white dark:bg-zinc-900 overflow-hidden">
                    <div className="h-2 bg-primary w-full" />
                    <CardContent className="pt-12 pb-12 flex flex-col items-center text-center">
                        <div className="h-20 w-20 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mb-6">
                            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Check your email</h2>
                        <p className="text-zinc-500 max-w-[280px]">
                            {successMessage} <span className="font-medium text-zinc-900 dark:text-zinc-200">{email}</span>.
                        </p>
                        <Button
                            className="mt-8 w-full h-11 rounded-xl"
                            onClick={() => setMode('login')}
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
                <div className="flex justify-center mb-8 text-center flex-col items-center">
                    <Link href="/" className="flex items-center space-x-2 mb-2">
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
                        <CardTitle className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
                        </CardTitle>
                        <CardDescription className="text-zinc-500">
                            {mode === 'login'
                                ? 'Sign in to access your AI workspace'
                                : mode === 'signup'
                                    ? 'Start generating high-quality AI content'
                                    : 'Enter your email to receive a reset link'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-2">
                        <form onSubmit={handleAuth} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider ml-1" htmlFor="email">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-5 w-5 text-zinc-400" />
                                    <Input
                                        id="email"
                                        placeholder="name@example.com"
                                        type="email"
                                        className="pl-10 h-11 rounded-xl bg-zinc-50 border-zinc-200 focus:bg-white transition-all dark:bg-zinc-800/50 dark:border-zinc-800"
                                        disabled={loading}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {mode !== 'forgot' && (
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between px-1">
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider" htmlFor="password">
                                            Password
                                        </label>
                                        {mode === 'login' && (
                                            <button
                                                type="button"
                                                onClick={() => setMode('forgot')}
                                                className="text-xs font-bold text-primary hover:underline"
                                            >
                                                Forgot?
                                            </button>
                                        )}
                                    </div>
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
                            )}

                            {error && (
                                <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-3 rounded-lg space-y-2">
                                    <p className="text-xs font-medium text-red-500">{error}</p>
                                    {(error.toLowerCase().includes('confirm') || error.toLowerCase().includes('verified')) && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full text-[10px] h-8 border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 font-bold"
                                            onClick={async (e) => {
                                                e.preventDefault()
                                                setLoading(true)
                                                const { error: resendError } = await supabase.auth.resend({
                                                    type: 'signup',
                                                    email,
                                                })
                                                setLoading(false)
                                                if (resendError) {
                                                    setError(resendError.message)
                                                } else {
                                                    setMode('success')
                                                    setSuccessMessage("Confirmation link resent to")
                                                }
                                            }}
                                            disabled={loading}
                                        >
                                            Resend Confirmation Email
                                        </Button>
                                    )}
                                </div>
                            )}

                            <Button className="w-full h-11 rounded-xl shadow-lg shadow-primary/20 group font-bold" type="submit" disabled={loading}>
                                {loading ? 'Processing...' : (
                                    <>
                                        {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Sign Up Free' : 'Send Reset Link'}
                                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-zinc-100 dark:border-zinc-800" />
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                                <span className="bg-white px-3 text-zinc-400 dark:bg-zinc-900 rounded-full">
                                    Or switch to
                                </span>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            className="w-full h-11 rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                            type="button"
                            disabled={loading}
                            onClick={() => {
                                setMode(mode === 'login' ? 'signup' : 'login')
                                setError(null)
                            }}
                        >
                            {mode === 'login' ? 'Create New Account' : 'Already have an account? Sign In'}
                        </Button>
                    </CardContent>
                    <CardFooter className="flex justify-center border-t border-zinc-50 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-zinc-900/50 p-4">
                        <p className="text-xs text-zinc-500">
                            By continuing, you agree to our Terms of Service.
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
