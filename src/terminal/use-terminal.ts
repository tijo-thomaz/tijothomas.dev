import { type KeyboardEvent, useEffect, useRef, useState } from 'react';

import type { Line, TerminalContent } from '@/lib/terminal-content';

import { runCommand } from './commands';

export type Entry = { id: number; command: string; lines: readonly Line[] };

/** The commands whose output is on the screen when the page opens. */
const FIRST: readonly string[] = ['about', 'projects'];

const entry = (id: number, command: string, content: TerminalContent): Entry => {
  const result = runCommand(command, content);
  return { id, command, lines: result.clear ? [] : result.lines };
};

/** Entries on the screen, the input value and the command history (RED-AC-25, RED-AC-28). */
export function useTerminal(content: TerminalContent) {
  const [entries, setEntries] = useState(() => FIRST.map((command, id) => entry(id, command, content)));
  const [cleared, setCleared] = useState(false); // the welcome goes with the first `clear`
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<readonly string[]>([]);
  const [back, setBack] = useState(0); // how many commands back the input shows; 0 is the empty line
  const nextId = useRef(FIRST.length);
  const log = useRef<HTMLDivElement>(null);

  // A scrolling area must be reachable by keyboard, so the arrow keys can scroll it.
  useEffect(() => {
    if (log.current) log.current.tabIndex = 0;
  }, []);

  // A new entry scrolls to its first line, so a long output is read from the top.
  useEffect(() => {
    const box = log.current;
    if (!box || nextId.current === FIRST.length) return;
    const newest = box.lastElementChild;
    if (newest) box.scrollTop += newest.getBoundingClientRect().top - box.getBoundingClientRect().top;
  }, [entries]);

  const run = (line: string) => {
    const command = line.trim();
    if (!command) return;
    const id = nextId.current;
    nextId.current += 1;
    if (runCommand(command, content).clear) {
      setCleared(true);
      setEntries([]);
    } else {
      setEntries((old) => [...old, entry(id, command, content)]);
    }
    setHistory((old) => [...old, command]);
    setBack(0);
    setValue('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!step || history.length === 0) return;
    event.preventDefault();
    const next = Math.min(Math.max(back + step, 0), history.length);
    setBack(next);
    setValue(next === 0 ? '' : history[history.length - next]);
  };

  return { entries, cleared, value, setValue, run, onKeyDown, log };
}
