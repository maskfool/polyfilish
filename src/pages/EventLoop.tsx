import { useState, useRef, useEffect } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useEventLoop, type EventLoopItem } from '../hooks/useEventLoop';
import type { editor as monacoEditor } from 'monaco-editor';

const presets = [
  {
    name: 'Classic Event Loop',
    code: `console.log("Start")
setTimeout(() => { console.log("Timeout") }, 0)
Promise.resolve().then(() => { console.log("Promise") })
console.log("End")`,
  },
  {
    name: 'Nested Promises',
    code: `console.log("Script start")
setTimeout(() => { console.log("setTimeout 1") }, 0)
Promise.resolve().then(() => { console.log("Promise 1") })
Promise.resolve().then(() => { console.log("Promise 2") })
setTimeout(() => { console.log("setTimeout 2") }, 0)
console.log("Script end")`,
  },
  {
    name: 'Mixed Async',
    code: `console.log("First")
setTimeout(() => { console.log("Timeout 1") }, 0)
queueMicrotask(() => { console.log("Microtask 1") })
Promise.resolve().then(() => { console.log("Promise 1") })
setTimeout(() => { console.log("Timeout 2") }, 0)
console.log("Last")`,
  },
  {
    name: 'Fetch + Await',
    code: `console.log("Start")
fetch("https://api.example.com/data")
  .then(() => { console.log("Fetch resolved") })
setTimeout(() => { console.log("Timeout") }, 0)
console.log("End")`,
  },
];

const cyclePhases = [
  { icon: 'layers', label: 'Stack Empty', color: 'primary', phase: 'idle' as const },
  { icon: 'bolt', label: 'Process Micro', color: 'secondary', phase: 'checking-microtasks' as const },
  { icon: 'brush', label: 'Render', color: 'on-surface-variant', phase: null },
  { icon: 'schedule', label: 'Task Check', color: 'tertiary', phase: 'checking-macrotasks' as const },
];

