// All positions are stable. Moving a fruit changes exactly two slots, never
// the identity or number of apples on the counter. Neither DOM nor GL needed.
export const courses = [
  {
    name: 'かぞえる',
    subtitle: '5までの かず',
    icon: 'apple',
    sets: [
      [
        ['pack', 0, 3],
        ['pack', 0, 4],
        ['fill', 3, 5],
      ],
      [
        ['pack', 0, 2],
        ['pack', 0, 5],
        ['fill', 2, 5],
      ],
    ],
  },
  {
    name: 'たしざん',
    subtitle: 'あわせて いくつ？',
    icon: 'plus',
    sets: [
      [
        ['add', 2, 1],
        ['add', 3, 2],
        ['fill', 7, 10],
      ],
      [
        ['add', 1, 3],
        ['add', 5, 2],
        ['fill', 6, 10],
      ],
    ],
  },
  {
    name: 'ひきざん',
    subtitle: 'のこりは いくつ？',
    icon: 'minus',
    sets: [
      [
        ['take', 5, 2],
        ['take', 7, 3],
        ['take', 4, 4],
      ],
      [
        ['take', 4, 1],
        ['take', 8, 5],
        ['take', 3, 3],
      ],
    ],
  },
  {
    name: '10を つくる',
    subtitle: 'くりあがりの たしざん',
    icon: 'ten',
    sets: [
      [
        ['ten', 8, 7],
        ['ten', 6, 7],
        ['ten', 9, 5],
      ],
      [
        ['ten', 7, 6],
        ['ten', 8, 4],
        ['ten', 6, 5],
      ],
    ],
  },
];
export const NAMES = ['かご', 'はこ'];
export function task([kind, start, n]) {
  const take = kind === 'take',
    ten = kind === 'ten',
    fill = kind === 'fill',
    pack = kind === 'pack';
  const stock = take ? 0 : ten ? n : 5;
  const target = ten ? 10 : take ? start - n : fill || pack ? n : start + n;
  const change = Math.abs(target - start);
  const sum = ten ? start + n : target;
  const answer = fill ? change : sum;
  const question = pack
    ? ''
    : ten
      ? 'かごと はこで なんこ？'
      : take
        ? 'のこりは なんこ？'
        : fill
          ? 'なんこ いれた？'
          : 'あわせて なんこ？';
  const title = pack
    ? 'かごに ' + n + 'こ いれてね'
    : fill
      ? 'かごを ' + n + 'こに してね'
      : ten
        ? 'まず かごを 10こに しよう'
        : take
          ? 'かごから ' + n + 'こ だしてね'
          : 'かごに あと ' + n + 'こ いれてね';
  const hint = ten
    ? '10に まとめてみよう'
    : take
      ? 'かごから はこへ うつそう'
      : fill
        ? 'あきを かぞえてみよう'
        : 'はこの りんごを タッチ！';
  const equation = pack
    ? target + 'こ ぴったり！'
    : start + (take ? ' − ' : ' ＋ ') + (ten ? n : change) + ' ＝ ' + sum;
  // Include a close neighbour and a plausible confusion (e.g. remaining apples).
  const alternatives = [
    ten ? n - change : fill ? target : change,
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    start,
    0,
    1,
    2,
  ];
  const guesses = [];
  for (const x of alternatives) {
    if (x >= 0 && x <= (ten ? 19 : 10) && !guesses.includes(x) && x !== answer) guesses.push(x);
  }
  const distractor = guesses[(start + n) % 2 ? 1 : Math.min(2, guesses.length - 1)];
  const choices = [answer, guesses[0], distractor].sort((a, b) => a - b);
  return {
    kind,
    start,
    n,
    take,
    ten,
    pack,
    fill,
    stock,
    sum,
    target,
    answer,
    question,
    title,
    hint,
    equation,
    choices,
    change,
    size: [Math.max(target, start) > 5 ? 10 : 5, Math.max(stock, change) > 5 ? 10 : 5],
  };
}
export const allTasks = courses.flatMap((c) => c.sets.flat().map(task));
export const spots = (slots) => slots.flatMap((row, r) => row.map((id, i) => ({ id, r, i })));
export class Order {
  constructor(rule) {
    this.rule = rule;
    this.slots = rule.size.map((size, r) =>
      Array.from({ length: size }, (_, i) =>
        i < (r ? rule.stock : rule.start) ? (r ? rule.start : 0) + i : null
      )
    );
    this.phase = 'move';
    this.history = [];
    this.misses = 0;
    this.hints = 0;
    this.attempt = null;
  }
  count(r = 0) {
    return this.slots[r].filter((id) => id !== null).length;
  }
  get delta() {
    return this.rule.target - this.count();
  }
  get solved() {
    return this.phase === 'won';
  }
  get earned() {
    return this.solved ? 1 : 0;
  }
  fixed(id) {
    return id !== null && !this.rule.take && id < this.rule.start;
  }
  movable(r, i) {
    const id = this.slots[r]?.[i];
    return id != null && !this.fixed(id);
  }
  first(r, empty = false) {
    return this.slots[r].findIndex((id, i) => (empty ? id === null : this.movable(r, i)));
  }
  // An empty pocket accepts a tap as well. Reversing a move always remains possible.
  plan(r, i, toIndex) {
    if (this.phase !== 'move' || this.slots[r]?.[i] === undefined) return null;
    if (this.slots[r][i] === null) {
      toIndex = i;
      r = 1 - r;
      i = this.first(r);
    }
    if (!this.movable(r, i)) return null;
    const to = 1 - r;
    const end = this.slots[to][toIndex] === null ? toIndex : this.first(to, true);
    if (end < 0) return null;
    return { id: this.slots[r][i], from: [r, i], to: [to, end] };
  }
  hint() {
    const r = this.delta > 0 ? 1 : 0;
    return this.delta ? this.plan(r, this.first(r)) : null;
  }
  apply(move) {
    if (!move || this.phase !== 'move') return false;
    const {
      id,
      from: [r, i],
      to: [t, j],
    } = move;
    if (t !== 1 - r || !this.movable(r, i) || this.slots[r][i] !== id || this.slots[t][j] !== null)
      return false;
    this.slots[r][i] = null;
    this.slots[t][j] = id;
    return true;
  }
  move(r, i, j) {
    const move = this.plan(r, i, j);
    if (!this.apply(move)) return null;
    this.history.push(move);
    return move;
  }
  undo() {
    const last = this.history.at(-1);
    if (!last) return null;
    const back = { id: last.id, from: last.to, to: last.from };
    if (!this.apply(back)) return null;
    this.history.pop();
    return back;
  }
  check() {
    if (this.phase !== 'move') return false;
    if (this.delta) {
      this.misses++;
      return false;
    }
    this.phase = this.rule.pack ? 'won' : 'answer';
    return true;
  }
  choose(answer) {
    if (this.phase !== 'answer' || !this.rule.choices.includes(answer)) return false;
    this.attempt = answer;
    if (answer !== this.rule.answer) {
      this.misses++;
      return false;
    }
    this.phase = 'won';
    return true;
  }
  // Exactly the things to count on the second step. For zero there are no
  // remaining objects. For a complement, the starters must not be counted.
  counted() {
    return spots(this.slots).filter(
      (p) => p.id !== null && (this.rule.ten || p.r === 0) && (!this.rule.fill || !this.fixed(p.id))
    );
  }
  help() {
    if (this.phase === 'move') {
      if (!this.delta) return '「できた」を おしてみよう';
      return this.delta > 0 ? 'あと ' + this.delta + 'こ いれよう' : 'あと ' + -this.delta + 'こ だそう';
    }
    if (!this.count()) return 'からっぽは 0こだよ';
    if (this.rule.ten) return '10と はこの かずを たそう';
    if (this.rule.fill) return 'あかい りんごを かぞえよう';
    return 'かごの なかを かぞえよう';
  }
  get result() {
    const { ten, n, change, pack, sum, fill, take } = this.rule;
    if (ten) return '10と ' + (n - change) + 'で ' + sum + 'こ！';
    if (pack) return 'ぴったり！ ありがとう！';
    if (fill) return change + 'こ いれたね！';
    if (take) return 'のこりは ' + sum + 'こだね！';
    return 'あわせて ' + sum + 'こだね！';
  }
}
