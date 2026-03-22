import { useState, useCallback, useRef } from 'react';

export interface EventLoopItem {
  id: string;
  label: string;
  code: string;
  type: 'sync' | 'microtask' | 'macrotask' | 'webapi';
  sourceLine?: number;
}

export interface EventLoopState {
  callStack: EventLoopItem[];
  webApis: EventLoopItem[];
  microtaskQueue: EventLoopItem[];
  macrotaskQueue: EventLoopItem[];
  log: string[];
  currentPhase: 'idle' | 'executing' | 'checking-microtasks' | 'checking-macrotasks' | 'done';
  phaseDescription: string;
  currentLine: number | null;
}

let idCounter = 0;
const nextId = () => String(++idCounter);

interface SimStep {
  state: EventLoopState;
}

// Parsed representation of a source line
interface ParsedLine {
  lineNumber: number;
  raw: string;
  trimmed: string;
  type:
    | 'console-log'
    | 'setTimeout'
    | 'setInterval'
    | 'promise-then'
    | 'promise-catch'
    | 'promise-finally'
    | 'promise-all'
    | 'promise-race'
    | 'queueMicrotask'
    | 'requestAnimationFrame'
    | 'fetch'
    | 'addEventListener'
    | 'async-function-decl'
    | 'await-expression'
    | 'function-decl'
    | 'variable-decl'
    | 'return'
    | 'if'
    | 'else'
    | 'for'
    | 'while'
    | 'try'
    | 'catch'
    | 'throw'
    | 'class-decl'
    | 'function-call'
    | 'assignment'
    | 'block-open'
    | 'block-close'
    | 'comment'
    | 'blank'
    | 'unknown';
  // Extracted metadata
  logValue?: string;
  callbackLabel?: string;
  delay?: string;
  funcName?: string;
  varName?: string;
  expression?: string;
}