export default function EventLoop() {
  const [code, setCode] = useState(presets[0].code);
  const editorRef = useRef<monacoEditor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<monacoEditor.IEditorDecorationsCollection | null>(null);

  const {
    currentState,
    currentStep,
    totalSteps,
    isPlaying,
    simulate,
    stepForward,
    stepBackward,
    reset,
    togglePlay,
  } = useEventLoop();

  const activePhase = currentState?.currentPhase;

  // Highlight current line in editor
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const line = currentState?.currentLine;
    if (!line) {
      decorationsRef.current?.clear();
      return;
    }

    const phaseClass =
      activePhase === 'checking-microtasks' ? 'line-highlight-micro' :
      activePhase === 'checking-macrotasks' ? 'line-highlight-macro' :
      'line-highlight-sync';

    const newDecorations = [
      {
        range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
        options: {
          isWholeLine: true,
          className: phaseClass,
          glyphMarginClassName: 'line-glyph-active',
        },
      },
    ];

    if (decorationsRef.current) {
      decorationsRef.current.set(newDecorations);
    } else {
      decorationsRef.current = editor.createDecorationsCollection(newDecorations);
    }

    // Scroll to the line
    editor.revealLineInCenterIfOutsideViewport(line);
  }, [currentState?.currentLine, activePhase]);

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  const handleSimulate = () => {
    simulate(code);
  };

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-end px-8 pt-6 pb-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface tracking-tight">Event Loop Explorer</h1>
          <p className="text-on-surface-variant font-body mt-1">Paste any JavaScript — see exactly which line runs when, and why.</p>
        </div>
        <div className="flex gap-3 items-center">
          {currentState && (
            <div className="bg-surface-container p-1 px-3 rounded-lg border border-outline-variant/15 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary" />
                <span className="text-xs font-mono text-on-surface-variant">Micro: {currentState.microtaskQueue.length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-tertiary" />
                <span className="text-xs font-mono text-on-surface-variant">Macro: {currentState.macrotaskQueue.length}</span>
              </div>
            </div>
          )}
          <button
            onClick={handleSimulate}
            className="bg-gradient-to-br from-primary to-primary-dim text-on-primary px-6 py-2 rounded-sm font-bold text-sm hover:brightness-110 transition-all active:scale-95 shadow-lg shadow-primary/10"
          >
            VISUALIZE
          </button>
        </div>
      </div>

      {/* Main content: Editor + Visualization */}
      <div className="flex-1 grid grid-cols-12 gap-4 px-8 min-h-0">
        {/* Left: Code Editor */}
        <section className="col-span-4 flex flex-col bg-surface-container-low rounded-xl border border-outline-variant/15 overflow-hidden">
          <div className="p-3 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/10">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm">code</span>
              <h2 className="font-headline font-bold text-xs tracking-widest text-on-surface uppercase">Your Code</h2>
            </div>
            <div className="flex gap-1.5">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => { setCode(p.code); reset(); }}
                  className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider bg-surface-container px-2 py-1 rounded-sm hover:bg-surface-bright hover:text-on-surface transition-colors border border-outline-variant/15"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <Editor
              defaultLanguage="javascript"
              value={code}
              onChange={(v) => setCode(v ?? '')}
              onMount={handleEditorMount}
              theme="vs-dark"
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                minimap: { enabled: false },
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                padding: { top: 12, bottom: 12 },
                glyphMargin: true,
                renderLineHighlight: 'none',
                overviewRulerLanes: 0,
                hideCursorInOverviewRuler: true,
                folding: false,
                wordWrap: 'on',
                tabSize: 2,
              }}
            />
          </div>
          {/* Console output */}
          {currentState && currentState.log.length > 0 && (
            <div className="p-3 bg-surface-container-highest border-t border-outline-variant/10 max-h-28 overflow-y-auto custom-scrollbar">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-xs text-on-surface-variant">terminal</span>
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Console Output</span>
              </div>
              <div className="font-mono text-xs space-y-0.5">
                {currentState.log.map((entry, i) => (
                  <div key={i} className="text-tertiary flex items-start gap-2">
                    <span className="text-outline-variant select-none">&gt;</span>
                    <span>{entry}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Event Loop Visualization */}
        <div className="col-span-8 flex flex-col gap-4 min-h-0">
          {/* Top row: Call Stack + Queues */}
          <div className="flex-1 grid grid-cols-8 gap-4 min-h-0">
            {/* Call Stack */}
            <section className="col-span-2 flex flex-col bg-surface-container-low rounded-xl border-l-2 border-primary/30 overflow-hidden">
              <div className="p-3 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/10">
                <h2 className="font-headline font-bold text-xs tracking-widest text-primary uppercase">Call Stack</h2>
                <span className="material-symbols-outlined text-primary text-sm">vertical_align_top</span>
              </div>
              <div className="flex-1 p-3 flex flex-col-reverse gap-1.5 overflow-y-auto custom-scrollbar">
                {currentState ? (
                  <>
                    {currentState.callStack.map((item, i) => (
                      <div key={item.id + i} className={`p-2.5 bg-surface rounded-r-sm flex flex-col gap-0.5 shadow-sm animate-pop-in ${
                        i === currentState.callStack.length - 1
                          ? 'border-l-3 border-primary'
                          : 'border-l-3 border-outline opacity-80'
                      }`}>
                        {i === currentState.callStack.length - 1 && (
                          <span className="text-[9px] text-primary font-bold uppercase tracking-tighter">Running</span>
                        )}
                        <code className={`text-[11px] font-mono leading-tight ${i === currentState.callStack.length - 1 ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                          {item.label}
                        </code>
                        {item.sourceLine && (
                          <span className="text-[9px] text-outline font-mono">line {item.sourceLine}</span>
                        )}
                      </div>
                    ))}
                    {currentState.callStack.length === 0 && (
                      <div className="h-10 border-2 border-dashed border-outline-variant/10 rounded-sm flex items-center justify-center">
                        <span className="text-[9px] text-outline-variant font-mono">EMPTY</span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-10 border-2 border-dashed border-outline-variant/10 rounded-sm flex items-center justify-center">
                        <span className="text-[9px] text-outline-variant font-mono">SLOT_{i}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </section>

            {/* Queues */}
            <div className="col-span-4 flex flex-col gap-4">
              {/* Microtask Queue */}
              <section className="flex-1 flex flex-col bg-surface-container-low rounded-xl border-l-2 border-secondary/30 overflow-hidden">
                <div className="p-2.5 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/10">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline font-bold text-xs tracking-widest text-secondary uppercase">Microtask Queue</h2>
                    <span className="px-1.5 py-0.5 rounded-sm bg-secondary-container text-[9px] text-on-secondary-container font-mono">HIGH</span>
                  </div>
                  <span className="material-symbols-outlined text-secondary text-sm">bolt</span>
                </div>
                <div className="flex-1 p-3 flex items-start gap-2 overflow-x-auto custom-scrollbar flex-wrap content-start">
                  {currentState && currentState.microtaskQueue.length > 0 ? (
                    currentState.microtaskQueue.map((item, i) => (
                      <div key={item.id + i} className="min-w-[120px] p-2.5 bg-surface border-t-2 border-secondary rounded-sm flex flex-col gap-0.5 shadow-xl shadow-secondary/5 animate-pop-in">
                        <span className="text-[9px] text-secondary font-bold uppercase tracking-tighter">
                          {item.type === 'microtask' ? 'Promise/Micro' : item.type}
                        </span>
                        <code className="text-[11px] font-mono text-on-surface">{item.label}</code>
                        {item.sourceLine && <span className="text-[9px] text-outline font-mono">line {item.sourceLine}</span>}
                      </div>
                    ))
                  ) : (
                    <div className="h-14 border-2 border-dashed border-outline-variant/10 rounded-lg flex items-center justify-center flex-1">
                      <span className="text-[9px] text-outline-variant font-mono italic">Empty</span>
                    </div>
                  )}
                </div>
              </section>

              {/* Macrotask Queue */}
              <section className="flex-1 flex flex-col bg-surface-container-low rounded-xl border-l-2 border-tertiary/30 overflow-hidden">
                <div className="p-2.5 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/10">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline font-bold text-xs tracking-widest text-tertiary uppercase">Macrotask Queue</h2>
                    <span className="px-1.5 py-0.5 rounded-sm bg-tertiary-container/20 text-[9px] text-tertiary font-mono">NORMAL</span>
                  </div>
                  <span className="material-symbols-outlined text-tertiary text-sm">schedule</span>
                </div>
                <div className="flex-1 p-3 flex items-start gap-2 overflow-x-auto custom-scrollbar flex-wrap content-start">
                  {currentState && currentState.macrotaskQueue.length > 0 ? (
                    currentState.macrotaskQueue.map((item, i) => (
                      <div key={item.id + i} className="min-w-[120px] p-2.5 bg-surface border-t-2 border-tertiary rounded-sm flex flex-col gap-0.5 shadow-xl shadow-tertiary/5 animate-pop-in">
                        <span className="text-[9px] text-tertiary font-bold uppercase tracking-tighter">setTimeout</span>
                        <code className="text-[11px] font-mono text-on-surface">{item.label}</code>
                        {item.sourceLine && <span className="text-[9px] text-outline font-mono">line {item.sourceLine}</span>}
                      </div>
                    ))
                  ) : (
                    <div className="h-14 border-2 border-dashed border-outline-variant/10 rounded-lg flex items-center justify-center flex-1">
                      <span className="text-[9px] text-outline-variant font-mono italic">Empty</span>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Web API Context */}
            <section className="col-span-2 flex flex-col bg-surface-container rounded-xl border border-outline-variant/15 overflow-hidden glass-panel">
              <div className="p-3 bg-surface-container-highest flex items-center justify-between">
                <h2 className="font-headline font-bold text-xs tracking-widest text-on-surface-variant uppercase">Web APIs</h2>
                <span className="material-symbols-outlined text-on-surface-variant text-sm">cloud_sync</span>
              </div>
              <div className="flex-1 p-3 space-y-2 overflow-y-auto custom-scrollbar">
                {currentState && currentState.webApis.length > 0 ? (
                  currentState.webApis.map((item, i) => (
                    <div key={item.id + i} className="bg-surface-variant p-2.5 rounded-sm border border-outline-variant/20 relative animate-pop-in">
                      <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-tertiary rounded-full shadow-[0_0_6px_#ffcb97]" />
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[9px] font-bold text-on-surface-variant uppercase">
                          {item.code.includes('fetch') ? 'Fetch API' : item.label.includes('Listener') ? 'DOM Event' : 'Timer API'}
                        </span>
                        <span className="text-[9px] font-mono text-tertiary animate-pulse">Active</span>
                      </div>
                      <code className="text-[11px] font-mono text-on-surface block truncate">{item.label}</code>
                      {item.sourceLine && <span className="text-[9px] text-outline font-mono">line {item.sourceLine}</span>}
                      <div className="mt-1.5 w-full bg-surface-container-low h-0.5 rounded-full overflow-hidden">
                        <div className="bg-tertiary h-full w-[65%] transition-all duration-500" />
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="bg-surface-variant p-2.5 rounded-sm border border-outline-variant/20 flex flex-col gap-1 opacity-30 grayscale">
                      <span className="text-[9px] font-bold text-on-surface-variant uppercase">Timer API</span>
                      <code className="text-[10px] font-mono text-on-surface-variant">No timers</code>
                    </div>
                    <div className="bg-surface-variant p-2.5 rounded-sm border border-outline-variant/20 flex flex-col gap-1 opacity-30 grayscale">
                      <span className="text-[9px] font-bold text-on-surface-variant uppercase">Fetch API</span>
                      <code className="text-[10px] font-mono text-on-surface-variant">Idle</code>
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Phase description bar */}
          {currentState && (
            <div className="px-4 py-2.5 bg-surface-container rounded-sm border border-outline-variant/10">
              <div className="flex items-center gap-3">
                <span className={`material-symbols-outlined text-sm ${
                  activePhase === 'checking-microtasks' ? 'text-secondary' :
                  activePhase === 'checking-macrotasks' ? 'text-tertiary' :
                  activePhase === 'done' ? 'text-primary' : 'text-primary'
                }`}>
                  {activePhase === 'done' ? 'check_circle' : 'info'}
                </span>
                <p className="text-xs text-on-surface-variant leading-relaxed flex-1">
                  {currentState.phaseDescription}
                </p>
                {currentState.currentLine && (
                  <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                    Line {currentState.currentLine}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cycle Visualizer Bottom Bar */}
      <footer className="h-24 bg-surface-container-low rounded-xl border border-outline-variant/10 mx-8 mb-4 mt-4 p-4 flex items-center overflow-hidden">
        <div className="flex-1 flex items-center justify-between px-8 relative">
          {/* Trace line SVG */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" preserveAspectRatio="none">
            <path d="M 50 30 Q 300 10 550 30 T 1050 30" fill="transparent" stroke="#5eb4ff" strokeDasharray="4" strokeWidth="1" />
          </svg>

          {/* Cycle Phase Nodes */}
          {cyclePhases.map((phase, i) => {
            const isActive = activePhase && (
              (phase.phase === 'idle' && (activePhase === 'idle' || activePhase === 'executing')) ||
              phase.phase === activePhase
            );
            const borderColor = phase.color === 'primary' ? 'border-primary' :
              phase.color === 'secondary' ? 'border-secondary' :
              phase.color === 'tertiary' ? 'border-tertiary' : 'border-on-surface-variant';
            const textColor = phase.color === 'primary' ? 'text-primary' :
              phase.color === 'secondary' ? 'text-secondary' :
              phase.color === 'tertiary' ? 'text-tertiary' : 'text-on-surface-variant';

            return (
              <div key={i} className="flex items-center gap-4">
                <div className={`flex flex-col items-center gap-2 relative z-10 ${isActive ? '' : 'opacity-50'}`}>
                  <div className={`w-10 h-10 rounded-full border-2 ${borderColor} flex items-center justify-center bg-surface-container ${isActive ? 'shadow-[0_0_12px_rgba(94,180,255,0.2)]' : ''}`}>
                    <span className={`material-symbols-outlined text-sm ${textColor}`}>{phase.icon}</span>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${isActive ? textColor : 'text-on-surface-variant'}`}>
                    {phase.label}
                  </span>
                </div>
                {i < cyclePhases.length - 1 && (
                  <div className="w-12 h-px bg-outline-variant/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xs text-outline-variant">arrow_forward</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Loop Counter + Controls */}
        <div className="ml-8 pl-8 border-l border-outline-variant/20 flex flex-col justify-center">
          <span className="text-[9px] font-headline font-bold text-on-surface-variant uppercase tracking-tighter">Step</span>
          <span className="text-3xl font-headline font-black text-on-surface tracking-tighter">
            {totalSteps > 0 ? currentStep + 1 : 0}
            <span className="text-sm text-on-surface-variant font-normal">/{totalSteps}</span>
          </span>
          <div className="flex items-center gap-2 mt-1.5">
            <button
              onClick={stepBackward}
              disabled={currentStep <= 0}
              className="w-7 h-7 flex items-center justify-center rounded-sm bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-primary transition-all active:scale-90 border border-outline-variant/10 disabled:opacity-30"
            >
              <span className="material-symbols-outlined text-sm">skip_previous</span>
            </button>
            <button
              onClick={() => togglePlay()}
              className="w-7 h-7 flex items-center justify-center rounded-sm bg-primary text-on-primary shadow-sm hover:scale-105 transition-all active:scale-90"
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button
              onClick={stepForward}
              disabled={currentStep >= totalSteps - 1}
              className="w-7 h-7 flex items-center justify-center rounded-sm bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-primary transition-all active:scale-90 border border-outline-variant/10 disabled:opacity-30"
            >
              <span className="material-symbols-outlined text-sm">skip_next</span>
            </button>
            <button
              onClick={reset}
              className="w-7 h-7 flex items-center justify-center rounded-sm bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-primary transition-all active:scale-90 border border-outline-variant/10"
            >
              <span className="material-symbols-outlined text-sm">replay</span>
            </button>
          </div>
          {currentState && (
            <div className="flex items-center gap-1 mt-1">
              <div className={`w-1 h-1 rounded-full ${currentState.currentPhase === 'done' ? 'bg-primary-container' : 'bg-primary animate-pulse'}`} />
              <span className="text-[8px] font-mono text-primary uppercase">
                {currentState.currentPhase === 'done' ? 'Complete' : 'Processing'}
              </span>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
