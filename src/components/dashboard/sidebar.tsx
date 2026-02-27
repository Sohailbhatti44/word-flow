'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, PenTool, CreditCard, Settings, LogOut, Sparkles } from 'lucide-react'
import { cn } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

const routes = [
    {
        label: 'Dashboard',
        icon: LayoutDashboard,
        href: '/dashboard',
        color: 'text-primary',
    },
    {
        label: 'AI Editor',
        icon: PenTool,
        href: '/editor',
        color: 'text-violet-500',
    },
    {
        label: 'Billing',
        icon: CreditCard,
        href: '/billing',
        color: 'text-emerald-500',
    },
    {
        label: 'Settings',
        icon: Settings,
        href: '/settings',
        color: 'text-zinc-500',
    },
]

export function Sidebar() {
    const pathname = usePathname()
    const supabase = createClient()
    const router = useRouter()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
        router.refresh()
    }

    return (
        <div className="flex h-full flex-col bg-white border-r border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800">
            <div className="px-6 py-8">
                <Link href="/dashboard" className="flex items-center space-x-2">
                    <Image src="/icons/logo.svg" alt="WordFlow Logo" width={32} height={32} />
                    <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                        WordFlow
                    </span>
                </Link>
            </div>
            <div className="flex-1 px-4 space-y-1">
                {routes.map((route) => (
                    <Link
                        key={route.href}
                        href={route.href}
                        className={cn(
                            "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition",
                            pathname === route.href ? "text-primary bg-primary/5" : "text-zinc-500 hover:text-primary"
                        )}
                    >
                        <div className="flex items-center flex-1">
                            <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                            {route.label}
                        </div>
                    </Link>
                ))}
            </div>
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
                <button
                    onClick={handleLogout}
                    className="text-sm group flex p-3 w-full justify-start font-medium cursor-pointer text-zinc-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                >
                    <div className="flex items-center flex-1">
                        <LogOut className="h-5 w-5 mr-3" />
                        Sign Out
                    </div>
                </button>
            </div>
        </div>
    )
}
