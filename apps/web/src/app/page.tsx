'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

const services = [
  { title: 'Project Management', description: 'Plan, track, and deliver construction projects on time and within budget with real-time dashboards and Gantt charts.' },
  { title: 'Task & Workflow Automation', description: 'Assign tasks, set priorities, track progress, and automate approvals to keep your team aligned.' },
  { title: 'Team Collaboration', description: 'Centralize communication with comments, file sharing, and real-time notifications across projects.' },
  { title: 'Daily Reports', description: 'Generate and manage daily site reports with weather data, worker counts, and progress logs.' },
  { title: 'Site Management', description: 'Manage multiple construction sites, track locations, and monitor site-specific activities.' },
  { title: 'Meetings & Calendar', description: 'Schedule meetings, manage attendees, and keep everyone in sync with an integrated calendar.' },
];

const plans = [
  { name: 'Free', price: '0', description: 'For small teams just getting started', features: ['Up to 3 projects', '5 team members', 'Basic task management', 'Email support'] },
  { name: 'Starter', price: '29', description: 'For growing construction companies', features: ['Up to 15 projects', '25 team members', 'Advanced reporting', 'Priority email support', 'File attachments', 'Meeting scheduling'] },
  { name: 'Professional', price: '79', description: 'For established construction firms', features: ['Unlimited projects', 'Unlimited team members', 'Custom workflows & approvals', 'Daily report templates', 'Calendar integration', 'API access', 'Dedicated support'] },
  { name: 'Enterprise', price: 'Custom', description: 'For large organizations with custom needs', features: ['Everything in Professional', 'On-premise deployment', 'Custom integrations', 'SLA guarantee', '24/7 phone support', 'Dedicated account manager', 'Team training'] },
];

const stats = [
  { value: '500+', label: 'Projects Completed' },
  { value: '120+', label: 'Active Companies' },
  { value: '2,500+', label: 'Team Members Onboarded' },
  { value: '99.9%', label: 'Uptime Guarantee' },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="text-xl font-bold">ConstructPro</Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="#services" className="text-muted-foreground hover:text-foreground transition-colors">Services</Link>
            <Link href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            <Link href="#clients" className="text-muted-foreground hover:text-foreground transition-colors">Clients</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
            <Link href="/register"><Button size="sm">Get Started</Button></Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b">
          <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                Construction Operations{' '}
                <span className="text-primary">Simplified</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-muted-foreground">
                ConstructPro is the all-in-one platform for construction companies to manage projects, 
                tasks, teams, and field operations — from planning to completion. Built for the way 
                construction teams actually work.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link href="/register"><Button size="lg">Start Free Trial</Button></Link>
                <Link href="#services"><Button variant="outline" size="lg">Learn More</Button></Link>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary to-blue-500 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
          </div>
        </section>

        {/* Stats */}
        <section className="border-b py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-3xl font-bold text-primary">{s.value}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="border-b py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">About ConstructPro</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Founded in 2024, ConstructPro was built by construction professionals and software 
                engineers who saw firsthand how fragmented the industry&apos;s tooling was. Spreadsheets, 
                whiteboards, and disconnected apps were slowing teams down.
              </p>
              <p className="mt-4 text-lg text-muted-foreground">
                Our mission is to give every construction team — from small contractors to large 
                enterprises — a single, unified platform to run their operations. We combine project 
                management, field reporting, team collaboration, and approval workflows into one 
                seamless experience that works in English, French, and Arabic.
              </p>
              <p className="mt-4 text-lg text-muted-foreground">
                Today, over 120 companies across North Africa and Europe trust ConstructPro to 
                manage thousands of projects and keep their teams aligned.
              </p>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="border-b py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">Everything You Need</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                A complete construction operations platform designed for the way your team works.
              </p>
            </div>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <div key={s.title} className="group rounded-xl border p-6 transition-colors hover:bg-accent">
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-b py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">Simple, Transparent Pricing</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Start free, upgrade as you grow. No hidden fees or surprise charges.
              </p>
            </div>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((plan) => (
                <div key={plan.name} className={`rounded-xl border p-6 ${plan.name === 'Professional' ? 'border-primary ring-1 ring-primary' : ''}`}>
                  {plan.name === 'Professional' && (
                    <p className="text-xs font-medium text-primary mb-2">Most Popular</p>
                  )}
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-3xl font-bold">
                    {plan.price === 'Custom' ? plan.price : `$${plan.price}`}
                    {plan.price !== 'Custom' && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <span className="text-primary">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className="mt-8 block">
                    <Button className="w-full" variant={plan.name === 'Professional' ? 'default' : 'outline'}>
                      {plan.price === '0' ? 'Get Started Free' : 'Start Free Trial'}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clients */}
        <section id="clients" className="border-b py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">Trusted by Construction Teams</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Companies of all sizes rely on ConstructPro to keep their projects on track.
              </p>
            </div>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: 'BATIMAT Construction', region: 'Casablanca, Morocco', quote: 'ConstructPro reduced our project reporting time by 60%. The multilingual support is a game-changer for our teams.' },
                { name: 'SOTHERMA Engineering', region: 'Algiers, Algeria', quote: 'We manage over 20 ongoing projects simultaneously. ConstructPro gives us the visibility we need to stay on top of everything.' },
                { name: 'MEDITERRANÉE Bâtiment', region: 'Tunis, Tunisia', quote: 'The daily report feature alone has saved us hours every week. Our site supervisors love how simple it is to use.' },
                { name: 'EUROCONSTRUCT', region: 'Paris, France', quote: 'The approval workflows and task management have streamlined our operations across multiple European sites.' },
                { name: 'ATLAS Development', region: 'Marrakech, Morocco', quote: 'Having project management, reports, and team collaboration in one platform eliminated our need for three separate tools.' },
                { name: 'SAHEL Construction', region: 'Dakar, Senegal', quote: 'ConstructPro&apos;s Arabic and French support made onboarding our local teams incredibly smooth.' },
              ].map((c) => (
                <div key={c.name} className="rounded-xl border p-6">
                  <p className="text-sm text-muted-foreground italic leading-relaxed">&ldquo;{c.quote}&rdquo;</p>
                  <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-semibold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.region}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">Ready to Simplify Your Operations?</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Join hundreds of construction teams already using ConstructPro. Start your free trial today — no credit card required.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link href="/register"><Button size="lg">Start Free Trial</Button></Link>
                <Link href="/login"><Button variant="outline" size="lg">Sign In</Button></Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-bold">ConstructPro</p>
              <p className="mt-2 text-sm text-muted-foreground">Construction operations management platform built for modern teams.</p>
            </div>
            <div>
              <p className="text-sm font-semibold">Product</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li><Link href="#services" className="hover:text-foreground transition-colors">Services</Link></li>
                <li><Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link href="#clients" className="hover:text-foreground transition-colors">Clients</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold">Company</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li><Link href="#about" className="hover:text-foreground transition-colors">About</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold">Support</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li><a href="mailto:support@constructpro.app" className="hover:text-foreground transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} ConstructPro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
