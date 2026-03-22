import { useNavigate } from 'react-router-dom';
import { polyfills } from '../data/polyfills';

const featuredPolyfills = polyfills.slice(0, 4);
const codeOfTheDay = polyfills.find(p => p.id === 'array-reduce')!;

const colorMap: Record<string, { border: string; bg: string; text: string }> = {
  array: { border: 'border-primary/20', bg: 'bg-primary/10', text: 'text-primary' },
  promise: { border: 'border-secondary/20', bg: 'bg-secondary/10', text: 'text-secondary' },
  object: { border: 'border-tertiary/20', bg: 'bg-tertiary/10', text: 'text-tertiary' },
  function: { border: 'border-error/20', bg: 'bg-error/10', text: 'text-error' },
  string: { border: 'border-primary-container/20', bg: 'bg-primary-container/10', text: 'text-primary-container' },
  misc: { border: 'border-secondary-dim/20', bg: 'bg-secondary-dim/10', text: 'text-secondary-dim' },
};

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto p-8 lg:p-12">
      {/* Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        {/* Line-Wise Visualizer Card */}
        <div className="lg:col-span-8 group relative overflow-hidden bg-surface-container rounded-sm border-l-2 border-primary">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
          <div className="relative p-10 flex flex-col h-full justify-between z-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-primary/20 text-primary px-2 py-1 text-[10px] font-bold tracking-widest uppercase rounded-sm border border-primary/30">
                  Module v4.2.0
                </span>
                <span className="text-on-surface-variant text-[10px] font-mono tracking-tighter">
                  EXECUTION_READY
                </span>
              </div>
              <h1 className="text-5xl font-black text-on-surface font-headline mb-4 tracking-tighter leading-none">
                LINE-WISE<br />
                <span className="text-primary">VISUALIZER</span>
              </h1>
              <p className="text-on-surface-variant max-w-md text-sm leading-relaxed mb-8">
                Trace every step of your polyfill execution. Watch the call stack evolve and inspect
                lexical environments in real-time with millisecond precision.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/visualizer')}
                className="bg-gradient-to-br from-primary to-primary-dim text-on-primary px-8 py-3 font-bold text-sm uppercase tracking-widest rounded-sm hover:scale-[1.02] transition-transform active:scale-95 shadow-[0_0_15px_rgba(94,180,255,0.3)]"
              >
                Launch Engine
              </button>
              <button className="bg-surface-bright text-primary px-6 py-3 font-bold text-sm uppercase tracking-widest rounded-sm border border-outline-variant/20 hover:bg-surface-container-highest transition-colors">
                Documentation
              </button>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 top-0 w-1/3 overflow-hidden opacity-30 group-hover:opacity-60 transition-opacity">
            <div className="font-mono text-[8px] leading-none whitespace-pre text-primary pointer-events-none p-4">
              {`function ArrayMap(callback) {
  const result = [];
  for (let i = 0; i < this.length; i++) {
    result.push(callback(this[i], i, this));
  }
  return result;
}
// Call stack trace incoming...
// Microtask queue: [Empty]
// GC Status: Active`}
            </div>
          </div>
        </div>

        {/* Event Loop Card */}
        <div className="lg:col-span-4 bg-surface-container rounded-sm border-l-2 border-secondary relative overflow-hidden flex flex-col">
          <div className="p-8 relative z-10 flex-1">
            <span className="bg-secondary/20 text-secondary px-2 py-1 text-[10px] font-bold tracking-widest uppercase rounded-sm border border-secondary/30 mb-6 inline-block">
              Advanced Logic
            </span>
            <h2 className="text-3xl font-black text-on-surface font-headline mb-4 tracking-tighter leading-tight">
              DEEP EVENT<br />LOOP EXPLORER
            </h2>
            <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">
              Master the Macrotask and Microtask relationship. Visualize the Browser's internal
              tick-rate and rendering pipeline.
            </p>
            <button
              onClick={() => navigate('/event-loop')}
              className="text-secondary font-bold text-sm uppercase tracking-[0.2em] flex items-center gap-2 hover:gap-4 transition-all group/btn"
            >
              Explore Queue{' '}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
          <div className="h-32 bg-surface-container-highest/50 mt-auto flex items-end p-4 gap-2">
            <div className="flex-1 h-12 bg-secondary/10 rounded-sm border-t border-secondary/30 relative">
              <div className="absolute top-0 left-1/4 w-1 h-full bg-secondary" />
            </div>
            <div className="flex-1 h-20 bg-secondary/20 rounded-sm border-t border-secondary/50 relative">
              <div className="absolute top-0 left-1/2 w-1 h-full bg-secondary" />
            </div>
            <div className="flex-1 h-8 bg-secondary/5 rounded-sm border-t border-secondary/20 relative">
              <div className="absolute top-0 left-3/4 w-1 h-full bg-secondary/50" />
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Recommended Polyfills */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-lg font-black text-on-surface font-headline uppercase tracking-widest">
                Recommended Polyfills
              </h3>
              <button
                onClick={() => navigate('/visualizer')}
                className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline"
              >
                View Full Library
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredPolyfills.map(p => {
                const colors = colorMap[p.category] || colorMap.array;
                return (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/visualizer?polyfill=${p.id}`)}
                    className="bg-surface-container-low p-5 rounded-sm border border-outline-variant/10 hover:bg-surface-bright transition-colors group cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`w-8 h-8 flex items-center justify-center ${colors.bg} rounded-sm border ${colors.border}`}>
                        <span className={`material-symbols-outlined ${colors.text} text-lg`}>{p.icon}</span>
                      </div>
                      <span className="text-[9px] font-mono text-outline-variant uppercase">
                        Standard: {p.standard}
                      </span>
                    </div>
                    <h4 className="font-bold text-on-surface mb-1 font-headline">{p.name}</h4>
                    <p className="text-on-surface-variant text-xs mb-4 line-clamp-2">{p.description}</p>
                    <div className="flex gap-2">
                      {p.tags.map(tag => (
                        <span key={tag} className="bg-surface-container text-[9px] px-2 py-0.5 rounded-sm border border-outline-variant/20 uppercase text-on-surface-variant">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pro Tip */}
          <div className="glass-panel p-6 rounded-sm border-l border-primary/40 relative overflow-hidden">
            <div className="flex gap-6 items-start">
              <div className="bg-primary/20 p-3 rounded-full border border-primary/40">
                <span className="material-symbols-outlined text-primary">lightbulb</span>
              </div>
              <div>
                <h3 className="font-black text-on-surface font-headline uppercase tracking-widest text-sm mb-2">
                  Pro Tip: Temporal Dead Zone
                </h3>
                <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
                  When visualizing <code className="bg-surface-container px-1 text-primary">let</code> and{' '}
                  <code className="bg-surface-container px-1 text-primary">const</code> polyfills, pay close
                  attention to the <span className="text-on-surface font-semibold italic">TDZ phase</span>.
                  The visualizer highlights the variable in <span className="text-error">red</span> when it
                  exists in memory but cannot be accessed yet.
                </p>
                <button className="text-[10px] font-bold text-primary uppercase tracking-widest border-b border-primary/40 pb-0.5 hover:text-primary-fixed transition-colors">
                  Learn more about Lexical Scoping
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Code of the Day & Stats */}
        <div className="lg:col-span-5 space-y-8">
          {/* Code of the Day */}
          <div className="bg-surface-container-highest rounded-sm flex flex-col shadow-2xl">
            <div className="p-4 flex items-center justify-between border-b border-outline-variant/10">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-error-dim" />
                <div className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                <div className="w-2.5 h-2.5 rounded-full bg-primary-container" />
              </div>
              <span className="text-[10px] font-mono text-outline-variant tracking-widest uppercase font-bold">
                Code_of_the_day.js
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(codeOfTheDay.code)}
                className="hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-sm text-outline-variant">content_copy</span>
              </button>
            </div>
            <div className="p-6 font-mono text-sm overflow-x-auto hide-scrollbar bg-[#08090a]">
              <pre className="leading-relaxed text-on-surface-variant whitespace-pre-wrap">{codeOfTheDay.code}</pre>
            </div>
            <div className="p-4 bg-surface-container flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-bold text-on-secondary-container bg-secondary-container/50 px-2 py-1 rounded-sm">
                  REDUCE_LOGIC
                </span>
                <span className="text-[10px] font-mono text-outline-variant italic">#ES5_COMPLIANT</span>
              </div>
              <button
                onClick={() => navigate(`/visualizer?polyfill=${codeOfTheDay.id}`)}
                className="bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-sm border border-primary/20 transition-all"
              >
                Visualize Snip
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container p-6 rounded-sm border-l-2 border-primary-container">
              <p className="text-[10px] font-bold text-outline-variant uppercase tracking-widest mb-2">
                Total Polyfills
              </p>
              <h4 className="text-3xl font-black text-on-surface font-headline leading-none">
                {polyfills.length}
              </h4>
              <div className="mt-4 flex items-center gap-1 text-[10px] text-primary-container font-bold">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                GROWING LIBRARY
              </div>
            </div>
            <div className="bg-surface-container p-6 rounded-sm border-l-2 border-tertiary-container">
              <p className="text-[10px] font-bold text-outline-variant uppercase tracking-widest mb-2">
                Categories
              </p>
              <h4 className="text-3xl font-black text-on-surface font-headline leading-none">6</h4>
              <div className="mt-4 flex items-center gap-1 text-[10px] text-tertiary-container font-bold">
                <span className="material-symbols-outlined text-sm">bolt</span>
                ALL COVERED
              </div>
            </div>
          </div>

          {/* Pipeline Guide */}
          <div className="bg-surface-container-high rounded-sm p-8">
            <h3 className="text-sm font-black text-on-surface font-headline uppercase tracking-widest mb-6">
              Pipeline Guide
            </h3>
            <div className="space-y-6">
              {[
                { num: '01', title: 'Select Target Proto', desc: 'Choose from our vast library of ECMAScript specifications or paste your own source.' },
                { num: '02', title: 'Step Through Code', desc: 'Watch line-by-line execution with call stack and variable inspection at each step.' },
                { num: '03', title: 'Visualize Event Loop', desc: 'See how async code flows through the call stack, microtask queue, and macrotask queue.' },
              ].map(step => (
                <div key={step.num} className="flex gap-4 group">
                  <span className="text-2xl font-black text-outline-variant/20 group-hover:text-primary transition-colors">
                    {step.num}
                  </span>
                  <div>
                    <h5 className="font-bold text-on-surface text-sm uppercase mb-1">{step.title}</h5>
                    <p className="text-on-surface-variant text-xs">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
