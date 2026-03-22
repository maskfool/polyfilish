import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Editor, { type OnMount } from '@monaco-editor/react';
import { polyfills, getPolyfillById } from '../data/polyfills';
import { useCodeExecution } from '../hooks/useCodeExecution';

export default function Visualizer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const polyfillId = searchParams.get('polyfill') || polyfills[0].id;
  const selectedPolyfill = getPolyfillById(polyfillId) || polyfills[0];

  const [code, setCode] = useState(selectedPolyfill.code + '\n\n' + selectedPolyfill.testCode);
  const [speed, setSpeed] = useState(1);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const decorationsRef = useRef<string[]>([]);

  const {
    steps,
    currentStep,
    output,
    error,
    isRunning,
    executeCode,
    stepForward,
    stepBackward,
    reset,
    autoPlay,
    stop,
  } = useCodeExecution();

  useEffect(() => {
    const p = getPolyfillById(polyfillId);
    if (p) {
      const newCode = p.code + '\n\n' + p.testCode;
      setCode(newCode);
      reset();
    }
  }, [polyfillId, reset]);

  // Highlight current line in editor
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const monaco = (window as unknown as Record<string, unknown>).monaco as typeof import('monaco-editor') | undefined;
    if (!monaco) return;

    if (currentStep >= 0 && currentStep < steps.length) {
      const line = steps[currentStep].line;
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
        {
          range: new monaco.Range(line, 1, line, 1),
          options: {
            isWholeLine: true,
            className: 'execution-highlight',
            glyphMarginClassName: 'execution-glyph',
          },
        },
        ...steps.slice(0, currentStep).map(s => ({
          range: new monaco.Range(s.line, 1, s.line, 1),
          options: {
            isWholeLine: true,
            className: 'execution-highlight-done',
          },
        })),
      ]);
      editor.revealLineInCenter(line);
    } else {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
    }
  }, [currentStep, steps]);

  const handleRun = () => {
    executeCode(code);
  };

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  const currentStepData = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null;

  // Build accumulated output up to current step
  const visibleOutput: string[] = [];
  if (currentStep >= 0) {
    for (let i = 0; i <= currentStep && i < steps.length; i++) {
      if (steps[i].output) visibleOutput.push(steps[i].output!);
    }
  }

  // Build trace log entries
  const traceEntries: { time: string; text: string; highlight?: boolean }[] = [];
  if (steps.length > 0) {
    for (let i = 0; i <= Math.min(currentStep, steps.length - 1); i++) {
      if (i < 0) continue;
      const s = steps[i];
      traceEntries.push({
        time: `${(i * 0.4).toFixed(1)}ms`,
        text: s.description,
        highlight: i === currentStep,
      });
    }
  }

  // Color mapping for variable dots
  const varColors = ['bg-primary shadow-[0_0_8px_rgba(94,180,255,0.6)]', 'bg-tertiary shadow-[0_0_8px_rgba(255,203,151,0.6)]', 'bg-primary-dim', 'bg-secondary shadow-[0_0_8px_rgba(193,151,254,0.6)]', 'bg-error'];

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-surface">
      {/* Workspace: Code Editor + Execution State */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Code Editor */}
        <section className="flex-1 bg-surface flex flex-col relative">
          {/* Editor Header */}
          <div className="h-10 px-6 flex items-center justify-between border-b border-outline-variant/10 bg-surface-container-low">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-sm">javascript</span>
              <select
                value={polyfillId}
                onChange={e => setSearchParams({ polyfill: e.target.value })}
                className="text-xs font-mono font-medium text-on-surface-variant bg-transparent border-none focus:ring-0 cursor-pointer p-0"
              >
                {polyfills.map(p => (
                  <option key={p.id} value={p.id} className="bg-surface-container">
                    {p.name}.polyfill.js
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] bg-secondary-container/30 text-secondary-dim px-2 py-0.5 rounded-sm border border-secondary-dim/20">
                {selectedPolyfill.standard}
              </span>
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 bg-surface">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={code}
              onChange={v => setCode(v || '')}
              onMount={handleEditorMount}
              options={{
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                glyphMargin: true,
                folding: true,
                wordWrap: 'on',
                padding: { top: 16 },
                renderLineHighlight: 'none',
                overviewRulerLanes: 0,
                lineHeight: 24,
                scrollbar: { verticalScrollbarSize: 4 },
              }}
            />
          </div>
        </section>

        {/* Right Column: Execution State */}
        <section className="w-[400px] bg-surface-container-low border-l border-outline-variant/15 flex flex-col">
          <div className="h-10 px-4 flex items-center border-b border-outline-variant/10 bg-surface-container">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-headline">
              Execution State
            </span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
            {currentStepData ? (
              <>
                {/* Variables Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] uppercase font-bold text-outline">Variables</h4>
                    <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm">
                      {Object.keys(currentStepData.variables).length} Active
                    </span>
                  </div>
                  <div className="space-y-1">
                    {Object.entries(currentStepData.variables).map(([k, v], i) => (
                      <div key={k} className="group flex items-center justify-between p-2 bg-surface rounded-sm hover:bg-surface-bright transition-colors cursor-default">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${varColors[i % varColors.length]}`} />
                          <span className="text-xs font-mono text-on-surface">{k}</span>
                        </div>
                        <span className="text-xs font-mono text-secondary">{v}</span>
                      </div>
                    ))}
                    {Object.keys(currentStepData.variables).length === 0 && (
                      <div className="p-2 bg-surface rounded-sm">
                        <span className="text-xs font-mono text-outline-variant italic">No variables in scope</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Call Stack Section */}
                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase font-bold text-outline">Call Stack</h4>
                  <div className="space-y-1">
                    {currentStepData.callStack.map((frame, i) => (
                      <div key={i} className={`flex items-center gap-3 p-2 rounded-r-sm ${
                        i === 0
                          ? 'bg-surface-container-high border-l-2 border-primary'
                          : 'bg-surface/50 opacity-60'
                      }`}>
                        <span className={`material-symbols-outlined text-sm ${i === 0 ? 'text-primary' : 'text-outline'}`}>
                          {i === 0 ? 'login' : 'horizontal_rule'}
                        </span>
                        <div>
                          <div className={`text-xs font-mono ${i === 0 ? 'font-bold text-on-surface' : 'font-medium text-on-surface-variant'}`}>
                            {frame}
                          </div>
                          <div className="text-[10px] text-outline">
                            Line {currentStepData.line}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Scope Section */}
                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase font-bold text-outline">Scope (Local)</h4>
                  <div className="p-4 bg-surface-container-highest rounded-sm border border-outline-variant/10">
                    <div className="font-mono text-[11px] space-y-2">
                      <div className="flex gap-2">
                        <span className="text-tertiary">this</span>
                        <span className="text-outline-variant">:</span>
                        <span className="text-on-surface-variant">global</span>
                      </div>
                      {Object.entries(currentStepData.variables).slice(0, 4).map(([k, v]) => (
                        <div key={k} className="flex gap-2">
                          <span className="text-primary-dim">{k}</span>
                          <span className="text-outline-variant">:</span>
                          <span className={v === 'undefined' ? 'text-error' : 'text-on-surface-variant'}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Trace Log Section */}
                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase font-bold text-outline">Trace Log</h4>
                  <div className="font-mono text-[10px] text-on-surface-variant bg-black/30 p-3 rounded-sm h-32 overflow-y-auto custom-scrollbar">
                    {traceEntries.map((entry, i) => (
                      <div key={i} className="flex gap-2 mb-1">
                        <span className="text-primary-dim">[{entry.time}]</span>
                        <span className={entry.highlight ? 'text-primary' : ''}>{entry.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : steps.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <span className="material-symbols-outlined text-4xl text-outline-variant/30 mb-4">play_circle</span>
                <p className="text-sm text-on-surface-variant mb-2">Click the play button to trace execution</p>
                <p className="text-xs text-outline-variant">Select a polyfill and step through line by line</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <span className="material-symbols-outlined text-4xl text-primary/30 mb-4">arrow_forward</span>
                <p className="text-sm text-on-surface-variant">Use step controls below to walk through execution</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Step Through Control Bar (Footer) */}
      <footer className="h-20 bg-surface-container border-t border-outline-variant/20 flex items-center px-10 gap-12 z-10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        {/* Playback Speed */}
        <div className="flex flex-col gap-1 w-48">
          <span className="text-[10px] uppercase tracking-tighter font-bold text-outline">Playback Speed</span>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0.25"
              max="3"
              step="0.25"
              value={speed}
              onChange={e => setSpeed(parseFloat(e.target.value))}
              className="flex-1 h-1.5 appearance-none bg-surface-container-highest rounded-full cursor-pointer accent-primary"
            />
            <span className="text-[10px] font-mono font-bold text-on-surface">{speed.toFixed(1)}x</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex-1 flex items-center justify-center gap-4">
          <button
            onClick={stepBackward}
            disabled={currentStep <= 0 && steps.length === 0}
            className="w-10 h-10 flex items-center justify-center rounded-sm bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-primary transition-all active:scale-90 border border-outline-variant/10 disabled:opacity-30"
          >
            <span className="material-symbols-outlined">skip_previous</span>
          </button>
          <button
            onClick={() => {
              if (steps.length === 0) {
                handleRun();
              } else {
                autoPlay(800 / speed);
              }
            }}
            className="w-12 h-12 flex items-center justify-center rounded-sm bg-primary text-on-primary shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-90"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              {isRunning ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            onClick={stepForward}
            disabled={currentStep >= steps.length - 1 && steps.length === 0}
            className="w-10 h-10 flex items-center justify-center rounded-sm bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-primary transition-all active:scale-90 border border-outline-variant/10 disabled:opacity-30"
          >
            <span className="material-symbols-outlined">skip_next</span>
          </button>
        </div>

        {/* Steps Counter & Reset */}
        <div className="w-64 flex items-center justify-end gap-6">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-outline">Steps</div>
            <div className="text-sm font-mono font-bold text-on-surface">
              {steps.length > 0 ? `${Math.max(0, currentStep + 1)} / ${steps.length}` : '0 / 0'}
            </div>
          </div>
          <button
            onClick={() => { stop(); reset(); }}
            className="px-4 py-2 bg-error-container/20 text-error text-[10px] font-black uppercase tracking-widest rounded-sm border border-error/20 hover:bg-error-container/40 transition-colors"
          >
            Reset
          </button>
        </div>
      </footer>
    </div>
  );
}