function classifyLine(raw: string, lineNumber: number): ParsedLine {
  const trimmed = raw.trim();
  const base = { lineNumber, raw, trimmed };

  if (!trimmed) return { ...base, type: 'blank' };
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*'))
    return { ...base, type: 'comment' };
  if (trimmed === '{') return { ...base, type: 'block-open' };
  if (trimmed === '}' || trimmed === '});' || trimmed === '})' || trimmed === '})')
    return { ...base, type: 'block-close' };

  // console.log / warn / error
  const logMatch = trimmed.match(/console\.(log|warn|error|info)\((.+)\)/);
  if (logMatch) {
    // Try to extract a simple string
    const valMatch = logMatch[2].match(/^['"`](.+?)['"`]$/);
    const logValue = valMatch ? valMatch[1] : logMatch[2];
    return { ...base, type: 'console-log', logValue };
  }

  // setTimeout
  if (trimmed.match(/setTimeout\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const delayMatch = trimmed.match(/,\s*(\d+)\s*\)?;?\s*$/);
    const delay = delayMatch ? delayMatch[1] : '0';
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'callback()';
    return { ...base, type: 'setTimeout', callbackLabel, delay };
  }

  // setInterval
  if (trimmed.match(/setInterval\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const delayMatch = trimmed.match(/,\s*(\d+)\s*\)?;?\s*$/);
    const delay = delayMatch ? delayMatch[1] : '1000';
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'interval callback()';
    return { ...base, type: 'setInterval', callbackLabel, delay };
  }

  // Promise.resolve().then()
  if (trimmed.match(/Promise\.resolve\(\)\.then\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'then callback';
    return { ...base, type: 'promise-then', callbackLabel };
  }

  // .then() chaining
  if (trimmed.match(/\.then\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'then callback';
    return { ...base, type: 'promise-then', callbackLabel };
  }

  // .catch()
  if (trimmed.match(/\.catch\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'catch callback';
    return { ...base, type: 'promise-catch', callbackLabel };
  }

  // .finally()
  if (trimmed.match(/\.finally\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'finally callback';
    return { ...base, type: 'promise-finally', callbackLabel };
  }

  // Promise.all / Promise.race
  if (trimmed.match(/Promise\.all\s*\(/))
    return { ...base, type: 'promise-all' };
  if (trimmed.match(/Promise\.race\s*\(/))
    return { ...base, type: 'promise-race' };

  // queueMicrotask
  if (trimmed.match(/queueMicrotask\s*\(/)) {
    const cbMatch = trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
    const callbackLabel = cbMatch ? `() => log("${cbMatch[2]}")` : 'microtask callback';
    return { ...base, type: 'queueMicrotask', callbackLabel };
  }

  // requestAnimationFrame
  if (trimmed.match(/requestAnimationFrame\s*\(/)) {
    const callbackLabel = 'rAF callback';
    return { ...base, type: 'requestAnimationFrame', callbackLabel };
  }

  // fetch
  if (trimmed.match(/fetch\s*\(/)) {
    return { ...base, type: 'fetch', callbackLabel: 'fetch()' };
  }

  // addEventListener
  if (trimmed.match(/addEventListener\s*\(/)) {
    const evtMatch = trimmed.match(/addEventListener\s*\(\s*['"`](.+?)['"`]/);
    const callbackLabel = evtMatch ? `on ${evtMatch[1]}` : 'event listener';
    return { ...base, type: 'addEventListener', callbackLabel };
  }

  // async function declaration
  if (trimmed.match(/^async\s+(function\s+\w+|const\s+\w+|let\s+\w+|var\s+\w+)/)) {
    const nameMatch = trimmed.match(/(?:function|const|let|var)\s+(\w+)/);
    return { ...base, type: 'async-function-decl', funcName: nameMatch?.[1] ?? 'anonymous' };
  }

  // await expression
  if (trimmed.match(/\bawait\s+/)) {
    const exprMatch = trimmed.match(/await\s+(.+)/);
    return { ...base, type: 'await-expression', expression: exprMatch?.[1]?.replace(/;$/, '') ?? '' };
  }

  // Regular function declaration
  if (trimmed.match(/^(function\s+\w+|const\s+\w+\s*=\s*(\(|function)|let\s+\w+\s*=\s*(\(|function)|var\s+\w+\s*=\s*(\(|function))/)) {
    const nameMatch = trimmed.match(/(?:function|const|let|var)\s+(\w+)/);
    return { ...base, type: 'function-decl', funcName: nameMatch?.[1] ?? 'anonymous' };
  }

  // Variable declaration
  if (trimmed.match(/^(const|let|var)\s+/)) {
    const nameMatch = trimmed.match(/(?:const|let|var)\s+(\w+)/);
    return { ...base, type: 'variable-decl', varName: nameMatch?.[1] };
  }

  // return
  if (trimmed.match(/^return\b/)) return { ...base, type: 'return' };

  // Control flow
  if (trimmed.match(/^if\s*\(/)) return { ...base, type: 'if' };
  if (trimmed.match(/^}\s*else/)) return { ...base, type: 'else' };
  if (trimmed.match(/^else\b/)) return { ...base, type: 'else' };
  if (trimmed.match(/^for\s*\(/)) return { ...base, type: 'for' };
  if (trimmed.match(/^while\s*\(/)) return { ...base, type: 'while' };
  if (trimmed.match(/^try\s*\{?/)) return { ...base, type: 'try' };
  if (trimmed.match(/^}\s*catch/)) return { ...base, type: 'catch' };
  if (trimmed.match(/^catch\s*\(/)) return { ...base, type: 'catch' };
  if (trimmed.match(/^throw\b/)) return { ...base, type: 'throw' };

  // class declaration
  if (trimmed.match(/^class\s+/)) return { ...base, type: 'class-decl' };

  // Assignment
  if (trimmed.match(/^\w+(\.\w+)*\s*=\s*/)) return { ...base, type: 'assignment' };

  // Function call (e.g., foo(), bar.baz())
  if (trimmed.match(/^\w+(\.\w+)*\s*\(/)) {
    const nameMatch = trimmed.match(/^([\w.]+)\s*\(/);
    return { ...base, type: 'function-call', funcName: nameMatch?.[1] };
  }

  return { ...base, type: 'unknown' };
}

function parseAndSimulate(code: string): SimStep[] {
  const steps: SimStep[] = [];
  const rawLines = code.split('\n');
  const parsed = rawLines.map((line, i) => classifyLine(line, i + 1));

  const callStack: EventLoopItem[] = [];
  const webApis: EventLoopItem[] = [];
  const microtaskQueue: EventLoopItem[] = [];
  const macrotaskQueue: EventLoopItem[] = [];
  const log: string[] = [];

  // Deferred callbacks to execute after sync phase
  const pendingMicrotasks: { item: EventLoopItem; logValue?: string }[] = [];
  const pendingMacrotasks: { item: EventLoopItem; logValue?: string }[] = [];

  const snapshot = (phase: EventLoopState['currentPhase'], desc: string, line: number | null): SimStep => ({
    state: {
      callStack: [...callStack],
      webApis: [...webApis],
      microtaskQueue: [...microtaskQueue],
      macrotaskQueue: [...macrotaskQueue],
      log: [...log],
      currentPhase: phase,
      phaseDescription: desc,
      currentLine: line,
    },
  });

  // Initial state
  steps.push(snapshot('idle', 'Script starts. The engine is ready to execute your code line by line.', null));

  // Push global script
  const globalItem: EventLoopItem = { id: nextId(), label: '<script>', code: 'main()', type: 'sync' };
  callStack.push(globalItem);
  steps.push(snapshot('executing', 'Global script pushed to call stack. Execution begins.', null));

  // Process each line synchronously
  for (const line of parsed) {
    if (line.type === 'blank' || line.type === 'comment' || line.type === 'block-open' || line.type === 'block-close') {
      continue;
    }

    switch (line.type) {
      case 'console-log': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `console.log(${line.logValue ? `"${line.logValue}"` : '...'})`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: console.log pushed to call stack.`, line.lineNumber));
        log.push(line.logValue ?? '...');
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: "${line.logValue}" logged. Popped from call stack.`, line.lineNumber));
        break;
      }

      case 'setTimeout': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `setTimeout(${line.callbackLabel}, ${line.delay})`,
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: setTimeout() pushed to call stack.`, line.lineNumber));

        const webApiItem: EventLoopItem = {
          id: nextId(),
          label: `Timer (${line.delay}ms)`,
          code: line.callbackLabel ?? '',
          type: 'webapi',
          sourceLine: line.lineNumber,
        };
        webApis.push(webApiItem);
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Timer registered in Web APIs. setTimeout popped from stack.`, line.lineNumber));

        // Timer fires → macrotask queue
        const cbLogMatch = line.trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
        const macroItem: EventLoopItem = {
          id: nextId(),
          label: line.callbackLabel ?? 'callback',
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        webApis.splice(webApis.indexOf(webApiItem), 1);
        macrotaskQueue.push(macroItem);
        pendingMacrotasks.push({ item: macroItem, logValue: cbLogMatch?.[2] });
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Timer completed. Callback moved to Macrotask Queue.`, line.lineNumber));
        break;
      }

      case 'setInterval': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `setInterval(${line.callbackLabel}, ${line.delay})`,
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: setInterval() pushed to call stack.`, line.lineNumber));

        const webApiItem: EventLoopItem = {
          id: nextId(),
          label: `Interval (${line.delay}ms)`,
          code: line.callbackLabel ?? '',
          type: 'webapi',
          sourceLine: line.lineNumber,
        };
        webApis.push(webApiItem);
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Interval registered in Web APIs. setInterval popped from stack.`, line.lineNumber));

        const cbLogMatch = line.trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
        const macroItem: EventLoopItem = {
          id: nextId(),
          label: line.callbackLabel ?? 'interval callback',
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        macrotaskQueue.push(macroItem);
        pendingMacrotasks.push({ item: macroItem, logValue: cbLogMatch?.[2] });
        steps.push(snapshot('executing', `Line ${line.lineNumber}: First interval fires. Callback added to Macrotask Queue.`, line.lineNumber));
        break;
      }

      case 'promise-then':
      case 'promise-catch':
      case 'promise-finally': {
        const kindLabel = line.type === 'promise-then' ? '.then()' : line.type === 'promise-catch' ? '.catch()' : '.finally()';
        const item: EventLoopItem = {
          id: nextId(),
          label: `Promise${kindLabel}`,
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Promise${kindLabel} pushed to call stack.`, line.lineNumber));

        const cbLogMatch = line.trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
        const microItem: EventLoopItem = {
          id: nextId(),
          label: line.callbackLabel ?? 'then callback',
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        microtaskQueue.push(microItem);
        pendingMicrotasks.push({ item: microItem, logValue: cbLogMatch?.[2] });
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Callback queued in Microtask Queue. Popped from stack.`, line.lineNumber));
        break;
      }

      case 'queueMicrotask': {
        const item: EventLoopItem = {
          id: nextId(),
          label: 'queueMicrotask()',
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: queueMicrotask() pushed to call stack.`, line.lineNumber));

        const cbLogMatch = line.trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
        const microItem: EventLoopItem = {
          id: nextId(),
          label: line.callbackLabel ?? 'microtask callback',
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        microtaskQueue.push(microItem);
        pendingMicrotasks.push({ item: microItem, logValue: cbLogMatch?.[2] });
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Callback added to Microtask Queue. Popped from stack.`, line.lineNumber));
        break;
      }

      case 'requestAnimationFrame': {
        const item: EventLoopItem = {
          id: nextId(),
          label: 'requestAnimationFrame()',
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: requestAnimationFrame() pushed to call stack.`, line.lineNumber));

        const webApiItem: EventLoopItem = {
          id: nextId(),
          label: 'rAF (next frame)',
          code: line.callbackLabel ?? '',
          type: 'webapi',
          sourceLine: line.lineNumber,
        };
        webApis.push(webApiItem);
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: rAF registered. Will run before next repaint.`, line.lineNumber));

        const macroItem: EventLoopItem = {
          id: nextId(),
          label: 'rAF callback',
          code: line.trimmed,
          type: 'macrotask',
          sourceLine: line.lineNumber,
        };
        webApis.splice(webApis.indexOf(webApiItem), 1);
        macrotaskQueue.push(macroItem);
        const cbLogMatch = line.trimmed.match(/console\.(log|warn|error)\(['"`](.+?)['"`]\)/);
        pendingMacrotasks.push({ item: macroItem, logValue: cbLogMatch?.[2] });
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Frame ready. rAF callback queued as macrotask.`, line.lineNumber));
        break;
      }

      case 'fetch': {
        const item: EventLoopItem = {
          id: nextId(),
          label: 'fetch()',
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: fetch() pushed to call stack.`, line.lineNumber));

        const webApiItem: EventLoopItem = {
          id: nextId(),
          label: 'HTTP Request',
          code: 'fetch()',
          type: 'webapi',
          sourceLine: line.lineNumber,
        };
        webApis.push(webApiItem);
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Network request sent via Web API. fetch returns a Promise.`, line.lineNumber));

        // Fetch resolves → microtask
        const microItem: EventLoopItem = {
          id: nextId(),
          label: 'fetch resolve',
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        webApis.splice(webApis.indexOf(webApiItem), 1);
        microtaskQueue.push(microItem);
        pendingMicrotasks.push({ item: microItem });
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Response received. Promise resolve queued as microtask.`, line.lineNumber));
        break;
      }

      case 'addEventListener': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `addEventListener("${line.callbackLabel}")`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: addEventListener registered.`, line.lineNumber));

        const webApiItem: EventLoopItem = {
          id: nextId(),
          label: `Listener: ${line.callbackLabel}`,
          code: line.callbackLabel ?? '',
          type: 'webapi',
          sourceLine: line.lineNumber,
        };
        webApis.push(webApiItem);
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Event listener stored in Web APIs. Waiting for event.`, line.lineNumber));
        break;
      }

      case 'async-function-decl': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `async function ${line.funcName}`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: async function "${line.funcName}" declared. Runs synchronously until first await.`, line.lineNumber));
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Declaration complete. Function is not called yet.`, line.lineNumber));
        break;
      }

      case 'await-expression': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `await ${line.expression}`,
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: await pauses execution. Remainder becomes a microtask.`, line.lineNumber));

        const microItem: EventLoopItem = {
          id: nextId(),
          label: `resume after await`,
          code: line.trimmed,
          type: 'microtask',
          sourceLine: line.lineNumber,
        };
        microtaskQueue.push(microItem);
        pendingMicrotasks.push({ item: microItem });
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Function suspended. Continuation queued as microtask.`, line.lineNumber));
        break;
      }

      case 'function-decl': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `function ${line.funcName}`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Function "${line.funcName}" declared.`, line.lineNumber));
        callStack.pop();
        break;
      }

      case 'variable-decl': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `declare ${line.varName}`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Variable "${line.varName}" declared.`, line.lineNumber));
        callStack.pop();
        break;
      }

      case 'function-call': {
        const item: EventLoopItem = {
          id: nextId(),
          label: `${line.funcName}()`,
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: ${line.funcName}() called. Pushed to call stack.`, line.lineNumber));
        callStack.pop();
        steps.push(snapshot('executing', `Line ${line.lineNumber}: ${line.funcName}() returned. Popped from call stack.`, line.lineNumber));
        break;
      }

      case 'return': {
        const item: EventLoopItem = {
          id: nextId(),
          label: 'return',
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: Return statement. Value returned to caller.`, line.lineNumber));
        callStack.pop();
        break;
      }

      case 'if':
      case 'else':
      case 'for':
      case 'while':
      case 'try':
      case 'catch':
      case 'throw':
      case 'class-decl':
      case 'assignment':
      case 'promise-all':
      case 'promise-race':
      case 'unknown': {
        // Show these lines executing synchronously
        const labelMap: Record<string, string> = {
          'if': 'if condition',
          'else': 'else branch',
          'for': 'for loop',
          'while': 'while loop',
          'try': 'try block',
          'catch': 'catch block',
          'throw': 'throw',
          'class-decl': 'class declaration',
          'assignment': 'assignment',
          'promise-all': 'Promise.all()',
          'promise-race': 'Promise.race()',
          'unknown': line.trimmed.substring(0, 30),
        };
        const item: EventLoopItem = {
          id: nextId(),
          label: labelMap[line.type] ?? line.trimmed.substring(0, 30),
          code: line.trimmed,
          type: 'sync',
          sourceLine: line.lineNumber,
        };
        callStack.push(item);
        steps.push(snapshot('executing', `Line ${line.lineNumber}: ${labelMap[line.type] ?? 'Statement'} executing synchronously.`, line.lineNumber));
        callStack.pop();
        break;
      }
    }
  }

  // Pop global script
  callStack.pop();
  steps.push(snapshot('executing', 'Synchronous code complete. Global script popped from call stack.', null));

  // Process microtask queue
  if (microtaskQueue.length > 0) {
    steps.push(snapshot('checking-microtasks', 'Call stack is empty. Event loop drains the Microtask Queue first (higher priority).', null));
  }
  while (microtaskQueue.length > 0) {
    const micro = microtaskQueue.shift()!;
    const pending = pendingMicrotasks.find(p => p.item.id === micro.id);
    callStack.push({ ...micro, id: nextId() });
    steps.push(snapshot('checking-microtasks', `Microtask "${micro.label}" moved to call stack.`, micro.sourceLine ?? null));

    if (pending?.logValue) {
      log.push(pending.logValue);
      steps.push(snapshot('checking-microtasks', `"${pending.logValue}" logged from microtask.`, micro.sourceLine ?? null));
    }
    callStack.pop();
    steps.push(snapshot('checking-microtasks', `Microtask "${micro.label}" complete. Popped from call stack.`, micro.sourceLine ?? null));
  }

  // Process macrotask queue
  if (macrotaskQueue.length > 0) {
    steps.push(snapshot('checking-macrotasks', 'Microtask Queue empty. Event loop picks from Macrotask Queue.', null));
  }
  while (macrotaskQueue.length > 0) {
    const macro = macrotaskQueue.shift()!;
    const pending = pendingMacrotasks.find(p => p.item.id === macro.id);
    callStack.push({ ...macro, id: nextId() });
    steps.push(snapshot('checking-macrotasks', `Macrotask "${macro.label}" moved to call stack.`, macro.sourceLine ?? null));

    if (pending?.logValue) {
      log.push(pending.logValue);
      steps.push(snapshot('checking-macrotasks', `"${pending.logValue}" logged from macrotask.`, macro.sourceLine ?? null));
    }
    callStack.pop();
    steps.push(snapshot('checking-macrotasks', `Macrotask "${macro.label}" complete. Popped from call stack.`, macro.sourceLine ?? null));

    // After each macrotask, drain microtasks
    if (microtaskQueue.length > 0) {
      steps.push(snapshot('checking-microtasks', 'After macrotask, checking Microtask Queue again (always drains first).', null));
      while (microtaskQueue.length > 0) {
        const m = microtaskQueue.shift()!;
        const mp = pendingMicrotasks.find(p => p.item.id === m.id);
        callStack.push({ ...m, id: nextId() });
        if (mp?.logValue) log.push(mp.logValue);
        callStack.pop();
        steps.push(snapshot('checking-microtasks', `Microtask "${m.label}" processed.`, m.sourceLine ?? null));
      }
    }
  }

  steps.push(snapshot('done', 'All queues empty. Event loop is idle. Execution complete.', null));
  return steps;
}

export function useEventLoop() {
  const [simSteps, setSimSteps] = useState<SimStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const simulate = useCallback((code: string) => {
    idCounter = 0;
    const steps = parseAndSimulate(code);
    setSimSteps(steps);
    setCurrentStep(0);
    setIsPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const stepForward = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, simSteps.length - 1));
  }, [simSteps.length]);

  const stepBackward = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setIsPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const togglePlay = useCallback((speed = 1000) => {
    if (isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    let step = currentStep;
    intervalRef.current = window.setInterval(() => {
      step++;
      if (step >= simSteps.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsPlaying(false);
        return;
      }
      setCurrentStep(step);
    }, speed);
  }, [isPlaying, currentStep, simSteps.length]);

  const currentState = currentStep >= 0 && currentStep < simSteps.length
    ? simSteps[currentStep].state
    : null;

  return {
    currentState,
    currentStep,
    totalSteps: simSteps.length,
    isPlaying,
    simulate,
    stepForward,
    stepBackward,
    reset,
    togglePlay,
  };
}
