import { parseAboutFields } from '../characterProfiles';

const API = 'https://graphql.anilist.co';

export interface CharBio {
  jp: string;
  sections: [string, string][];
  fields: Record<string, string>;
  nicknames: string[];
}

interface ACharacter {
  name: { native: string | null; alternative: string[] | null };
  description: string | null;
}

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`AniList ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error('AniList error');
  return json.data as T;
}

/** AniList markdown → plain prose: drop spoiler/markup, keep paragraphs. */
function cleanDescription(d: string): string {
  return d
    .replace(/~!.*?!~/gs, '') // hide spoilers
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*|__|\*|_/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links → text
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const bioCache = new Map<number, CharBio>();

/** Fetch a character's wiki text (by AniList character id) on demand. */
export async function fetchCharacterBio(anilistId: number): Promise<CharBio> {
  const hit = bioCache.get(anilistId);
  if (hit) return hit;

  const data = await gql<{ Character: ACharacter }>(
    `query($id:Int){ Character(id:$id){ name{ native alternative } description } }`,
    { id: anilistId },
  );
  const c = data.Character;
  const raw = c.description || '';
  const fields = parseAboutFields(cleanDescription(raw).replace(/\n/g, '\n')); // "Key: value" lines
  const prose = cleanDescription(raw)
    .split(/\r?\n/)
    .filter((l) => !/^\s*[A-Za-z][A-Za-z /]{1,24}:\s*.+$/.test(l))
    .join('\n')
    .trim();
  const sections: [string, string][] = prose
    ? prose
        .split(/\n{2,}/)
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 4)
        .map((p, i) => [i === 0 ? 'ภาพรวม · ABOUT' : `เพิ่มเติม ${i}`, p] as [string, string])
    : [['ภาพรวม · ABOUT', 'ยังไม่มีข้อมูลประวัติสำหรับตัวละครนี้']];

  const out: CharBio = { jp: c.name.native || '', sections, fields, nicknames: c.name.alternative || [] };
  bioCache.set(anilistId, out);
  return out;
}
