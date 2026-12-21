import { art } from '../life/art.js';

const apple =
  '<path fill="#ee4d43" stroke="#a0352f" d="M31 21C-4 6 6 62 24 59Q31 56 39 59C57 62 70 7 31 21Z"/><path d="M14 42Q23 58 39 52Q50 49 55 35Q51 58 40 57Q32 54 25 57Q18 57 14 42" fill="#c82c36"/><path stroke="#fffbd1" d="M17 32Q18 26 23 26" stroke-width="4"/><path stroke="#76422a" d="M32 23L30 7" stroke-width="5"/><path fill="#8ed048" stroke="#41783a" d="M34 15Q36 0 54 5Q47 18 34 15Z"/>';
const symbols = {
  apple,
  logo:
    apple +
    '<path d="M23 38v2M42 38v2" stroke-width="4.2" stroke="#542e22"/><path d="M28 42Q32 48 37 42" stroke="#542e22"/><path d="M18 44h3m23 0h3" stroke="#ffaaa0" stroke-width="4"/>',
  basket:
    '<g stroke="#96561f"><path d="M14 32Q29 -17 50 32" stroke-width="5"/><path fill="#d78e40" d="M5 26H59L51 55H13Z"/><path stroke="#fff5b0" d="M19 31l3 17M32 31v17M45 31l-3 17M12 40h40"/><rect x="3" y="21" width="58" height="10" rx="4" fill="#ffbe5c"/></g><path fill="#f46b49" stroke="#a83b26" d="M16 23H48L32 41Z"/>',
  crate:
    '<g stroke="#9b5729" fill="#cb7635"><rect x="9" y="15" width="46" height="41" rx="4"/><rect x="4" y="14" width="56" height="15" rx="3" fill="#ffcb78"/><rect x="4" y="36" width="56" height="15" rx="3" fill="#ffca72"/><path d="M11 22h1m40 0h1M11 44h1m40 0h1" stroke-width="4"/></g>',
  yes: '<path d="M9 31l15 15 30-31" stroke="currentColor" stroke-width="9"/>',
  back: '<path d="M11 23h27a16 16 0 0 1 0 32H25M24 10 9 23l15 14" stroke="currentColor" stroke-width="6"/>',
  next: '<path d="M9 32h44M36 14l18 18-18 18" stroke="currentColor" stroke-width="7"/>',
  close: '<path d="M15 15 49 49M49 15 15 49" stroke="currentColor" stroke-width="7"/>',
  plus: '<circle cx="32" cy="32" r="29" fill="#ffe390" stroke="#cc7a29"/><path d="M32 16v32M15 32h34" stroke="#994923" stroke-width="7"/>',
  minus:
    '<circle cx="32" cy="32" r="29" fill="#b6eaff" stroke="#4681b9"/><path d="M15 32h34" stroke="#235c8b" stroke-width="7"/>',
  ten:
    '<rect x="2" y="8" width="60" height="48" rx="10" stroke="#5c8e52" fill="#deefb6"/>' +
    Array.from(
      { length: 10 },
      (_, i) =>
        '<circle fill="#418154" cx="' +
        (11 + (i % 5) * 10.5) +
        '" cy="' +
        (23 + Math.floor(i / 5) * 18) +
        '" r="4.25"/>'
    ).join(''),
  idea: '<g stroke="#bb711c"><path d="M23 48C23 41 13 38 13 26A19 19 0 0 1 51 26C51 38 41 42 41 48Z" fill="#ffda47"/><path d="M24 50h16l-3 8H27Z" fill="#8bc185"/><path d="M25 28l7 14 7-14" stroke="#e28721"/></g><path d="M21 23q2-7 9-8" stroke="#fff" stroke-width="5"/>',
  lock: '<path stroke="#744831" stroke-width="5" d="M19 31V21C19 2 45 2 45 21V31"/><rect x="10" y="26" width="44" height="31" rx="9" fill="#85502e"/><path d="M32 38v8" stroke="white" stroke-width="6"/>',
  prize:
    '<path fill="#eb5745" stroke="#ad3f2e" d="M20 32L8 58L20 55L26 62L34 35M44 31L56 58L44 55L38 62L30 35"/><circle cx="32" cy="25" r="23" fill="#ffdf61" stroke="#cd7a24"/><circle cx="32" cy="25" r="18" fill="#fff8cb" stroke="#eda238"/><g transform="translate(16 8) scale(.5)">' +
    apple +
    '</g>',
};
export function icon(name) {
  if (!symbols[name]) return art(name);
  return (
    '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">' +
    symbols[name] +
    '</svg>'
  );
}
export function decorate(root = document) {
  for (const i of root.querySelectorAll('[data-icon]')) i.innerHTML = icon(i.dataset.icon);
}
