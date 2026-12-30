// Small text helpers for the gate scripts. Each runs in linear time. No dependencies.

/** Sorts strings by code unit, so gate output is the same on every computer and locale. */
export const byText = (a, b) => Number(a > b) - Number(a < b);

/** 'src//' -> 'src' */
export function trimSlash(s) {
  let end = s.length;
  while (end > 0 && s[end - 1] === '/') end -= 1;
  return s.slice(0, end);
}

/** The part of a line before its first '#', trimmed. */
export const beforeHash = (line) => line.split('#', 1)[0].trim();
