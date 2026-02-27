import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Zap, Sparkles, Layout, Globe, Shield } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
        <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-[1200px] -translate-x-1/2 bg-[radial-gradient(circle_at_center,var(--color-primary)_0%,transparent_70%)] opacity-[0.05]" />

        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-6">
            <Sparkles className="mr-2 h-4 w-4" />
            Empowering content creators with AI
          </div>
          <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-zinc-900 md:text-7xl dark:text-zinc-100">
            Write content that <span className="text-primary italic">flows</span> with AI precision.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600 md:text-xl dark:text-zinc-400">
            WordFlow helps you generate high-quality content in seconds. From blog posts to marketing copy, our AI understands your intent.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="px-10">Start Writing Free</Button>
            </Link>
            <Button variant="outline" size="lg" className="px-10">View Demo</Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-100">Powerful Features</h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">Everything you need to scale your content production.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "AI Generation", description: "Powered by GPT-4, Gemini, and Claude for industry-leading content.", icon: Sparkles },
              { title: "Intent Selection", description: "Choose clinical, marketing, or creative intent for tailored results.", icon: Zap },
              { title: "Tone Control", description: "Adjust the voice to match your brand's personality perfectly.", icon: Layout },
              { title: "Multi-Language", description: "Generate content in over 50 languages with native fluency.", icon: Globe },
              { title: "Safe & Secure", description: "Your data and generated content are always private and protected.", icon: Shield },
              { title: "Fast Export", description: "Export to Markdown, HTML, or directly to your CMS with one click.", icon: Check },
            ].map((f, i) => (
              <Card key={i} className="border-none bg-white dark:bg-zinc-950 p-6">
                <CardContent className="p-0">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                  <p className="text-zinc-600 dark:text-zinc-400">{f.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-100">Transparent Pricing</h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">Choose the plan that fits your growth.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { name: "Free", price: "0", words: "10,000", features: ["10k words/mo", "GPT-4o Mini", "Basic Tones", "Standard Support"] },
              { name: "Pro", price: "10", words: "50,000", features: ["50k words/mo", "GPT-4o, Claude 3.5", "All Tones & Intents", "Priority Support"], popular: true },
              { name: "Business", price: "20", words: "100,000", features: ["100k words/mo", "Deepseek, Grok, Gemini", "API Access", "Dedicated Success Manager"] },
            ].map((p, i) => (
              <Card key={i} className={`relative flex flex-col p-8 ${p.popular ? 'border-primary ring-1 ring-primary shadow-xl shadow-primary/10' : 'border-zinc-200 dark:border-zinc-800'}`}>
                {p.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold">{p.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">${p.price}</span>
                  <span className="text-zinc-500">/mo</span>
                </div>
                <p className="mt-2 text-sm text-zinc-500">{p.words} words included</p>
                <div className="mt-8 space-y-4 flex-1">
                  {p.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-primary" />
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">{f}</span>
                    </div>
                  ))}
                </div>
                <Button className="mt-8 w-full" variant={p.popular ? 'primary' : 'outline'}>
                  {p.name === 'Free' ? 'Get Started' : 'Subscribe Now'}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8 text-zinc-500 text-sm">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">W</span>
            </div>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">WordFlow</span>
          </div>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary">Terms of Service</Link>
            <Link href="#" className="hover:text-primary">Contact</Link>
          </div>
          <div>© {new Date().getFullYear()} WordFlow. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
