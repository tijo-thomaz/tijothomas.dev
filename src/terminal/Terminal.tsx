'use client';

import type { SyntheticEvent } from 'react';

import type { Line, TerminalContent, TerminalHelp, TerminalWelcome } from '@/lib/terminal-content';

import { Banner } from './Banner';
import { lineFor } from './commands';
import { ThemePicker } from './ThemePicker';
import { type Entry, useTerminal } from './use-terminal';

function Output({ line }: { line: Line }) {
  if (line.kind === 'link') {
    return (
      <p>
        <a href={line.href} className="link">
          {line.text}
        </a>
      </p>
    );
  }
  return <p className={`line line--${line.kind}`}>{line.text}</p>;
}

function Welcome({ welcome }: { welcome: TerminalWelcome }) {
  return (
    <div className="welcome">
      <p className="line--title">{welcome.title}</p>
      <Banner />
      <p>{welcome.facts}</p>
      <p className="line line--title">{welcome.startLabel}</p>
      {welcome.tips.map((tip) => (
        <Output key={tip.text} line={tip} />
      ))}
    </div>
  );
}

function LogEntry({ entry }: { entry: Entry }) {
  return (
    <div className="entry">
      <p className="entered">
        <span className="prompt" aria-hidden="true">
          ${' '}
        </span>
        {entry.command}
      </p>
      {entry.lines.map((line, i) => (
        // The lines of an entry never change, so their position identifies them.
        <Output key={`${i}-${line.text}`} line={line} />
      ))}
    </div>
  );
}

function Header() {
  return (
    <header className="top">
      <h1 className="site-name">tijothomas.dev</h1>
      <ThemePicker />
      <nav aria-label="Site" className="site-links">
        <a href="/" className="link">
          Back to the normal site
        </a>
        <a href="/privacy" className="link">
          Privacy
        </a>
      </nav>
    </header>
  );
}

type CommandLineProps = Pick<ReturnType<typeof useTerminal>, 'value' | 'setValue' | 'run' | 'onKeyDown'>;

function CommandLine({ value, setValue, run, onKeyDown }: CommandLineProps) {
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    run(value);
  };
  return (
    <form onSubmit={submit} className="command-line needs-script">
      <label htmlFor="command" className="prompt">
        <span aria-hidden="true">$</span>
        <span className="sr-only">Type a command</span>
      </label>
      <input
        id="command"
        className="command"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="go"
        placeholder="Type a command"
      />
      <button type="submit" className="run">
        Run
      </button>
    </form>
  );
}

function CommandButtons({ help, run }: { help: TerminalHelp; run: (line: string) => void }) {
  return (
    <nav aria-label="Commands" className="commands needs-script">
      {Object.entries(help).map(([name, text]) => (
        <button key={name} type="button" className="command-button" onClick={() => run(lineFor(name))}>
          <span className="command-name">{name}</span>
          <span className="command-help">{text}</span>
        </button>
      ))}
    </nav>
  );
}

type TerminalProps = { content: TerminalContent; help: TerminalHelp; welcome: TerminalWelcome };

// RED-AC-25 to RED-AC-33: the terminal view. Same window, font and themes as the first version; the
// text comes from src/content through `content`. It sends nothing.
export function Terminal({ content, help, welcome }: TerminalProps) {
  const { entries, cleared, log, ...commandLine } = useTerminal(content);
  return (
    <div className="page">
      <noscript>
        <style>{'.needs-script{display:none!important}'}</style>
      </noscript>
      <Header />
      <main className="screen">
        <div className="window">
          <div className="title-bar">
            <span className="light light--red" aria-hidden="true" />
            <span className="light light--yellow" aria-hidden="true" />
            <span className="light light--green" aria-hidden="true" />
            <span className="title">tijo@tijothomas:~$</span>
          </div>
          <div ref={log} role="log" aria-label="Command output" className="log">
            {!cleared && <Welcome welcome={welcome} />}
            {entries.map((entry) => (
              <LogEntry key={entry.id} entry={entry} />
            ))}
          </div>
          <CommandLine {...commandLine} />
        </div>
        <CommandButtons help={help} run={commandLine.run} />
      </main>
    </div>
  );
}
