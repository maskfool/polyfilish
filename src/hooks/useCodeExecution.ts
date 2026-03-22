import { useState, useCallback, useRef } from 'react';

export interface ExecutionStep {
  line: number;
  type: 'execute' | 'return' | 'call' | 'assign' | 'condition' | 'loop';
  description: string;
  variables: Record<string, string>;
  callStack: string[];
  output?: string;
}

export interface ExecutionResult {
  steps: ExecutionStep[];
  output: string[];
  error?: string;
}

/**
 * Simple line-by-line code execution tracer.
 * Runs code in a sandboxed Function with console.log interception.
 */
export function useCodeExecution() {
  const [steps, setSteps] = useState<ExecutionStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const executeCode = useCallback((code: string) => {
    setError(null);
    const logs: string[] = [];
    const executionSteps: ExecutionStep[] = [];
    const lines = code.split('\n');

    // Create a sandboxed execution environment
    const consoleMock = {
      log: (...args: unknown[]) => {
        const msg = args.map(a => {
          try {
            return typeof a === 'object' ? JSON.stringify(a) : String(a);
          } catch {
            return String(a);
          }
        }).join(' ');
        logs.push(msg);
      },
    };

    // Build simple execution trace from code lines
    const callStack: string[] = ['<global>'];
    const variables: Record<string, string> = {};

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;

      let type: ExecutionStep['type'] = 'execute';
      let description = `Executing line ${idx + 1}`;

      if (trimmed.match(/^(function|const\s+\w+\s*=\s*function|class)\s/)) {
        type = 'call';
        const name = trimmed.match(/(?:function|class)\s+(\w+)/)?.[1] || 'anonymous';
        description = `Define ${name}`;
      } else if (trimmed.match(/^(let|const|var)\s/)) {
        type = 'assign';
        const varMatch = trimmed.match(/(?:let|const|var)\s+(\w+)/);
        if (varMatch) {
          const valMatch = trimmed.match(/=\s*(.+?);?\s*$/);
          variables[varMatch[1]] = valMatch ? valMatch[1].replace(/;$/, '') : 'undefined';
          description = `Declare ${varMatch[1]}`;
        }
      } else if (trimmed.match(/^(if|else if|else)\s*[\({]/)) {
        type = 'condition';
        description = `Evaluate condition: ${trimmed.replace(/\{?\s*$/, '')}`;
      } else if (trimmed.match(/^(for|while|do)\s*[\({]/)) {
        type = 'loop';
        description = `Loop: ${trimmed.replace(/\{?\s*$/, '')}`;
      } else if (trimmed.match(/^return\s/)) {
        type = 'return';
        description = `Return: ${trimmed.replace(/^return\s*/, '').replace(/;$/, '')}`;
      } else if (trimmed.match(/console\.log/)) {
        description = `Console output`;
      } else if (trimmed.match(/\w+\s*\(/)) {
        type = 'call';
        const fnName = trimmed.match(/(\w+)\s*\(/)?.[1] || '';
        description = `Call ${fnName}()`;
      }

      executionSteps.push({
        line: idx + 1,
        type,
        description,
        variables: { ...variables },
        callStack: [...callStack],
      });
    });

    // Actually run the code to get real output
    try {
      const fn = new Function('console', code);
      fn(consoleMock);
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      setError(errMsg);
      logs.push(`Error: ${errMsg}`);
    }

    // Attach output to last console.log steps
    let logIdx = 0;
    executionSteps.forEach(step => {
      const line = lines[step.line - 1]?.trim() || '';
      if (line.includes('console.log') && logIdx < logs.length) {
        step.output = logs[logIdx];
        logIdx++;
      }
    });

    setSteps(executionSteps);
    setOutput(logs);
    setCurrentStep(-1);
    return { steps: executionSteps, output: logs };
  }, []);

  const stepForward = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  }, [steps.length]);

  const stepBackward = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, -1));
  }, []);

  const reset = useCallback(() => {
    setCurrentStep(-1);
  }, []);

  const autoPlay = useCallback((speed = 800) => {
    if (isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsRunning(false);
      return;
    }
    setIsRunning(true);
    let step = currentStep;
    intervalRef.current = window.setInterval(() => {
      step++;
      if (step >= steps.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsRunning(false);
        return;
      }
      setCurrentStep(step);
    }, speed);
  }, [isRunning, currentStep, steps.length]);

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
  }, []);

  return {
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
  };
}
