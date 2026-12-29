import { readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseFilter, plainTierItems } from '../core/filter';
import { basesFromFilter } from '../core/pricing/base-value-lists';
import type { BaseCheck } from '../core/pricing/base-values';

/** The S tier of the loot filter the game uses, as Map history watches for it. */
export interface FilterTier {
  /** The filter's name, without ".filter". */
  name: string;
  items: string[];
  /** Changes when the filter is saved or another one is picked. */
  stamp: string;
}

/** The white bases the filter calls valuable, for the Valuable bases page. */
export interface FilterBases {
  name: string;
  checks: BaseCheck[];
}

/**
 * Reads the S tier of the loot filter picked in the game's options (the
 * same filter /reloaditemfilter reloads), again only when the file changes.
 */
export class LootFilterTier {
  private cached?: { path: string; mtimeMs: number; tier: FilterTier };

  constructor(
    /** The picked filter's file name ("My filter.filter"), or undefined. */
    private readonly picked: () => string | undefined,
    /** The folder the game reads filters from. */
    private readonly folder: () => string,
  ) {}

  // Subscriptions are cached without an extension under OnlineFilters.
  // Resolve them read-only. Never send these files to the filter editor.
  private resolve(file: string) {
    const leaf = basename(file);
    if (!leaf || leaf === '.' || leaf === '..' || leaf.includes(':')) return;
    const root = this.folder();
    const online = join(root, 'OnlineFilters', leaf);
    const local = join(root, leaf);
    for (const path of /\.filter$/i.test(leaf) ? [local] : [online, local]) {
      try {
        const stat = statSync(path);
        if (stat.isFile()) return { path, mtimeMs: stat.mtimeMs, online: path === online };
      } catch { /* try the next location */ }
    }
  }

  read(): FilterTier | { problem: string } {
    const file = this.picked();
    if (!file) return { problem: 'No loot filter is picked in the game.' };
    const source = this.resolve(file);
    let name = basename(file).replace(/\.filter$/i, '');
    if (!source) return { problem: `${name} was not found.` };
    const { path, mtimeMs } = source;
    if (this.cached?.path === path && this.cached.mtimeMs === mtimeMs) return this.cached.tier;
    try {
      const text = readFileSync(path, 'utf8');
      const header = text.slice(0, 4096);
      if (source.online) name = /^#\s*TYPE:[ \t]*(.+)$/im.exec(header)?.[1]?.trim()
        || /^#name:[ \t]*(.+)$/im.exec(header)?.[1]?.trim() || name;
      const items = plainTierItems(parseFilter(text), 's');
      const tier = { name, items, stamp: `${path}|${mtimeMs}` };
      this.cached = { path, mtimeMs, tier };
      return tier;
    } catch (err) {
      return { problem: `${name} couldn't be read (${err instanceof Error ? err.message : String(err)}).` };
    }
  }

  /** The filter's valuable white bases. Read when the page opens, so nothing is kept. */
  readBases(): FilterBases | { problem: string } {
    const file = this.picked();
    if (!file) return { problem: 'No loot filter is picked in the game.' };
    const name = basename(file).replace(/\.filter$/i, '');
    try {
      const source = this.resolve(file);
      if (!source) return { problem: `${name} was not found.` };
      return { name, checks: basesFromFilter(parseFilter(readFileSync(source.path, 'utf8'))) };
    } catch (err) {
      return { problem: `${name} couldn't be read (${err instanceof Error ? err.message : String(err)}).` };
    }
  }
}

export function isFilterTier(value: FilterTier | { problem: string }): value is FilterTier {
  return 'items' in value;
}
