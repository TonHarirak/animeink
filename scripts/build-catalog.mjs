// Pre-builds a static catalog (public/catalog.json) from the AniList GraphQL API.
// Jikan (MyAnimeList's unofficial API) was discontinued in Oct 2026, so this is
// now the data source. Anime are keyed by their MAL id (AniList exposes `idMal`),
// so the series-based groupings in src/characterGroups.ts keep working.
//
//   npm run build:catalog        # rebuild (also picks up new seasonal anime)
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const API = 'https://graphql.anilist.co';
const TOP_LIMIT = 14;
const SEASON_LIMIT = 8;
const CHARS_PER_ANIME = 300; // cap kept per series (AniList lists up to ~500)
const CURATED_IDS = [
  // core series (groups/lore depend on these)
  1604, 20, 269, 21, 40748, 31964, // KHR, Naruto, Bleach, One Piece, JJK, MHA
  // popular additions
  44511, // Chainsaw Man
  50265, // Spy x Family
  52034, // Oshi no Ko
  37521, // Vinland Saga
  32182, // Mob Psycho 100
  31240, // Re:Zero
  1575,  // Code Geass
  33352, // Violet Evergarden
  30276, // One Punch Man
  20583, // Haikyu!!
  38691, // Dr. Stone
  49596, // Blue Lock
  22319, // Tokyo Ghoul
  10087, // Fate/Zero
  // kept from earlier seasonal set (would otherwise drop out when the season rolls over)
  61469, // Steel Ball Run (JoJo Part 7)
  61323, // Blue Box Season 2
  54250, // Made in Abyss: Mezameru Shinpi
  50668, // Witch on the Holy Night
  53913, // Reincarnated as a Sword Season 2
];
// Some anime entries link only a slice of the cast (e.g. REBORN! has 86, but its
// manga has the full 122 incl. the Shimon Family). Characters share one AniList
// id across media, so we merge the manga's cast in and dedupe. Keyed anime idMal → manga AniList id.
const MANGA_MERGE = { 1604: 30047 }; // KHR anime → KHR manga (adds Shimon Family, Primo guardians, etc.)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gql(query, variables = {}) {
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try {
      res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(25000),
      });
    } catch (e) {
      if (attempt === 3) throw new Error(`network: ${e.message}`);
      await sleep(2000);
      continue;
    }
    if (res.status === 429) {
      const wait = Number(res.headers.get('retry-after') || 3) * 1000;
      await sleep(wait + 500);
      continue;
    }
    const json = await res.json();
    if (json.errors) throw new Error('AniList: ' + JSON.stringify(json.errors).slice(0, 200));
    return json.data;
  }
  throw new Error('AniList: too many retries');
}

