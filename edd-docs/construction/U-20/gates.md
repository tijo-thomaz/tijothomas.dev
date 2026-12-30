# Gate record: U-17 to U-20 (redesign), 2026-12-31
The four units were built as one change, so they share one gate run. Base commit: `base.txt`.

- **33 of 33 enforced gates pass.** SonarQube ran alone, then the other gates with nothing else running.
- `CG10_audit` failed in the first run: 1 critical (`cross-spawn`) and 2 high (`parse5`, `jsdom`), all in development tools. Fixed with `npm audit fix` and jsdom 29. The gates that depend on the packages were run again and pass. `npm audit --omit=dev` finds 0.
- **Open:** 6 moderate advisories in Vitest 3 and its coverage tool. The fix is Vitest 5, a major change. Development only.
- **SonarQube:** 0 bugs, 0 vulnerabilities, 0 code smells, 0 hotspots; coverage 95.9 %.
- **Lighthouse, mobile, median of 3:** `/` 99, 100, 96, 100 (LCP 919 ms, TBT 102 ms, CLS 0); `/terminal` accessibility 100.
- **Browser tests:** 162 pass in Chromium, Firefox and WebKit. 1 is skipped: RED-AC-23 in WebKit, because the Windows build has no H.264 decoder. It needs one check in Safari.
- **SEO (NAME-AC-08):** 0 FAIL. Two checks are blocked: they need the owner's Search Console.
