import { GraduationCap } from 'lucide-react';
import { cn } from '../utils/cn';

export function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="w-full border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-700 text-white"
              aria-hidden="true"
            >
              <GraduationCap className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              EduPredict AI
            </span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-20 sm:px-8">
        <section
          aria-labelledby="app-heading"
          className={cn(
            'w-full max-w-3xl rounded-xl border border-slate-200 bg-white px-8 py-14 sm:px-14 sm:py-20'
          )}
        >
          <p className="text-sm font-medium text-sky-700">
            Academic Analytics Foundation
          </p>

          <h1
            id="app-heading"
            className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl text-balance"
          >
            EduPredict AI
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
            AI-Powered Student Performance Prediction &amp; Early Warning System
          </p>

          <hr className="my-8 border-slate-200/80" />

          <p className="max-w-xl text-sm leading-6 text-slate-500">
            Project workspace initialized with React, TypeScript, Tailwind CSS, Node.js,
            SQLite, Recharts, and Lucide icons.
          </p>
        </section>
      </main>
    </div>
  );
}
