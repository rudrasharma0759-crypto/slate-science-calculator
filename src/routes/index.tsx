import { createFileRoute } from '@tanstack/react-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, Check, ChevronRight, Delete, History, Keyboard, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { addHistory, appendInput, calculate, formatResult, type AngleMode, type HistoryEntry } from '../lib/calculator';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Calc. — Space to think' },
    { name: 'description', content: 'A thoughtfully simple calculator. Everyday arithmetic, scientific functions, and reusable calculation history in one focused space.' },
    { property: 'og:title', content: 'Calc. — Space to think' },
    { property: 'og:description', content: 'A little clarity in every calculation. A modern standard and scientific calculator.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Index,
});

const keys = [
  { label: 'AC', value: 'clear', kind: 'utility', name: 'All clear' },
  { label: 'DEL', value: 'delete', kind: 'utility', name: 'Delete last character' },
  { label: '%', value: '%', kind: 'utility', name: 'Percent' },
  { label: '÷', value: '÷', kind: 'operator', name: 'Divide' },
  ...['7', '8', '9'].map(label => ({ label, value: label, kind: 'number', name: label })),
  { label: '×', value: '×', kind: 'operator', name: 'Multiply' },
  ...['4', '5', '6'].map(label => ({ label, value: label, kind: 'number', name: label })),
  { label: '−', value: '−', kind: 'operator', name: 'Subtract' },
  ...['1', '2', '3'].map(label => ({ label, value: label, kind: 'number', name: label })),
  { label: '+', value: '+', kind: 'operator', name: 'Add' },
  { label: '0', value: '0', kind: 'zero', name: '0' },
  { label: '.', value: '.', kind: 'number', name: 'Decimal point' },
  { label: '=', value: 'equals', kind: 'equals', name: 'Equals' },
];
const scientificKeys = [
  ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['(', '('], [')', ')'],
  ['log', 'log('], ['ln', 'ln('], ['√', '√('], ['x²', '^2'], ['π', 'π'], ['e', 'e'],
];

