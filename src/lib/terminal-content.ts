import type { ExperienceEntry, Post, Profile, Showcase, TerminalCommand, WorkItem } from '@/content/types';
import { formatRange } from '@/lib/format';

/** One printed line. `title` is bold, `quiet` uses the second colour, `item` is a list entry. */
export type Line = { kind: 'title' | 'quiet' | 'item'; text: string } | { kind: 'link'; text: string; href: string };

export type TerminalHelp = Showcase['terminalHelp'];

/** The commands that print content. `check` and `clear` do something instead. */
export type ContentCommand = Exclude<TerminalCommand, 'check' | 'clear'>;

/** What each of them prints, built from src/content on the server (RED-AC-26). */
export type TerminalContent = Readonly<Record<ContentCommand, readonly Line[]>>;

/** The lines around the name when the terminal opens. */
export type TerminalWelcome = Readonly<{ title: string; facts: string; startLabel: string; tips: readonly Line[] }>;

type Source = {
  profile: Profile;
  experience: readonly ExperienceEntry[];
  posts: readonly Post[];
  sluice: WorkItem;
  showcase: Showcase;
};

const title = (text: string): Line => ({ kind: 'title', text });
const quiet = (text: string): Line => ({ kind: 'quiet', text });
const item = (text: string): Line => ({ kind: 'item', text });
const link = (text: string, href: string): Line => ({ kind: 'link', text, href });

function experienceLines(entries: readonly ExperienceEntry[], labels: Profile['labels']): Line[] {
  const newestFirst = [...entries].sort((a, b) => b.start.localeCompare(a.start));
  return newestFirst.flatMap((entry) => {
    const dates = quiet(formatRange(entry.start, entry.end, labels.present));
    if (entry.kind === 'gap') return [title(entry.label), dates];
    const facts = [entry.title, entry.location, entry.workMode].filter(Boolean).join(', ');
    return [title(entry.company), quiet(facts), dates, ...entry.bullets.map(item)];
  });
}

export function terminalWelcome(profile: Profile, { title: heading, startLabel, tips }: Showcase['terminalWelcome']): TerminalWelcome {
  return {
    title: heading,
    facts: [profile.jobTitle, profile.highlights[0].value, profile.location].join(' | '),
    startLabel,
    tips: tips.map(item),
  };
}

/** RED-AC-26: the text of every terminal command, built from src/content and nothing else. */
export function terminalContent({ profile, experience, posts, sluice, showcase }: Source): TerminalContent {
  const { labels, links, sections, hero, relocation } = profile;
  const { zero, edd } = showcase;
  const place = [profile.location, relocation.summary, relocation.visaSponsorshipRequired ? relocation.visaLabel : null];
  return {
    help: Object.entries(showcase.terminalHelp).map(([name, text]) => item(`${name}: ${text}`)),
    about: [title(profile.headline), quiet(hero.intro), quiet(`${place.filter(Boolean).join('. ')}.`)],
    highlights: profile.highlights.flatMap((h) => [title(h.value), quiet(h.label)]),
    projects: [
      title(sluice.name),
      quiet(`${sluice.subtitle}. ${showcase.sluice.status}`),
      title(zero.name),
      quiet(zero.tagline),
      title(edd.name),
      quiet(edd.tagline),
    ],
    sluice: [
      title(sluice.name),
      quiet(sluice.summary),
      quiet(`${sluice.stack.join(', ')}. ${showcase.sluice.status}`),
      link(labels.caseStudy, `/work/${sluice.slug}`),
    ],
    zero: [
      title(zero.name),
      quiet(zero.summary),
      quiet(zero.numbers),
      quiet(zero.stack),
      link(zero.repo.label, zero.repo.href),
    ],
    edd: [title(edd.name), quiet(edd.summary), quiet(edd.numbers), link(edd.repo.label, edd.repo.href)],
    experience: experienceLines(experience, labels),
    skills: profile.knowsAbout.map(item),
    process: profile.howIWork.flatMap((step, i) => [title(`${i + 1}. ${step.title}`), quiet(step.text)]),
    writing: posts.flatMap((post) => [
      post.url ? link(post.title, post.url) : title(post.title),
      quiet(post.status === 'published' ? post.subtitle : `${post.subtitle}. ${labels.postStatus[post.status]}.`),
    ]),
    contact: [quiet(sections.contact.intro), link(labels.linkedin, links.linkedin), link(labels.github, links.github)],
  };
}
