import { useSyncExternalStore } from 'react';

export type ScriptTab = 'en' | 'hiragana' | 'katakana' | 'zh' | 'ko' | 'de' | 'fr';

const VALID_SCRIPT_TABS: readonly ScriptTab[] = [
  'en',
  'hiragana',
  'katakana',
  'zh',
  'ko',
  'de',
  'fr',
];

function isScriptTab(v: string | undefined): v is ScriptTab {
  return typeof v === 'string' && (VALID_SCRIPT_TABS as readonly string[]).includes(v);
}

export type Route =
  | { name: 'welcome' }
  | { name: 'today' }
  | { name: 'roadmap' }
  | { name: 'lesson'; id: string }
  | { name: 'scripts'; tab?: ScriptTab }
  | { name: 'translate'; text?: string }
  | { name: 'review' }
  | { name: 'exambank' }
  | { name: 'desktop' };

export function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  switch (parts[0]) {
    case 'gioi-thieu':
      return { name: 'welcome' };
    case 'lo-trinh':
      return { name: 'roadmap' };
    case 'bai':
      return parts[1] ? { name: 'lesson', id: decodeURIComponent(parts[1]) } : { name: 'roadmap' };
    case 'am-va-chu': {
      const tab = parts[1];
      return { name: 'scripts', tab: isScriptTab(tab) ? tab : undefined };
    }
    case 'dich':
      return { name: 'translate', text: params.get('q') ?? undefined };
    case 'on-tap':
      return { name: 'review' };
    case 'kho-de':
      return { name: 'exambank' };
    case 'ung-dung':
      return { name: 'desktop' };
    default:
      return { name: 'today' };
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'welcome':
      return '#/gioi-thieu';
    case 'today':
      return '#/';
    case 'roadmap':
      return '#/lo-trinh';
    case 'lesson':
      return `#/bai/${encodeURIComponent(route.id)}`;
    case 'scripts':
      return route.tab ? `#/am-va-chu/${route.tab}` : '#/am-va-chu';
    case 'translate':
      return route.text ? `#/dich?q=${encodeURIComponent(route.text)}` : '#/dich';
    case 'review':
      return '#/on-tap';
    case 'exambank':
      return '#/kho-de';
    case 'desktop':
      return '#/ung-dung';
  }
}

export const navigate = (route: Route) => {
  window.location.hash = href(route);
};

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};
const getHash = () => window.location.hash;

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  return parse(hash);
}
