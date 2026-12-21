const wing = (flip) => `<g class="wing" transform="translate(32 29) scale(${flip} 1)">
<path d="M-1 4C-4-16-25-24-28-15C-32-2-21 5-15 6C-30 12-16 34-3 15Z" fill="#4aa2e0" stroke="#23558c"/>
<path d="M-2 3Q-21-25-25-13Q-28 1-2 5M-2 7Q-24 8-14 18Q-7 20-2 7" fill="#85ede1"/>
<path d="M-5 2Q-21-20-23-10Q-21-4-5 2" fill="#d2fff1"/>
<circle cx="-11" cy="13" r="3.6" fill="#fff7bf"/><circle cx="-20" cy="-7" r="2.7" fill="white"/>
</g>`;
const sparkle =
  '<path d="m32 4 6 18 18 9-18 7-6 20-7-20-17-7 17-9Z" fill="#ffdf62" stroke="#db9432" stroke-width="3"/>';
const arts = {
  heart:
    '<path fill="#ec6680" stroke="#a93a50" d="M32 56C-18 27 14-6 32 15C50-6 82 27 32 56Z"/><path d="M32 49C-6 26 15 1 32 18C48 2 73 23 32 49" fill="#ff8899"/><path d="M14 25Q15 16 22 17M41 41L47 35" stroke="#fff6e8" stroke-width="4.7"/><path d="M7 12V3M2 8h10M55 42v12m-5-6h10" stroke="#f3973c" stroke-width="3.3"/>',
  bell: '<g transform="rotate(15 32 32)" stroke="#995824"><circle cx="32" cy="46" r="10" fill="#f9a43a"/><path d="M27 14Q26 -1 33 2Q40 3 37 15" fill="#ffc850"/><path d="M8 45Q18 41 16 27Q17 11 32 11Q48 11 48 29Q48 41 56 45Q59 50 32 50Q5 50 8 45Z" fill="#f4ac30"/><path d="M15 43Q20 37 20 24Q22 10 32 12Q41 12 43 27Q43 38 48 43Z" fill="#ffe066" stroke="none"/><path d="M11 44Q30 46 54 44M24 27Q24 20 29 19" stroke="#fff8c2" stroke-width="4"/><path d="M27 10Q12-5 13 9Q9 21 28 14L39 17Q53 24 52 11Q49 1 35 11Z" fill="#76c77c" stroke="#2d7c55"/><circle cx="32" cy="12" r="5" fill="#ff9559"/></g><path d="m5 23 4 4M58 28l4-3M53 56l3 5" stroke="#de8a30" stroke-width="3"/>',
  butterfly: `${wing(1)}${wing(-1)}<g stroke="#344277"><path d="M31 28Q32 15 24 9M33 28Q33 16 41 9"/><ellipse cx="32" cy="36" rx="3" ry="10" fill="#7762a1"/><circle cx="32" cy="26" r="4.4" fill="#6a5a9a"/></g>`,
  moon: '<path d="M33 6Q18 42 57 38C42 76-16 46 16 13Q23 7 33 6" fill="#efab45" stroke="#975638"/><path d="M30 8Q17 43 54 40C36 60-3 38 17 15Q23 10 30 8" fill="#ffe47a"/><path d="M11 28Q12 21 18 17" stroke="white" stroke-width="4"/><path d="M18 34q3 5 7 2m3 4q2 4 6 1" stroke="#845038"/><ellipse cx="18" cy="40" rx="4" ry="2" fill="#ff9483"/><path fill="#ab91e1" stroke="#7852a5" d="m48 4 4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1Z"/>',
  sun: '<circle cx="32" cy="32" r="19" fill="#ffd44e" stroke="#b76e20"/><path d="M32 2v6m0 48v6M10 10l5 5m34 34 5 5M2 32h6m48 0h6M10 54l5-5m34-34 5-5" stroke="#fda62e" stroke-width="4"/><path d="M25 31v-1m14 1v-1m-10 8q3 3 6 0" stroke="#7c4937"/>',
  apple:
    '<rect x="3" y="14" width="35" height="38" rx="6" fill="#ffb14c" stroke="#9a6828" transform="rotate(-12 20 32)"/><rect x="6" y="16" width="29" height="30" rx="4" transform="rotate(-12 20 32)" fill="#fff2ac"/><path d="m13 28 5-5 4 17" stroke="#ba6526" stroke-width="4.8"/><path d="M41 24C14 8 18 66 42 57C63 64 70 8 41 24Z" fill="#e94c46" stroke="#922e31"/><path d="M41 26C18 14 21 55 42 52Q60 40 56 28Q53 21 41 26" fill="#ff7462"/><path d="M41 25Q40 16 47 10" stroke="#815028" stroke-width="4"/><path d="M41 19Q35 4 56 7Q55 21 41 19Z" stroke="#26764d" fill="#83ce58"/><path d="M28 35Q29 29 33 29" stroke="white" stroke-width="4"/>',
  star: sparkle,
  note: '<path d="M26 48V13L54 6v33M26 23l28-7" stroke="#704899" stroke-width="6"/><g fill="#bc98f2" stroke="#704899"><ellipse cx="18" cy="49" rx="10" ry="8"/><ellipse cx="46" cy="40" rx="10" ry="8"/></g>',
  help: '<path d="M18 20C18 3 48 4 47 21Q47 30 34 34L32 39M32 51v1" stroke-width="7" stroke="currentColor"/>',
  cross: '<path d="M15 15L49 49M15 49L49 15" stroke="currentColor" stroke-width="6"/>',
  book: '<path d="M6 13Q22 8 32 18Q45 8 58 13V52Q45 47 32 56Q22 47 6 52ZM32 18V56" stroke="currentColor" stroke-width="4.6" fill="#ffefb8"/><path d="M14 24l10 2M14 34l10 2M41 26l9-2M41 36l9-2" stroke="currentColor" stroke-width="3.6"/>',
};
const speaker =
  '<path d="M29 10 14 23H5V41H14L29 54Z" stroke="currentColor" stroke-width="4" fill="#8fcd89"/>';
arts.mute = speaker + '<path d="M42 24 57 40M42 40 57 24" stroke="currentColor" stroke-width="5"/>';
arts.sound =
  speaker + '<path d="M40 21Q50 32 40 43M49 13Q66 32 49 51" stroke="currentColor" stroke-width="4.7"/>';
export function art(id) {
  return `<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${arts[id]}</svg>`;
}
export function decorate() {
  document.querySelectorAll('[data-art]').forEach((el) => (el.innerHTML = art(el.dataset.art)));
}
