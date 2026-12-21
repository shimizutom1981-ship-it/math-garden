import { Order, allTasks } from './orders.js';
// Short display text doubles as the lookup key. Spoken Japanese lives in
// scripts/orchard-lines.json and is only needed when rebuilding the audio.
export const say = {
  show: '1こ うつしてみるね',
  yours: 'つぎは きみの ばん！',
  fixed: 'あかい りんごを うごかそう',
  ready: '「できた」を おしてみよう',
  full: 'そこは いっぱいだよ',
  empty: 'からっぽは 0こだよ',
  done: 'ありがとう！ ぜんぶ できたね！',
  retry: 'いっしょに かぞえよう',
  count: 'かごの なかを かぞえよう',
  fill: 'あかい りんごを かぞえよう',
  ten: '10と はこの かずを たそう',
};
// A child gets the same take when replaying a question. On the next order
// the shopkeeper can ask it differently. The rule and its answer never change.
const takes = new Map([
  ['まず かごを 10こに しよう', ['かごに 10こ そろえてね', '10こに できるかな？']],
  ['かごと はこで なんこ？', ['ぜんぶで なんこ？', 'かごと はこを あわせたら？']],
  ['ぴったり！ ありがとう！', ['わあ、ぴったりだね！']],
  ['のこりは なんこ？', ['かごに なんこ のこった？', 'のこったのは なんこ？']],
  ['あわせて なんこ？', ['かごの りんごは なんこ？']],
]);
export function voiceKey(label, round) {
  return takes.get(label)?.[round - 1] ?? label;
}
export const numberVoice = (n) => n + 'こ';
export function lines() {
  const set = new Set(Object.values(say));
  for (const options of takes.values()) for (const cue of options) set.add(cue);
  for (let i = 0; i <= 16; i++) set.add(numberVoice(i));
  for (const rule of allTasks) {
    const order = new Order(rule);
    [rule.title, rule.hint, rule.question, order.result].filter(Boolean).forEach((s) => set.add(s));
    for (let n = rule.take ? 0 : rule.start; n <= Math.min(rule.size[0], rule.stock + rule.start); n++) {
      const d = rule.target - n;
      if (d) set.add('あと ' + Math.abs(d) + 'こ ' + (d > 0 ? 'いれよう' : 'だそう'));
    }
  }
  return [...set];
}
