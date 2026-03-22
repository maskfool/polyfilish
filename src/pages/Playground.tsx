import { useState, useCallback, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useCodeExecution } from '../hooks/useCodeExecution';
import { useEventLoop } from '../hooks/useEventLoop';

const defaultCode = `async function fetchData() {
  console.log("Start");

  const data = await Promise.resolve({ id: 1 });
  console.log("Data Received", data);

  setTimeout(() => {
    console.log("Macro-task");
  }, 0);

  console.log("End");
}

fetchData();`;

export default function Playground() {
  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState<{ text: string; type: 'log' | 'error' | 'warn' | 'info' | 'system' }[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [viewMode, setViewMode] = useState<'linewise' | 'eventloop'>('linewise');
  const [evalInput, setEvalInput] = useState('');
  const consoleRef = useRef<HTMLDivElement>(null);

  // Line-wise execution
  const codeExec = useCodeExecution();
  // Event loop simulation
  const eventLoop = useEventLoop();

  const getTimestamp = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

  const runCode = useCallback(() => {
    setIsRunning(true);
    const logs: { text: string; type: 'log' | 'error' | 'warn' | 'info' | 'system' }[] = [];
    logs.push({ text: 'Starting execution engine...', type: 'system' });

    const consoleMock = {
      log: (...args: unknown[]) => {
        const msg = args.map(a => {
          try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
          catch { return String(a); }
        }).join(' ');
        logs.push({ text: msg, type: 'log' });
      },
      error: (...args: unknown[]) => {
        logs.push({ text: args.map(String).join(' '), type: 'error' });
      },
      warn: (...args: unknown[]) => {
        logs.push({ text: args.map(String).join(' '), type: 'warn' });
      },
      info: (...args: unknown[]) => {
        logs.push({ text: args.map(String).join(' '), type: 'info' });
      },
    };

    try {
      const fn = new Function('console', code);
      fn(consoleMock);
    } catch (e) {
      const errMsg = e instanceof Error ? `${e.constructor.name}: ${e.message}` : String(e);
      logs.push({ text: errMsg, type: 'error' });
    }

    setOutput(logs);
    setIsRunning(false);

    // Also trace for visualizer
    if (viewMode === 'linewise') {
      codeExec.executeCode(code);
    } else {
      eventLoop.simulate(code);
    }

    setTimeout(() => {
      consoleRef.current?.scrollTo({ top: consoleRef.current.scrollHeight, behavior: 'smooth' });
    }, 100);
  }, [code, viewMode, codeExec, eventLoop]);

  const handleEval = () => {
    if (!evalInput.trim()) return;
    const consoleMock = {
      log: (...args: unknown[]) => {
        const msg = args.map(a => {
          try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
          catch { return String(a); }
        }).join(' ');
        setOutput(prev => [...prev, { text: msg, type: 'log' }]);
      },
    };
    try {
      const fn = new Function('console', `return ${evalInput}`);
      const result = fn(consoleMock);
      if (result !== undefined) {
        setOutput(prev => [...prev, { text: String(result), type: 'log' }]);
      }
    } catch (e) {
      setOutput(prev => [...prev, { text: String(e), type: 'error' }]);
    }
    setEvalInput('');
  };

  const errorCount = output.filter(o => o.type === 'error').length;
  const currentStepData = codeExec.currentStep >= 0 && codeExec.currentStep < codeExec.steps.length ? codeExec.steps[codeExec.currentStep] : null;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-surface">
      {/* Editor Header */}
      <div className="h-12 border-b border-outline-variant/10 flex items-center justify-between px-4 bg-surface-container-low">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-container rounded-t-sm border-b-2 border-primary">
            <span className="material-symbols-outlined text-primary text-sm">javascript</span>
            <span className="text-xs font-mono font-medium text-on-surface">scratchpad.js</span>
          </div>
          <div className="h-4 w-[1px] bg-outline-variant/30" />
          <button
            onClick={() => setOutput([])}
            className="text-xs font-mono text-on-surface-variant hover:text-on-surface flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">history</span> Clear
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={runCode}
            disabled={isRunning}
            className="bg-gradient-to-br from-primary to-primary-dim text-on-primary px-4 py-1.5 rounded-sm text-xs font-bold uppercase tracking-tight flex items-center gap-2 active:scale-95 transition-transform shadow-[0_4px_12px_rgba(94,180,255,0.2)] disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-sm">play_arrow</span>
            Run Visualizer
          </button>
        </div>
      </div>

      {/* Split Pane Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane: Code Editor */}
        <div className="w-1/2 flex flex-col border-r border-outline-variant/15 relative">
          <div className="flex-1">
            <Editor
              height="100%"
              language="javascript"
              theme="vs-dark"
              value={code}
              onChange={v => setCode(v || '')}
              options={{
                fontSize: 13,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                wordWrap: 'on',
                padding: { top: 16 },
                renderLineHighlight: 'none',
                overviewRulerLanes: 0,
                lineHeight: 22,
                tabSize: 2,
                scrollbar: { verticalScrollbarSize: 4 },
              }}
            />
          </div>
        </div>

        {/* Right Pane: Visualizer */}
        <div className="w-1/2 flex flex-col bg-surface-container-low overflow-hidden">
          {/* Visualizer Controls */}
          <div className="h-12 border-b border-outline-variant/10 flex items-center px-4 gap-4 justify-between">
            <div className="flex bg-surface-container rounded-sm p-1">
              <button
                onClick={() => setViewMode('linewise')}
                className={`px-4 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm transition-colors ${
                  viewMode === 'linewise' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Line-wise
              </button>
              <button
                onClick={() => setViewMode('eventloop')}
                className={`px-4 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm transition-colors ${
                  viewMode === 'eventloop' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Event Loop
              </button>
            </div>
            <div className="flex items-center gap-2">
              {/* Step controls */}
              {viewMode === 'linewise' && codeExec.steps.length > 0 && (
                <div className="flex items-center gap-1">
                  <button onClick={codeExec.stepBackward} disabled={codeExec.currentStep <= 0} className="p-1 hover:bg-surface-bright rounded-sm disabled:opacity-30"><span className="material-symbols-outlined text-sm">skip_previous</span></button>
                  <button onClick={() => codeExec.autoPlay()} className="p-1 hover:bg-surface-bright rounded-sm"><span className="material-symbols-outlined text-sm">{codeExec.isRunning ? 'pause' : 'play_arrow'}</span></button>
                  <button onClick={codeExec.stepForward} disabled={codeExec.currentStep >= codeExec.steps.length - 1} className="p-1 hover:bg-surface-bright rounded-sm disabled:opacity-30"><span className="material-symbols-outlined text-sm">skip_next</span></button>
                  <span className="text-[10px] font-mono text-on-surface-variant ml-2">{codeExec.currentStep + 1}/{codeExec.steps.length}</span>
                </div>
              )}
              {viewMode === 'eventloop' && eventLoop.totalSteps > 0 && (
                <div className="flex items-center gap-1">
                  <button onClick={eventLoop.stepBackward} disabled={eventLoop.currentStep <= 0} className="p-1 hover:bg-surface-bright rounded-sm disabled:opacity-30"><span className="material-symbols-outlined text-sm">skip_previous</span></button>
                  <button onClick={() => eventLoop.togglePlay()} className="p-1 hover:bg-surface-bright rounded-sm"><span className="material-symbols-outlined text-sm">{eventLoop.isPlaying ? 'pause' : 'play_arrow'}</span></button>
                  <button onClick={eventLoop.stepForward} disabled={eventLoop.currentStep >= eventLoop.totalSteps - 1} className="p-1 hover:bg-surface-bright rounded-sm disabled:opacity-30"><span className="material-symbols-outlined text-sm">skip_next</span></button>
                  <span className="text-[10px] font-mono text-on-surface-variant ml-2">{eventLoop.currentStep + 1}/{eventLoop.totalSteps}</span>
                </div>
              )}
            </div>
          </div>

          {/* Visualizer Canvas */}
          <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto scroll-hide">
            {viewMode === 'linewise' ? (
              <>
                {/* Call Stack */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-primary text-sm">stack</span>
                    <h3 className="font-headline text-xs font-bold uppercase tracking-widest text-primary">Call Stack</h3>
                  </div>
                  <div className="space-y-1.5">
                    {currentStepData ? (
                      currentStepData.callStack.map((frame, i) => (
                        <div key={i} className={`p-3 bg-surface-container flex items-center justify-between ${
                          i === 0 ? 'border-l-2 border-primary' : 'border-l-2 border-outline-variant/30 opacity-60'
                        }`}>
                          <span className="font-mono text-xs text-on-surface">{frame}</span>
                          <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-sm">Line {currentStepData.line}</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 bg-surface-container border-l-2 border-outline-variant/30 opacity-60">
                        <span className="font-mono text-xs text-on-surface-variant">(global execution context)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Task Queues Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Microtask Queue */}
                  <div className="space-y-3 p-4 bg-surface rounded-lg border border-outline-variant/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-5">
                      <span className="material-symbols-outlined text-4xl text-secondary">bolt</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                      <h3 className="font-headline text-[10px] font-bold uppercase tracking-widest text-secondary">Microtasks</h3>
                    </div>
                    <div className="flex flex-col gap-2">
                      {currentStepData && code.includes('Promise') ? (
                        <div className="px-3 py-2 bg-secondary/5 rounded-sm border border-secondary/20 font-mono text-[10px] text-secondary">Promise.resolve()</div>
                      ) : (
                        <div className="px-3 py-2 bg-surface-container-highest/40 rounded-sm border border-outline-variant/10 font-mono text-[10px] text-on-surface-variant italic">Empty queue...</div>
                      )}
                    </div>
                  </div>

                  {/* Macrotask Queue */}
                  <div className="space-y-3 p-4 bg-surface rounded-lg border border-outline-variant/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-5">
                      <span className="material-symbols-outlined text-4xl text-tertiary">schedule</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                      <h3 className="font-headline text-[10px] font-bold uppercase tracking-widest text-tertiary">Macrotasks</h3>
                    </div>
                    <div className="flex flex-col gap-2">
                      {currentStepData && code.includes('setTimeout') ? (
                        <div className="px-3 py-2 bg-tertiary/5 rounded-sm border border-tertiary/20 font-mono text-[10px] text-tertiary">setTimeout Callback</div>
                      ) : (
                        <div className="px-3 py-2 bg-surface-container-highest/40 rounded-sm border border-outline-variant/10 font-mono text-[10px] text-on-surface-variant italic">Empty queue...</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Web APIs / Environment */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-headline text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Environment APIs</h3>
                  </div>
                  <div className="flex gap-2">
                    <div className={`flex-1 p-3 bg-surface-container-high rounded-sm border border-outline-variant/10 flex flex-col items-center justify-center gap-2 group ${code.includes('setTimeout') ? 'hover:border-primary/30' : 'opacity-30'} transition-colors`}>
                      <span className={`material-symbols-outlined ${code.includes('setTimeout') ? 'text-on-surface-variant group-hover:text-primary' : 'text-on-surface-variant'} transition-colors`}>timer</span>
                      <span className="text-[10px] font-mono text-on-surface-variant">Timer (0ms)</span>
                    </div>
                    <div className="flex-1 p-3 bg-surface-container-high rounded-sm border border-outline-variant/10 flex flex-col items-center justify-center gap-2 opacity-30">
                      <span className="material-symbols-outlined text-on-surface-variant">network_check</span>
                      <span className="text-[10px] font-mono text-on-surface-variant">Network</span>
                    </div>
                    <div className="flex-1 p-3 bg-surface-container-high rounded-sm border border-outline-variant/10 flex flex-col items-center justify-center gap-2 opacity-30">
                      <span className="material-symbols-outlined text-on-surface-variant">touch_app</span>
                      <span className="text-[10px] font-mono text-on-surface-variant">DOM Events</span>
                    </div>
                  </div>
                </div>

                {/* Step Analysis */}
                {currentStepData && (
                  <div className="mt-auto pt-6 border-t border-outline-variant/10">
                    <div className="p-4 bg-surface-variant/40 rounded-sm border border-outline-variant/15">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-sm text-secondary">info</span>
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Step Analysis</span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Line {currentStepData.line}: <code className="text-primary">{currentStepData.description}</code>.
                        {currentStepData.type === 'call' && ' Function pushed to call stack.'}
                        {currentStepData.type === 'assign' && ' Variable declared in current scope.'}
                        {currentStepData.type === 'return' && ' Value returned, function popped from call stack.'}
                        {currentStepData.output && <> Output: <span className="text-tertiary font-bold">{currentStepData.output}</span></>}
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Event Loop View */
              <>
                {eventLoop.currentState ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-sm">stack</span>
                        <h3 className="font-headline text-xs font-bold uppercase tracking-widest text-primary">Call Stack</h3>
                      </div>
                      <div className="space-y-1.5">
                        {eventLoop.currentState.callStack.length > 0 ? eventLoop.currentState.callStack.map((item, i) => (
                          <div key={item.id + i} className={`p-3 bg-surface-container flex items-center justify-between ${
                            i === eventLoop.currentState!.callStack.length - 1 ? 'border-l-2 border-primary' : 'border-l-2 border-outline-variant/30 opacity-60'
                          }`}>
                            <span className="font-mono text-xs text-on-surface">{item.label}</span>
                          </div>
                        )) : (
                          <div className="p-3 bg-surface-container border-l-2 border-outline-variant/30 opacity-60">
                            <span className="font-mono text-xs text-on-surface-variant">(empty)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3 p-4 bg-surface rounded-lg border border-outline-variant/10 relative overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                          <h3 className="font-headline text-[10px] font-bold uppercase tracking-widest text-secondary">Microtasks</h3>
                        </div>
                        <div className="flex flex-col gap-2">
                          {eventLoop.currentState.microtaskQueue.length > 0 ? eventLoop.currentState.microtaskQueue.map((item, i) => (
                            <div key={item.id + i} className="px-3 py-2 bg-secondary/5 rounded-sm border border-secondary/20 font-mono text-[10px] text-secondary animate-pop-in">{item.label}</div>
                          )) : (
                            <div className="px-3 py-2 bg-surface-container-highest/40 rounded-sm border border-outline-variant/10 font-mono text-[10px] text-on-surface-variant italic">Empty queue...</div>
                          )}
                        </div>
                      </div>
                      <div className="space-y-3 p-4 bg-surface rounded-lg border border-outline-variant/10 relative overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                          <h3 className="font-headline text-[10px] font-bold uppercase tracking-widest text-tertiary">Macrotasks</h3>
                        </div>
                        <div className="flex flex-col gap-2">
                          {eventLoop.currentState.macrotaskQueue.length > 0 ? eventLoop.currentState.macrotaskQueue.map((item, i) => (
                            <div key={item.id + i} className="px-3 py-2 bg-tertiary/5 rounded-sm border border-tertiary/20 font-mono text-[10px] text-tertiary animate-pop-in">{item.label}</div>
                          )) : (
                            <div className="px-3 py-2 bg-surface-container-highest/40 rounded-sm border border-outline-variant/10 font-mono text-[10px] text-on-surface-variant italic">Empty queue...</div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-surface-variant/40 rounded-sm border border-outline-variant/15">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-sm text-secondary">info</span>
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Phase</span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{eventLoop.currentState.phaseDescription}</p>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <span className="material-symbols-outlined text-4xl text-outline-variant/20 mb-3">cycle</span>
                    <p className="text-xs text-outline-variant">Click Run Visualizer to simulate event loop</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Console Area */}
      <div className="h-48 border-t border-outline-variant/15 flex flex-col bg-surface-container-lowest">
        <div className="h-8 flex items-center px-4 bg-surface-container-highest/50 border-b border-outline-variant/10 justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface">Console Output</span>
            {errorCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 bg-error/10 text-error rounded-full">{errorCount} Error{errorCount > 1 ? 's' : ''}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setOutput([])} className="material-symbols-outlined text-sm text-on-surface-variant hover:text-on-surface">block</button>
          </div>
        </div>
        <div ref={consoleRef} className="flex-1 font-mono text-xs p-4 overflow-y-auto scroll-hide space-y-1">
          {output.map((entry, i) => (
            <div key={i} className={`flex gap-2 ${entry.type === 'error' ? 'bg-error/5 -mx-4 px-4 border-l-2 border-error' : ''}`}>
              <span className={entry.type === 'error' ? 'text-error-dim' : 'text-outline-variant'}>[{getTimestamp()}]</span>
              <span className={
                entry.type === 'error' ? 'text-error' :
                entry.type === 'warn' ? 'text-tertiary' :
                entry.type === 'system' ? 'text-primary-dim' :
                'text-on-surface'
              }>{entry.text}</span>
            </div>
          ))}
          {output.length === 0 && (
            <div className="flex gap-2">
              <span className="text-outline-variant">[{getTimestamp()}]</span>
              <span className="text-outline-variant italic">Waiting for execution...</span>
            </div>
          )}
          {/* Eval input */}
          <div className="pt-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-primary">chevron_right</span>
            <input
              className="bg-transparent border-none focus:ring-0 text-on-surface w-full p-0 placeholder:text-outline-variant text-xs font-mono"
              placeholder="Evaluate expression..."
              type="text"
              value={evalInput}
              onChange={e => setEvalInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleEval(); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