const stripHtml = (s) =>
  (s || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/~!|!~/g, '') // AniList spoiler markers
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const formatMembers = (n) =>
  !n ? '—' : n >= 1_000_000 ? (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1_000 ? Math.round(n / 1_000) + 'K' : String(n);
const statusTH = (s) =>
  s === 'RELEASING' ? 'กำลังฉาย' : s === 'FINISHED' ? 'จบแล้ว' : s === 'NOT_YET_RELEASED' ? 'ยังไม่ฉาย' : s === 'HIATUS' ? 'พักฉาย' : s || '—';
const typeMap = { TV: 'TV', TV_SHORT: 'TV', MOVIE: 'Movie', SPECIAL: 'Special', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Music' };
const roleTH = (r) => (r === 'MAIN' ? 'ตัวเอก' : 'สมทบ');

function currentSeason() {
  const d = new Date();
  const m = d.getMonth(); // 0-11
  const season = m <= 2 ? 'WINTER' : m <= 5 ? 'SPRING' : m <= 8 ? 'SUMMER' : 'FALL';
  return { season, year: d.getFullYear() };
}

function mapAnime(m, fallbackRank) {
  const synopsis = stripHtml(m.description) || 'ไม่มีเรื่องย่อ';
  return {
    id: m.idMal,
    en: m.title.english || m.title.romaji,
    reading: m.title.romaji,
    jp: m.title.native || '',
    year: m.seasonYear || m.startDate?.year || 0,
    type: typeMap[m.format] || 'TV',
    eps: m.episodes || 0,
    score: m.averageScore ? Math.round(m.averageScore) / 10 : 0,
    rank: fallbackRank,
    members: formatMembers(m.favourites),
    status: statusTH(m.status),
    studio: m.studios?.nodes?.[0]?.name || '—',
    genres: (m.genres || []).slice(0, 4),
    h: m.idMal % 360,
    synopsis,
    short: synopsis.length > 70 ? synopsis.slice(0, 70) + '…' : synopsis,
    image: m.coverImage?.large,
  };
}

const MEDIA_FIELDS = `
  idMal title{romaji english native} coverImage{large} format episodes seasonYear
  startDate{year} averageScore favourites status genres studios(isMain:true){nodes{name}} description`;

async function fetchMediaIdMals(query) {
  const data = await gql(query);
  return data.Page.media.map((m) => m.idMal).filter(Boolean);
}

// Fetch characters of an extra media (e.g. the manga) by AniList id. Uses ROLE
// sort because FAVOURITES_DESC silently drops characters with 0 favourites.
async function fetchExtraChars(aniListId, cap) {
  const edges = [];
  let hasNext = true;
  let page = 1;
  while (hasNext && edges.length < cap) {
    const d = await gql(
      `query($id:Int,$p:Int){ Media(id:$id){ characters(sort:ROLE,perPage:25,page:$p){
        pageInfo{hasNextPage} edges{ role node{ id name{full native} image{large} favourites } } } } }`,
      { id: aniListId, p: page },
    );
    edges.push(...(d.Media?.characters?.edges || []));
    hasNext = d.Media?.characters?.pageInfo?.hasNextPage;
    page += 1;
    if (hasNext) await sleep(700);
  }
  return edges;
}

async function fetchSeries(idMal, rank) {
  // page 1: media info + first 25 characters
  const first = await gql(
    `query($idMal:Int,$p:Int){ Media(idMal:$idMal,type:ANIME){ ${MEDIA_FIELDS}
      characters(sort:FAVOURITES_DESC,perPage:25,page:$p){ pageInfo{hasNextPage}
        edges{ role node{ id name{full native} image{large} favourites } } } } }`,
    { idMal, p: 1 },
  );
  const m = first.Media;
  if (!m) return null;
  const anime = mapAnime(m, rank);

  const edges = [...m.characters.edges];
  let hasNext = m.characters.pageInfo.hasNextPage;
  let page = 1;
  while (hasNext && edges.length < CHARS_PER_ANIME) {
    page += 1;
    await sleep(700);
    const next = await gql(
      `query($idMal:Int,$p:Int){ Media(idMal:$idMal,type:ANIME){ characters(sort:FAVOURITES_DESC,perPage:25,page:$p){
        pageInfo{hasNextPage} edges{ role node{ id name{full native} image{large} favourites } } } } }`,
      { idMal, p: page },
    );
    edges.push(...next.Media.characters.edges);
    hasNext = next.Media.characters.pageInfo.hasNextPage;
  }

  // Merge the manga's fuller cast for curated series that need it.
  const mangaId = MANGA_MERGE[idMal];
  if (mangaId) {
    await sleep(700);
    try {
      edges.push(...(await fetchExtraChars(mangaId, CHARS_PER_ANIME)));
    } catch (e) {
      console.log(`   ⚠ manga merge ${mangaId}: ${e.message}`);
    }
  }

  const seen = new Set();
  const characters = edges
    .filter((e) => e.node && !seen.has(e.node.id) && seen.add(e.node.id))
    .slice(0, CHARS_PER_ANIME)
    .map((e) => ({
      id: e.node.id,
      name: e.node.name.full,
      jp: e.node.name.native || '',
      animeId: idMal,
      role: roleTH(e.role),
      h: e.node.id % 360,
      info: [['บทบาท', roleTH(e.role)]],
      quote: '',
      sections: [],
      image: e.node.image?.large,
      favorites: e.node.favourites || 0,
    }));
  return { anime, characters };
}

async function build() {
  const { season, year } = currentSeason();
  console.log(`→ top ${TOP_LIMIT} + season ${season} ${year} …`);
  const topIds = await fetchMediaIdMals(
    `{ Page(perPage:${TOP_LIMIT}){ media(type:ANIME, sort:FAVOURITES_DESC){ idMal } } }`,
  );
  await sleep(700);
  let seasonIds = [];
  try {
    seasonIds = await fetchMediaIdMals(
      `{ Page(perPage:${SEASON_LIMIT}){ media(type:ANIME, season:${season}, seasonYear:${year}, sort:POPULARITY_DESC){ idMal } } }`,
    );
  } catch { /* optional */ }

  const ids = [...new Set([...topIds, ...seasonIds, ...CURATED_IDS])].filter(Boolean);
  console.log(`→ ${ids.length} series, fetching characters (cap ${CHARS_PER_ANIME}) …`);

  const anime = [];
  const characters = [];
  let rank = 1;
  for (const id of ids) {
    await sleep(700);
    try {
      const s = await fetchSeries(id, rank++);
      if (!s) { console.log(`   ⚠ ${id} not found`); continue; }
      anime.push(s.anime);
      characters.push(...s.characters);
      console.log(`   ✓ ${s.anime.en} (${s.characters.length} chars)`);
    } catch (e) {
      console.log(`   ⚠ ${id}: ${e.message}`);
    }
  }

  const seasonalSet = new Set(seasonIds);
  const seasonal = anime.filter((a) => seasonalSet.has(a.id));
  const catalog = { anime, characters, seasonal, source: 'anilist', builtAt: new Date().toISOString() };

  const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
  await mkdir(outDir, { recursive: true });
  const outFile = join(outDir, 'catalog.json');
  await writeFile(outFile, JSON.stringify(catalog));
  console.log(`\n✅ Wrote ${outFile}`);
  console.log(`   ${anime.length} anime · ${characters.length} characters · ${seasonal.length} seasonal`);
}

build().catch((err) => {
  console.error('\n❌ Build failed:', err.message);
  process.exit(1);
});
