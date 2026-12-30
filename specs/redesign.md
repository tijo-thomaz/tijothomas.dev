# Redesign: home page and terminal
Status: Published
Published: 2026-12-31 by Tijo Thomas, "approved" (sha256:59bb98b04f4bb85f)
Prefix: RED
Traces: owner requests, 2026-12-31 (navy and orange home, terminal, terminal on phones, two Zero recordings, accordions with no detail lost); facts `edd-docs/questions/2.1-redesign-facts.md`

Reference pictures: `edd-docs/construction/redesign/home.png`, `terminal.png` and `terminal-phone.png`. Where a picture and a criterion differ, the criterion wins. All copy comes from fact rows. There is no city drawing, 3D, plus sign on an accordion, or "Open all" control.

## Changes to other specs (applied in the first build commit)
| Criterion | Change | Reason |
|-----------|--------|--------|
| HOME-AC-03 | Amended: `"use client"` is allowed only in the files listed in `scripts/client-islands.json`; `/` stays static | The carousel, demo and accordion need script |
| HOME-AC-08, 10, 19; UI-AC-19, 20 | Retired | The city drawing is removed |
| HOME-AC-12 | Amended: N highlights as text columns, not tiles | New layout |
| HOME-AC-13; UI-AC-07, 08, 09 | Amended: they hold for cards on `/projects`; the home page has slides (RED-AC-06 to 14) | New layout |
| HOME-AC-14 | Replaced by RED-AC-15 to 21 | Accordions |
| HOME-AC-20 | Retired, replaced by RED-AC-20 and 21 | No car animation |
| HOME-AC-21, 23 | Amended: the wording about buildings is removed | The city drawing is removed |
| UI-AC-28 | Amended: the empty state replaces the carousel | New layout |
| TERM-AC-01 | Amended: `help` lists the commands of RED-AC-25 | New commands |
| TERM-AC-05, 08 | Retired | The version selector and the chat panel are removed |
| TERM-AC-06 | Amended: the terminal makes no analytics request to Supabase | The visit counters are removed |
| TERM-AC-12 | Replaced by RED-AC-33 | The privacy pop-up is removed |
| `terminal-route.md` introduction | "The terminal's behaviour must not change" is removed | The owner asked for a new terminal |
| HOME-AC-28 | Amended: the notice describes only what the new pages store | Accuracy |

## Acceptance criteria
### Look and page frame
- **RED-AC-01** — Given a site page, when styles compute, then the page background is `#0f1b2d`, the accent is `#ff7a33` and the font family is Familjen Grotesk, served from this site. _Traces: owner request · Verify: e2e_
- **RED-AC-02** — Given `/` at 360×740, 1440×900 and 2560×1440, when it loads, then the footer ends at or below the bottom of the viewport and no blank band follows the contact section. _Traces: owner request · Verify: e2e_
- **RED-AC-03** — Given `/`, when its HTML and styles are scanned, then there is no `CityMap` element, no `perspective` or `rotateX`/`rotateY` value, and no accordion control whose text is "+" or "Open all". _Traces: owner request · Verify: e2e_
- **RED-AC-04** — Given `/projects`, `/work/sluice`, `/privacy`, a `/writing` page and the 404 page, when styles compute, then each uses the colours and font of RED-AC-01. _Traces: owner request · Verify: e2e_
- **RED-AC-05** — Given any text on a site page, when its contrast is measured by axe-core at 360 px and 1440 px, then there are 0 violations. _Traces: owner request · Verify: e2e_

### Projects carousel
- **RED-AC-06** — Given `/`, when `section#work` renders, then it is a labelled carousel region with 3 slides in the order Sluice, Zero, Evidence-Driven Delivery, each a group labelled "<name>, n of 3". _Traces: owner request · Verify: unit_
- **RED-AC-07** — Given the carousel, when I use Next, Previous, a named project button, a swipe or the arrow keys on the scroller, then the chosen slide snaps into view and its button has `aria-current="true"`. _Traces: owner request · Verify: e2e_
- **RED-AC-08** — Given the first or the last slide, when it is current, then Previous or Next respectively is disabled for assistive technology and does nothing. _Traces: owner request · Verify: e2e_
- **RED-AC-09** — Given 3 quick presses of Next from the first slide, when scrolling ends, then the last slide is current. _Traces: owner request · Verify: e2e_
- **RED-AC-10** — Given JavaScript is off, when `/` loads, then all 3 slides can be reached by scrolling, and no control that needs script is shown. _Traces: owner request · Verify: e2e_
- **RED-AC-11** — Given `/`, when 10 s pass without input, then the carousel has not moved and no video has played. _Traces: owner request · Verify: e2e_

### Sluice, Zero and EDD slides
- **RED-AC-12** — Given the Sluice slide, when a message matches one of the 3 rules in `src/lib/message-rules.ts`, then the result says "Blocked" with that rule's reason; when none matches, then it says "Allowed" and that this does not prove the message is safe; for the shipped sample that gets past the rules it says "Missed". _Traces: owner request · Verify: unit_
- **RED-AC-13** — Given the Sluice slide, when I type a message of up to 2,000 characters, then the check finishes within 50 ms, makes 0 network requests and stores nothing. _Traces: owner request · Verify: e2e_
- **RED-AC-14** — Given the EDD slide, when it renders, then its requirement counts equal the output of `npm run spec:check` for the same commit. _Traces: owner request · Verify: gate_