function Index() {
  const [expression, setExpression] = useState('');
  const [final, setFinal] = useState(false);
  const [error, setError] = useState('');
  const [scientific, setScientific] = useState(false);
  const [mode, setMode] = useState<AngleMode>('DEG');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [pressedKey, setPressedKey] = useState('');
  const release = useRef<ReturnType<typeof setTimeout> | null>(null);
  let result = '0';
  try { if (expression) result = formatResult(calculate(expression, mode)); } catch { result = '…'; }

  const act = useCallback((value: string) => {
    setError('');
    if (value === 'clear') { setExpression(''); setFinal(false); return; }
    if (value === 'delete') { setExpression(current => current.slice(0, -1)); setFinal(false); return; }
    if (value === 'equals') {
      if (!expression) return;
      try {
        const answer = formatResult(calculate(expression, mode));
        if (!final) setHistory(current => addHistory(current, { expression, result: answer, id: Date.now() }));
        setFinal(true);
      } catch (failure) { setError(failure instanceof Error ? failure.message : 'Invalid Expression'); }
      return;
    }
    setExpression(current => {
      let base = current;
      if (final || error) {
        if (final && ['+', '−', '×', '÷', '%', '^2'].includes(value)) {
          try { base = formatResult(calculate(current, mode)).replace(/-/g, '−'); } catch { base = ''; }
        } else base = '';
      }
      return appendInput(base, value);
    });
    setFinal(false);
  }, [expression, mode, final, error]);

  useEffect(() => {
    setReady(true);
    const onKey = (event: KeyboardEvent) => {
      if (historyOpen || helpOpen || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
      const mapping: Record<string, string> = { '*': '×', '/': '÷', '-': '−', Enter: 'equals', '=': 'equals', Backspace: 'delete', Delete: 'delete', Escape: 'clear' };
      const value = mapping[event.key] ?? (/^[0-9.+%()^]$/.test(event.key) ? event.key : undefined);
      if (!value) return;
      event.preventDefault();
      act(value);
      setPressedKey(value);
      if (release.current) clearTimeout(release.current);
      release.current = setTimeout(() => setPressedKey(''), 130);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); if (release.current) clearTimeout(release.current); };
  }, [act, historyOpen, helpOpen]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Calc. home"><span className="brand-symbol" aria-hidden="true">=</span>calc<span className="brand-dot">.</span></a>
        <span className="header-note"><span className="status-dot" /> A little clarity, every day.</span>
      </header>
      <main className="main-content">
        <div className="intro">
          <div className="eyebrow"><span /> LESS FRICTION. MORE FOCUS.</div>
          <h1>Space to think<span>.</span></h1>
          <p>For the everyday numbers. And the not-so-everyday ones.</p>
        </div>
        <section className="calculator" aria-label="Calculator">
          <div className="calculator-toolbar">
            <div className="mode-title"><span className="mode-icon"><Sparkles size={15} /></span><span>{scientific ? 'Scientific' : 'Standard'}</span></div>
            <div className="toolbar-actions">
              <label className="scientific-label" htmlFor="scientific-switch">Scientific</label>
              <button id="scientific-switch" role="switch" aria-label="Scientific mode" aria-checked={scientific} className="toggle-switch" onClick={() => setScientific(!scientific)}><span /></button>
              <span className="toolbar-divider" />
              <button className="icon-button" aria-label="Open calculation history" title="Calculation history" onClick={() => setHistoryOpen(true)}><History size={19} />{history.length > 0 && <span className="history-dot" />}</button>
            </div>
          </div>
          <div className="display">
            <div className="display-meta"><span>{final ? 'RESULT' : 'EXPRESSION'}</span><span className="angle-label">{scientific ? mode : 'STANDARD'}</span></div>
            <div className="expression" data-testid="expression">{expression || '0'}{final && <span className="expression-equals"> =</span>}</div>
            <div className={`result ${error ? 'result-error' : ''} ${result.length > 12 ? 'result-small' : ''}`} data-testid="result" aria-live="polite" aria-atomic="true">{error || result}</div>
            <div className="display-bottom">{error ? <span className="error-hint">Edit your expression or press AC to start again</span> : <><span className="live-indicator"><span />{final ? 'Calculation complete' : 'Live calculation'}</span>{final ? <Check size={14} /> : <span className="display-rule" />}</>}</div>
          </div>
          <div className="keypad-area">
            {scientific && <div className="scientific-panel">
              <div className="scientific-top"><span>MORE POSSIBILITIES</span><button className="angle-toggle" onClick={() => setMode(mode === 'DEG' ? 'RAD' : 'DEG')} aria-label={`Angle unit: ${mode}. Switch to ${mode === 'DEG' ? 'RAD' : 'DEG'}`}>{mode}<RotateCcw size={11} /></button></div>
              <div className="scientific-grid">{scientificKeys.map(([label, value]) => <button key={label} className="scientific-key" aria-label={label === '√' ? 'Square root' : label === 'x²' ? 'Square' : label === 'π' ? 'Pi' : label} onClick={() => act(value ?? '')}>{label}</button>)}</div>
            </div>}
            <div className="keypad">{keys.map(key => <button key={key.value} aria-label={key.name} className={`calc-key key-${key.kind} ${pressedKey === key.value ? 'key-pressed' : ''}`} onClick={() => act(key.value)}>{key.value === 'delete' ? <Delete size={21} /> : key.label}</button>)}</div>
            <div className="calculator-footnote"><Keyboard size={14} /><span>Your keyboard works here, too.</span><button aria-label="Open keyboard shortcuts" onClick={() => setHelpOpen(true)}><ArrowUpRight size={14} /></button></div>
          </div>
        </section>
        <div className="below-calculator"><span className="mini-equals">=</span> Simple by design. Powerful when you need it.</div>
      </main>
      <footer className="site-footer"><span>Made for a clearer head.</span><button onClick={() => setHelpOpen(true)}><Keyboard size={14} /> Keyboard shortcuts <ChevronRight size={13} /></button><span className="footer-note">NO DISTRACTIONS. JUST NUMBERS.</span></footer>
      <Dialog.Root open={historyOpen} onOpenChange={setHistoryOpen}>
        <Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="history-drawer">
          <div className="drawer-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><Dialog.Title>Calculation history<span>.</span></Dialog.Title></div><Dialog.Close className="icon-button" aria-label="Close history"><X size={20} /></Dialog.Close></div>
          <Dialog.Description className="drawer-description">Your last 10 calculations, in this session. Tap a result to use it again.</Dialog.Description>
          <div className="history-list">{history.length === 0 ? <div className="empty-history"><div><History size={29} /></div><h3>A clean slate.</h3><p>Your calculations will appear here.<br />Go ahead, make the numbers work.</p></div> : history.map(entry => <button key={entry.id} className="history-entry" onClick={() => { setExpression(entry.result.replace(/-/g, '−')); setFinal(false); setError(''); setHistoryOpen(false); }} aria-label={`Reuse result ${entry.result} from ${entry.expression}`}><span>{entry.expression} =</span><strong>{entry.result}<ArrowUpRight size={17} /></strong></button>)}</div>
          <button className="clear-history" disabled={history.length === 0} onClick={() => setHistory([])}><Trash2 size={16} /> Clear History</button>
        </Dialog.Content></Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={helpOpen} onOpenChange={setHelpOpen}>
        <Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="shortcuts-dialog">
          <div className="drawer-heading"><Dialog.Title>At your fingertips<span>.</span></Dialog.Title><Dialog.Close className="icon-button" aria-label="Close keyboard shortcuts"><X size={20} /></Dialog.Close></div>
          <Dialog.Description className="drawer-description">Keep your hands on the keyboard. We’ll do the math.</Dialog.Description>
          <div className="shortcut-list">{[['Numbers', '0–9'], ['Arithmetic', '+ − * /'], ['Decimal & percent', '. %'], ['Parentheses & powers', '( ) ^'], ['Calculate', 'Enter or ='], ['Delete a character', 'Backspace'], ['All clear', 'Escape']].map(([label, shortcut]) => <div key={label}><span>{label}</span><kbd>{shortcut}</kbd></div>)}</div>
        </Dialog.Content></Dialog.Portal>
      </Dialog.Root>
      {ready && <span data-testid="calculator-ready" hidden />}
    </div>
  );
}
