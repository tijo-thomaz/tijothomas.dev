// RED-AC-25, RED-AC-26, RED-AC-28, RED-AC-30 to RED-AC-33: /terminal with its real content.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { experience } from '@/content/experience';
import { profile } from '@/content/profile';
import { showcase } from '@/content/showcase';
import { checkMessage } from '@/lib/message-rules';

import TerminalPage from './page';

const COMMANDS = Object.keys(showcase.terminalHelp);

const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: /type a command/i });
const log = () => screen.getByRole('log');
const enter = (line: string) => {
  fireEvent.change(input(), { target: { value: line } });
  fireEvent.submit(input());
};
const newest = () => log().lastElementChild?.textContent ?? '';

// vitest.setup.ts replaces localStorage with empty stubs; these tests need one that remembers.
const saved = new Map<string, string>();

beforeEach(() => {
  saved.clear();
  vi.mocked(localStorage.getItem).mockImplementation((key) => saved.get(key) ?? null);
  vi.mocked(localStorage.setItem).mockImplementation((key, value) => void saved.set(key, value));
  document.documentElement.className = 'theme-dark';
});

describe('/terminal', () => {
  it('RED-AC-25 every command prints its own output', () => {
    render(<TerminalPage />);
    const outputs = COMMANDS.filter((name) => name !== 'clear').map((name) => {
      enter(name);
      return newest().replace(`$ ${name}`, '');
    });
    expect(new Set(outputs).size).toBe(COMMANDS.length - 1);
    expect(outputs.filter((text) => text.length < 10)).toEqual([]);
    enter('clear');
    expect(log().children).toHaveLength(0);
  });

  it('RED-AC-25 an unknown command names help, also for names that every object has', () => {
    render(<TerminalPage />);
    for (const line of ['nope', 'constructor', '__proto__', 'toString']) {
      enter(line);
      expect(newest()).toContain('Type help');
    }
  });

  it('RED-AC-26 experience, about, zero and contact print the text of src/content', () => {
    render(<TerminalPage />);
    enter('experience');
    const bullets = experience.flatMap((e) => (e.kind === 'job' ? [e.company, ...e.bullets] : [e.label]));
    expect(bullets.filter((text) => !newest().includes(text))).toEqual([]);
    enter('about');
    expect(newest()).toContain(profile.hero.intro);
    enter('zero');
    expect(newest()).toContain(showcase.zero.numbers);
  });

  it('RED-AC-26 help and the buttons show the texts of src/content', () => {
    render(<TerminalPage />);
    enter('help');
    const lines = Object.entries(showcase.terminalHelp);
    expect(newest()).toBe(`$ help${lines.map(([name, text]) => `${name}: ${text}`).join('')}`);
    const buttons = within(screen.getByRole('navigation', { name: 'Commands' })).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(lines.map(([name, text]) => name + text));
  });

  it('TERM-AC-11 contact links to LinkedIn and GitHub only', () => {
    render(<TerminalPage />);
    enter('contact');
    const links = within(log().lastElementChild as HTMLElement).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([profile.links.linkedin, profile.links.github]);
  });

  it('RED-AC-28 the Up and Down arrows step through the history', () => {
    render(<TerminalPage />);
    ['zero', 'edd'].forEach(enter);
    const press = (key: string) => {
      fireEvent.keyDown(input(), { key });
      return input().value;
    };
    expect(['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowDown'].map(press)).toEqual([
      'edd', 'zero', 'zero', 'edd', '', '',
    ]);
  });

  it('RED-AC-30 check gives the verdict and reason of the Sluice slide', () => {
    render(<TerminalPage />);
    for (const { text } of showcase.sluice.samples) {
      enter(`check ${text}`);
      const { verdict, reason } = checkMessage(text);
      expect(newest()).toBe(`$ check ${text}${verdict}${reason}`);
    }
    enter('check');
    expect(newest()).toContain('Add a message');
  });

  it('RED-AC-31 markup is shown as text', () => {
    render(<TerminalPage />);
    enter('<img src=x onerror=alert(1)>');
    expect(newest()).toContain('<img src=x onerror=alert(1)>');
    expect(log().querySelector('img')).toBeNull();
  });

  it('RED-AC-27 choosing a theme changes the page class and is kept for the next visit', () => {
    const { unmount } = render(<TerminalPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Cyber' }));
    expect(document.documentElement.classList.contains('theme-cyber')).toBe(true);
    expect(document.documentElement.classList.contains('theme-dark')).toBe(false);
    unmount();
    render(<TerminalPage />);
    expect(screen.getByRole('button', { name: 'Cyber' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('RED-AC-27 an unknown stored theme falls back to Dark', () => {
    saved.set('tijothomas-theme', 'neon');
    render(<TerminalPage />);
    expect(screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('RED-AC-33 links to the site and the privacy notice, with no emoji and no old controls', () => {
    const { container } = render(<TerminalPage />);
    const hrefs = Array.from(container.querySelectorAll('header a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/', '/privacy']);
    COMMANDS.filter((name) => name !== 'clear').forEach(enter);
    expect(container.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(screen.queryByRole('button', { name: /^(zoom|sound|version|chat|visit)/i })).toBeNull();
  });
});