### Experience timeline
- **RED-AC-15** — Given the experience entries, when rendered, then they are sorted by start date, newest first, and only the entry without an end date shows "present" and a "Now" badge. _Traces: owner request · Verify: unit_
- **RED-AC-16** — Given `experience.ts`, when `/` renders with JavaScript off, then every job, date, place, gap and bullet in it is in the HTML and can be opened. _Traces: owner request · Verify: e2e_
- **RED-AC-17** — Given the timeline, when it loads, then the newest job is open and the others are closed; when I open another job, then the open one closes; when I select the open job, then it closes. _Traces: owner request · Verify: e2e_
- **RED-AC-18** — Given a job heading, when I press Enter or Space on it, then it opens or closes, and its state is exposed to assistive technology. _Traces: owner request · Verify: e2e_
- **RED-AC-19** — Given a wide or a phone viewport, when the timeline renders, then neighbouring line segments tilt in opposite directions by at most 1 degree, and text is not tilted. _Traces: owner request · Verify: e2e_
- **RED-AC-20** — Given `prefers-reduced-motion: no-preference`, when a job opens, then its line is drawn in the accent colour and its bullets appear in order, and all of it ends within 1.2 s. _Traces: owner request · Verify: e2e_
- **RED-AC-21** — Given `prefers-reduced-motion: reduce`, when a job opens or the carousel moves, then there is no animation and all content is shown at once. _Traces: owner request · Verify: e2e_

### Zero recordings
- **RED-AC-22** — Given the Zero slide, when it renders, then it has 2 videos, "Voice demo" and "Offline demo", each with controls, a poster, `preload="none"`, `playsinline`, width and height, and a text description next to it. _Traces: owner request · Verify: unit_
- **RED-AC-23** — Given one video is playing, when I start the other or move to another slide, then the first one pauses. _Traces: owner request · Verify: e2e_
- **RED-AC-24** — Given `public/media`, when it is measured, then each video is at most 8 MB and 1280×720, and no frame of the published offline video shows the list of recent projects at a readable size. _Traces: owner request · Verify: gate_

### Terminal
- **RED-AC-25** — Given `/terminal`, when I enter each of about, highlights, projects, sluice, zero, edd, experience, skills, process, writing, contact, check, help and clear, then each prints its own output, and an unknown command names `help`. _Traces: owner request · Verify: e2e_
- **RED-AC-26** — Given the terminal text, when it is compared with `src/content`, then every fact it prints comes from there, and the job, place, date and number strings of the old terminal are gone from `src/terminal`. _Traces: owner request · Verify: unit_
- **RED-AC-27** — Given the 4 themes Terminal, Light, Dark and Cyber, when each is chosen, then its background, text, accent and border colours equal those in the old `src/terminal/globals.css`, and Dark is the default. _Traces: owner request · Verify: e2e_
- **RED-AC-28** — Given earlier commands, when I press the Up and Down arrows in the input, then they step through the history. _Traces: owner request · Verify: e2e_
- **RED-AC-29** — Given a 360×740 viewport, when `/terminal` loads, then the output, the input and the command buttons are visible without horizontal scrolling, each button is at least 44 px high, and the input text is at least 16 px. _Traces: owner request · Verify: e2e_
- **RED-AC-30** — Given `check <message>`, when it runs, then it uses the same rules and texts as the Sluice slide. _Traces: owner request · Verify: unit_
- **RED-AC-31** — Given input such as `<img src=x onerror=alert(1)>` or 5,000 characters, when it is entered, then it is shown as plain text and the page does not scroll sideways. _Traces: owner request · Verify: e2e_
- **RED-AC-32** — Given a new command, when its output appears, then a screen reader is told about it once, and the focus stays in the input. _Traces: owner request · Verify: e2e_
- **RED-AC-33** — Given `/terminal`, when it renders, then it has a link to `/`, a link to `/privacy`, no chat, sound, zoom, version selector, visit counter or emoji, and makes 0 requests to other hosts. _Traces: owner request · Verify: e2e_

### Code quality and regression
- **RED-AC-34** — Given the final commit, when `npm run cqbp` runs, then SonarQube on this computer reports 0 bugs, 0 vulnerabilities, 0 code smells and 0 hotspots to review, with no rule turned off and no `NOSONAR`. _Traces: owner request · Verify: gate_
- **RED-AC-35** — Given `/` and `/terminal`, when Lighthouse mobile runs 3 times on each, then the median scores for `/` meet SEO-AC-10 and the median Accessibility score of `/terminal` is at least 95. _Traces: owner request · Verify: gate_
- **RED-AC-36** — Given a 320 px viewport, when `/` and `/terminal` load, then `document.documentElement.scrollWidth` is at most 320. _Traces: owner request · Verify: e2e_
- **RED-AC-37** — Given Chromium, Firefox and WebKit, when the carousel, timeline and terminal tests run, then all of them pass. _Traces: owner request · Verify: e2e_

## Open questions
- none
