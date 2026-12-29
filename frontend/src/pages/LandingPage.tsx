import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  ListChecks,
  MessageSquareQuote,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Users,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../components/Logo';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { LANDING_EXAMPLE_ANALYSIS, SAMPLE_CLIENT_REQUEST } from '../utils/sampleData';

export const LandingPage: React.FC = () => {
  const [activeExampleTab, setActiveExampleTab] = useState<'confirmed' | 'unclear' | 'missing' | 'questions'>('confirmed');
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo variant="light" to="/" />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#example" className="hover:text-slate-900 transition-colors">
              Example Analysis
            </a>
            <a href="#benefits" className="hover:text-slate-900 transition-colors">
              Benefits
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex items-center rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                >
                  Create Account
                </Link>
              </>
            )}
            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors shadow-xs"
            >
              Analyze Your Project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-2xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Evidence-Based Project Scoping • Powered by Gemini Flash
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
              Turn Unclear Requests Into Clear Project Briefs.
            </h1>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed">
              Paste any messy client email, chat message, or discovery note. BriefReady separates
              explicitly confirmed requirements from vague language and missing decisions—so you
              never build on unverified assumptions.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/analyze"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                Analyze Your Project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/analyze?example=1"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Try Sample Request
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How BriefReady Works
            </h2>
            <p className="mt-2 text-slate-600">
              Three focused steps from raw client message to an actionable, client-verified scope.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Paste the Client Request',
                desc: 'Drop in an email thread, Slack/WhatsApp message, or project inquiry exactly as your client wrote it.',
              },
              {
                step: '02',
                title: 'Evidence & Gap Analysis',
                desc: 'Gemini AI maps confirmed facts with verbatim quotes, flags ambiguous adjectives, and spots missing decisions.',
              },
              {
                step: '03',
                title: 'Export Brief & Clarify',
                desc: 'Edit the structured brief, export PDF, track confirmed deliverables, and copy prioritized client questions.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-20 bg-slate-50/70 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Capabilities
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for Zero-Assumption Scoping
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: SearchCheck,
                title: 'Evidence-Backed Extraction',
                desc: 'Every confirmed and unclear item links to an exact verbatim quote in the original request—verified server-side.',
              },
              {
                icon: Sparkles,
                title: 'Vague Word Detection',
                desc: 'Automatically catches subjective terms like "modern", "fast", or "ASAP" and suggests precise follow-up questions.',
              },
              {
                icon: AlertCircle,
                title: 'Relevant Missing Info',
                desc: 'Identifies critical gaps—budget, exact deadline, payment gateway, page count—tailored to the project type.',
              },
              {
                icon: FileText,
                title: 'Editable Brief & PDF Export',
                desc: 'Generates a structured brief marking unresolved items "To be confirmed" with inline editing, copy, and PDF export.',
              },
              {
                icon: ListChecks,
                title: 'Deliverables Checklist',
                desc: 'Builds an interactive checklist exclusively from confirmed deliverables so scope creep never sneaks in.',
              },
              {
                icon: MessageSquareQuote,
                title: 'Prioritized Client Questions',
                desc: 'Creates concise High, Medium, and Low priority questions ready to copy and send to your client.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Example Analysis Section */}
      <section id="example" className="py-16 sm:py-20 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Interactive Example
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                See How BriefReady Audits a Real Request
              </h2>
            </div>
            <Link
              to="/analyze?example=1"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Run this example with Gemini AI
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left: Original Client Request */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Original Client Message
                </span>
                <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                  Sample Input
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-800 whitespace-pre-wrap">
                “{SAMPLE_CLIENT_REQUEST}”
              </p>
              <div className="mt-6 grid grid-cols-3 gap-2 pt-4 border-t border-slate-200 text-center">
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2">
                  <div className="text-lg font-bold text-emerald-700">
                    {LANDING_EXAMPLE_ANALYSIS.confirmedRequirements.length}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-700">Confirmed</div>
                </div>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-2">
                  <div className="text-lg font-bold text-amber-700">
                    {LANDING_EXAMPLE_ANALYSIS.unclearRequirements.length}
                  </div>
                  <div className="text-[11px] font-medium text-amber-700">Unclear</div>
                </div>
                <div className="rounded-lg bg-red-50 border border-red-200 p-2">
                  <div className="text-lg font-bold text-red-700">
                    {LANDING_EXAMPLE_ANALYSIS.missingInformation.length}
                  </div>
                  <div className="text-[11px] font-medium text-red-700">Missing</div>
                </div>
              </div>
            </div>

            {/* Right: Tabbed Example Preview */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                {[
                  { id: 'confirmed', label: 'Confirmed', count: LANDING_EXAMPLE_ANALYSIS.confirmedRequirements.length },
                  { id: 'unclear', label: 'Unclear', count: LANDING_EXAMPLE_ANALYSIS.unclearRequirements.length },
                  { id: 'missing', label: 'Missing', count: LANDING_EXAMPLE_ANALYSIS.missingInformation.length },
                  { id: 'questions', label: 'Client Questions', count: LANDING_EXAMPLE_ANALYSIS.clientQuestions.length },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveExampleTab(tab.id as typeof activeExampleTab)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeExampleTab === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                    <span className="opacity-75">({tab.count})</span>
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                {activeExampleTab === 'confirmed' &&
                  LANDING_EXAMPLE_ANALYSIS.confirmedRequirements.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                        <StatusBadge status="confirmed" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{item.description}</p>
                      <p className="mt-2 text-xs font-mono text-emerald-800 bg-white/80 rounded px-2 py-1 border border-emerald-100">
                        Evidence: “{item.evidence}”
                      </p>
                    </div>
                  ))}

                {activeExampleTab === 'unclear' &&
                  LANDING_EXAMPLE_ANALYSIS.unclearRequirements.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                        <StatusBadge status="unclear" />
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{item.reason}</p>
                      <p className="mt-2 text-xs font-mono text-amber-800 bg-white/80 rounded px-2 py-1 border border-amber-100">
                        Phrase: “{item.evidence}”
                      </p>
                    </div>
                  ))}

                {activeExampleTab === 'missing' &&
                  LANDING_EXAMPLE_ANALYSIS.missingInformation.map((item) => (
                    <div
                      key={item.field}
                      className="rounded-lg border border-red-200/80 bg-red-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{item.field}</span>
                        <div className="flex items-center gap-1.5">
                          <PriorityBadge priority={item.priority} />
                          <StatusBadge status="missing" />
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
                    </div>
                  ))}

                {activeExampleTab === 'questions' &&
                  LANDING_EXAMPLE_ANALYSIS.clientQuestions.map((q) => (
                    <div
                      key={q.question}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <HelpCircle className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-800">{q.question}</span>
                      </div>
                      <PriorityBadge priority={q.priority} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits for Freelancers & Teams */}
      <section id="benefits" className="py-16 sm:py-20 bg-slate-50/60 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Why BriefReady
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Prevent Scope Creep Before Writing a Single Line of Code
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Most software delays happen because teams treat vague client wishes as clear specs.
                BriefReady forces clarity upfront—giving freelancers, agencies, and product teams
                an auditable contract of what is confirmed vs. what still needs answers.
              </p>
              <div className="mt-6">
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  Start Free Analysis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: CheckCircle2,
                  title: 'For Freelancers',
                  points: [
                    'Send structured follow-up questions in 30 seconds',
                    'Quote accurately based on confirmed scope',
                    'Export clean PDF briefs for client sign-off',
                  ],
                },
                {
                  icon: Users,
                  title: 'For Startups & Teams',
                  points: [
                    'Standardize intake across PMs and developers',
                    'Separate facts from assumptions automatically',
                    'Track confirmed deliverables to completion',
                  ],
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2 text-slate-900 font-semibold">
                      <Icon className="h-4 w-4 text-indigo-600" />
                      {card.title}
                    </div>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600">
                      {card.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-slate-400 py-10 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <Logo variant="dark" to="/" />
            <p className="mt-2 text-xs text-slate-400 max-w-md">
              Built with React, TypeScript, Tailwind CSS, Express, Zod, and the official Google
              Gen AI SDK (Gemini Flash). Briefs are stored locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-300">
            <Link to="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link to="/analyze" className="hover:text-white">
              New Analysis
            </Link>
            <Link to="/projects" className="hover:text-white">
              Saved Projects
            </Link>
            <Link to="/settings" className="hover:text-white">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
