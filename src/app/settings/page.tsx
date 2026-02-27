'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { User, Lock, Save, Loader2, Sparkles, ShieldCheck } from 'lucide-react'

export default function SettingsPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }

            setUser(user)
            setEmail(user.email || '')

            const { data: profile } = await supabase
                .from('user_profiles')
                .select('full_name')
                .eq('id', user.id)
                .single()

            if (profile) {
                setFullName(profile.full_name || '')
            }
            setLoading(false)
        }
        fetchUser()
    }, [supabase, router])

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage(null)

        const { error } = await supabase
            .from('user_profiles')
            .update({ full_name: fullName, updated_at: new Date().toISOString() })
            .eq('id', user.id)

        if (error) {
            setMessage({ type: 'error', text: error.message })
        } else {
            setMessage({ type: 'success', text: 'Profile updated successfully!' })
        }
        setSaving(false)
    }

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage(null)

        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' })
            setSaving(false)
            return
        }

        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' })
            setSaving(false)
            return
        }

        const { error } = await supabase.auth.updateUser({ password: newPassword })

        if (error) {
            setMessage({ type: 'error', text: error.message })
        } else {
            setMessage({ type: 'success', text: 'Password updated successfully!' })
            setNewPassword('')
            setConfirmPassword('')
        }
        setSaving(false)
    }

    if (loading) {
        return (
            <div className="flex h-[600px] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-poppins pb-12">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 italic">Settings</h2>
                <p className="text-zinc-500">Manage your account settings and security preferences.</p>
            </div>

            {message && (
                <div className={`p-4 rounded-xl border ${message.type === 'success'
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                        : 'bg-red-50 border-red-100 text-red-700 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400'
                    } flex items-center space-x-2 animate-in fade-in slide-in-from-top-4 duration-300`}>
                    <ShieldCheck className="h-5 w-5" />
                    <p className="text-sm font-medium">{message.text}</p>
                </div>
            )}

            <div className="grid gap-8">
                {/* Profile Settings */}
                <Card className="border-none shadow-sm overflow-hidden">
                    <div className="h-1 bg-primary w-full" />
                    <CardHeader>
                        <div className="flex items-center space-x-2 mb-1">
                            <User className="h-5 w-5 text-primary" />
                            <CardTitle>Profile Information</CardTitle>
                        </div>
                        <CardDescription>Update your personal details.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-500 uppercase tracking-wider ml-1">Email Address</label>
                                    <Input value={email} disabled className="bg-zinc-50 dark:bg-zinc-900/50" />
                                    <p className="text-[10px] text-zinc-400 ml-1">Email cannot be changed.</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-500 uppercase tracking-wider ml-1">Full Name</label>
                                    <Input
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Enter your name"
                                        className="rounded-xl border-zinc-200 focus:ring-primary dark:border-zinc-800"
                                    />
                                </div>
                            </div>
                            <Button disabled={saving} type="submit" className="rounded-xl h-11 px-8 shadow-lg shadow-primary/20 font-bold">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                Save Changes
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Security Settings */}
                <Card className="border-none shadow-sm overflow-hidden">
                    <div className="h-1 bg-violet-500 w-full" />
                    <CardHeader>
                        <div className="flex items-center space-x-2 mb-1">
                            <Lock className="h-5 w-5 text-violet-500" />
                            <CardTitle>Security</CardTitle>
                        </div>
                        <CardDescription>Change your password to keep your account secure.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleUpdatePassword} className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-500 uppercase tracking-wider ml-1">New Password</label>
                                    <Input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="rounded-xl border-zinc-200 focus:ring-primary dark:border-zinc-800"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-500 uppercase tracking-wider ml-1">Confirm New Password</label>
                                    <Input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="rounded-xl border-zinc-200 focus:ring-primary dark:border-zinc-800"
                                    />
                                </div>
                            </div>
                            <Button disabled={saving} variant="outline" type="submit" className="rounded-xl h-11 px-8 border-violet-500 text-violet-600 hover:bg-violet-50 dark:border-violet-400 dark:text-violet-400 font-bold transition-all">
                                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
                                Update Password
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Account Actions */}
                <div className="pt-4 px-1 flex items-center space-x-2 text-zinc-400">
                    <Sparkles className="h-4 w-4" />
                    <p className="text-xs italic">WordFlow v1.0 - Your Premium AI Workspace</p>
                </div>
            </div>
        </div>
    )
}
