import type { OcrLine } from '../mods/reveal';
/** Traditional item names from ExileAppraiser (assets/zh-items-LICENSE.txt).
 * Keep market keys English. Match whole labels only: an unknown longer name
 * must never turn into an expensive substring. */
import items from './zh-items.json';

const names = new Map<string, string>();
const labels = new Map<string, string>();
const fold = new Map<string, string>();
for (const {tw, cn} of items) {
  if (tw.length === cn.length) [...tw].forEach((c,i) => { if (cn[i] && cn[i] !== c) fold.set(c,cn[i]!); });
}
function key(text: string): string {
  return [...text.normalize('NFKC').replace(/[\s·・，,。'’「」【】()\-]/gu,'')].map(c => fold.get(c) ?? c).join('');
}
for (const {tw,en} of items) {
  const k = key(tw);
  names.set(k, names.has(k) && names.get(k) !== en ? '' : en);
  labels.set(en, tw);
}
// Reproducible errors with Windows zh-Hans OCR on Microsoft JhengHei.
// Exact aliases only; never infer the expensive "Perfect" tier from a partial word.
names.set(key('宗咼石'), 'Exalted Orb');

export function marketName(raw: string): string {
  return names.get(key(raw)) || raw;
}

export function displayDrop(en: string): string {
  const tw = labels.get(en);
  return tw ? tw + ' · ' + en : en;
}

export function mapLabels(lines: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of lines) {
    if (!/\p{Script=Han}/u.test(raw)) { out.push(raw); continue; }
    const s = key(raw);
    // Preserve the panel signal so adjacent OCR frames can use it too.
    if (/^(物品欄|物品栏|物品欄位|物品栏位|物品背包|背包|倉庫|仓库|公會倉庫|公会仓库|儲物箱|储物箱|外觀商城|外观商城|交易)(?:[A-Za-z]|[：:]?\d+\/\d+)?$/u.test(raw.normalize('NFKC').replace(/[\s「」【】()\[\]]/gu,''))) return ['INVENTORY'];
    if (/^(物品栏|物品欄|背包|仓库|倉庫|储物箱|儲物箱|交易|仪式奖励|儀式獎勵|祭祀奖励|祭祀獎勵|祭祀恩典|祭祀獎賞|貢品|贡品)$/.test(s)) return [];
    if (/^(堆叠|堆疊|最大堆疊|最大堆叠|堆疊數量|堆叠数量|物品類別|物品类别|物品等級|物品等级|物品等級|物品需求|需求等级|需求等級|右键|右鍵|点击右键|點擊右鍵|點選右鍵|按下右鍵|按下右键)/.test(s)) { out.push('STACK SIZE:'); continue; }
    if (/[:：]/.test(raw)) { out.push(''); continue; }
    const label = s.replace(/^([1-9]\d{0,3})[×xX]/u,'').replace(/[×xX]([1-9]\d{0,3})$/u,'');
    const en = names.get(label);
    const stack = /^(\d+)[×xX]|[×xX](\d+)$/.exec(s);
    const n = Number(stack?.[1] ?? stack?.[2] ?? 1);
    const prefix = n > 1 && n <= 1000 ? n + 'X ' : '';
    out.push(en ? prefix + en.toUpperCase() : '');
  }
  return out;
}

// Windows OCR can combine adjacent ground labels into one line.
// Only split across a spatial gap when every part is a known label.
export function groundLabels(line: OcrLine): string[] {
  const { text, words } = line;
  if (!words || words.length < 2 || !/\p{Script=Han}/u.test(text) || /[:：]/.test(text)) return [text];
  const groups: string[] = [];
  let current = '';
  for (let i=0; i<words.length; i++) {
    const word = words[i]!;
    const prev = words[i-1];
    if (prev && word.x - prev.x - prev.width > Math.max(prev.height, word.height) * 0.9) {
      groups.push(current);
      current = '';
    }
    current += word.text;
  }
  groups.push(current);
  if (groups.length < 2 || key(groups.join('')) !== key(text)) return [text];
  const mapped = mapLabels(groups);
  return mapped.length === groups.length && mapped.every((v,i) => v && /\p{Script=Han}/u.test(groups[i]!)) ? groups : [text];
}
