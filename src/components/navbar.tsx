'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Button } from './ui/button'

export function Navbar() {
    return (
        <nav className="fixed top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center space-x-2">
                    <Image src="/icons/logo.svg" alt="WordFlow Logo" width={32} height={32} />
                    <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                        WordFlow
                    </span>
                </Link>

                <div className="hidden md:flex items-center space-x-8">
                    <Link href="#features" className="text-sm font-medium text-zinc-600 hover:text-primary dark:text-zinc-400 dark:hover:text-primary">
                        Features
                    </Link>
                    <Link href="#pricing" className="text-sm font-medium text-zinc-600 hover:text-primary dark:text-zinc-400 dark:hover:text-primary">
                        Pricing
                    </Link>
                    <Link href="/about" className="text-sm font-medium text-zinc-600 hover:text-primary dark:text-zinc-400 dark:hover:text-primary">
                        About
                    </Link>
                </div>

                <div className="flex items-center space-x-4">
                    <Link href="/login">
                        <Button variant="ghost" size="sm">
                            Sign In
                        </Button>
                    </Link>
                    <Link href="/login">
                        <Button size="sm">
                            Get Started
                        </Button>
                    </Link>
                </div>
            </div>
        </nav>
    )
}
