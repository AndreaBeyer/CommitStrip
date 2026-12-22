export type Language = 'fr' | 'en';
export type StripImage = { uri: string; width: number; height: number };
export type Strip = { id: number; title: string; date: string; link: string; images: StripImage[] };

const HOST = 'https://www.commitstrip.com';
const entities: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…',
  rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—',
  eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', ccedil: 'ç', ouml: 'ö',
};

export function decodeHtml(value: string) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (original, entity: string) => {
    const n = entity.startsWith('#x') ? parseInt(entity.slice(2), 16)
      : entity.startsWith('#') ? parseInt(entity.slice(1), 10) : null;
    if (n !== null) return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : original;
    return entities[entity.toLowerCase()] ?? original;
  });
}

function officialUrl(value: string): URL | null {
  try {
    const url = new URL(decodeHtml(value), HOST);
    if (!['commitstrip.com', 'www.commitstrip.com'].includes(url.hostname.toLowerCase())) return null;
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    url.protocol = 'https:';
    return url;
  } catch { return null; }
}

function attribute(tag: string, key: string): string {
  const pattern = new RegExp('(?:^|\\s)' + key + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
  const match = pattern.exec(tag);
  return match ? decodeHtml(match[1] ?? match[2] ?? match[3] ?? '') : '';
}

export function parseStrip(value: unknown, lang: Language): Strip | null {
  if (!value || typeof value !== 'object') return null;
  const post = value as { id?: number; link?: string; title?: { rendered?: string }; date?: string; content?: { rendered?: string } };
  if (!Number.isInteger(post.id) || typeof post.link !== 'string' || typeof post.content?.rendered !== 'string') return null;
  const source = officialUrl(post.link);
  if (!source || !/^\/(?:fr\/|en\/)?\d{4}\/\d{2}\/\d{2}\//.test(source.pathname)) return null;
  source.pathname = '/' + lang + source.pathname.replace(/^\/(?:fr|en)(?=\/)/, '');
  const images: StripImage[] = [];
  for (const tag of post.content.rendered.match(/<img\b[^>]*>/gi) ?? []) {
    const raw = attribute(tag, 'data-src') || attribute(tag, 'src');
    const url = officialUrl(raw);
    if (!url || !url.pathname.startsWith('/wp-content/uploads/') || images.some(x => x.uri === url.href)) continue;
    const width = Number(attribute(tag, 'width')), height = Number(attribute(tag, 'height'));
    if ((width > 0 && width < 220) || (height > 0 && height < 180)) continue;
    // Keep originals and declared aspect ratios. No cropping or copying the comic.
    images.push({uri: url.href, width: width > 0 ? width : 650, height: height > 0 ? height : 750});
  }
  if (!images.length) return null;
  return {id: post.id as number, title: decodeHtml((post.title?.rendered ?? '').replace(/<[^>]*>/g, '')) || 'CommitStrip',
    date: typeof post.date === 'string' ? post.date.slice(0, 10) : '', link: source.href, images};
}

type GetPage = (lang: Language, page: number, signal?: AbortSignal) => Promise<{ total: number; posts: unknown[] }>;

export async function fetchPage(lang: Language, page: number, signal?: AbortSignal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel, {once:true});
  const timer = setTimeout(cancel, 12000);
  try {
    const url = HOST + '/' + lang + '/wp-json/wp/v2/posts?per_page=1&page=' + page + '&_fields=id,title,link,content,date';
    const response = await fetch(url, { signal: controller.signal, headers: {Accept: 'application/json'} });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const total = Number(response.headers.get('X-WP-Total'));
    const posts = await response.json();
    if (!Number.isSafeInteger(total) || total < 1 || !Array.isArray(posts)) throw new Error('Invalid archive response');
    return {total, posts};
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', cancel); }
}

export function createStripReader(getPage: GetPage = fetchPage, random: () => number = Math.random) {
  const counts = new Map<Language, number>();
  return async (lang: Language, recent: readonly number[] = [], signal?: AbortSignal): Promise<Strip> => {
    if (!counts.has(lang)) {
      const first = await getPage(lang, 1, signal);
      counts.set(lang, first.total);
    }
    const tried = new Set<number>();
    for (let attempt = 0; attempt < 12; attempt++) {
      if (signal?.aborted) throw new Error('Cancelled');
      const count = counts.get(lang)!;
      let page = 1 + Math.min(count - 1, Math.max(0, Math.floor(random() * count)));
      for (let steps = 0; tried.has(page) && steps < count; steps++) page = page % count + 1;
      if (tried.has(page)) break;
      tried.add(page);
      const result = await getPage(lang, page, signal);
      counts.set(lang, result.total);
      const strip = parseStrip(result.posts[0], lang);
      if (strip && !recent.slice(0, Math.max(1, count - 1)).includes(strip.id)) return strip;
    }
    throw new Error('No new strip found');
  };
}

export const randomStrip = createStripReader();
