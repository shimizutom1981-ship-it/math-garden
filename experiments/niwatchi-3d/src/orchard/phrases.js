import { Order, allTasks } from './orders.js';
// The browser uses the same text for visible prompts and the cue index.
// Keep the few non-literal utterances here so the script can read them too.
export const say = {
  show: '1こ うつしてみるね',
  yours: 'つぎは きみの ばん！',
  more: 'もう いちど みてみよう',
  fixed: 'あかい りんごを うごかそう',
  ready: '「できた」を おしてみよう',
  full: 'そこは いっぱいだよ',
  empty: 'からっぽは 0こだよ',
  welcome: 'いっしょに やってみよう！',
  done: 'ありがとう！ ぜんぶ できたね！',
  retry: 'いっしょに かぞえよう',
  count: 'かごの なかを かぞえよう',
  fill: 'あかい りんごを かぞえよう',
  ten: '10と はこの かずを たそう',
  right: 'ぴったり！ ありがとう！',
};
export const numberVoice = (n) => n + 'こ';
export function lines() {
  const set = new Set(Object.values(say));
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
