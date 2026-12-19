import { useEffect, useMemo, useState } from 'react';
import { coverBg } from '../data';
import { fetchCharacterBio, type CharBio } from '../api/anilist';
import { buildProfileRows, bioOverrideFor } from '../characterProfiles';
import { affiliationOf, groupsFor } from '../characterGroups';
import type { Store } from '../store';
import type { Character as Char } from '../types';

function CharCard({ c, onClick }: { c: Char; onClick: () => void }) {
  return (
    <div className="hv-card" onClick={onClick}
      style={{ cursor: 'pointer', background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '4px 4px 0 #15130e' }}>
      <div style={{ position: 'relative', height: 150, background: coverBg(c), overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.18) 1px,transparent 1px) 0 0/6px 6px' }} />
        {!!c.favorites && (
          <div style={{ position: 'absolute', top: 0, right: 0, background: '#15130e', color: '#efebe0', fontSize: 10, fontWeight: 700, padding: '2px 6px' }}>♥ {c.favorites.toLocaleString()}</div>
        )}
      </div>
      <div style={{ padding: '7px 8px', textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 12, lineHeight: 1.2 }}>{c.name}</div>
        <div style={{ fontSize: 10, color: '#d83a2b', fontWeight: 700, marginTop: 2 }}>{c.role}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Landing: popular characters + pick a series                        */
/* ------------------------------------------------------------------ */
function Landing({ s }: { s: Store }) {
  const withChars = useMemo(
    () => s.anime.filter((a) => s.characters.some((c) => c.animeId === a.id)),
    [s.anime, s.characters],
  );
  const popular = useMemo(() => {
    const seen = new Set<number>();
    return [...s.characters]
      .sort((a, b) => (b.favorites || 0) - (a.favorites || 0))
      .filter((c) => (seen.has(c.id) ? false : seen.add(c.id)))
      .slice(0, 12);
  }, [s.characters]);

  return (
    <div className="slidein">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <h2 style={{ fontFamily: "'Anton'", fontSize: 30 }}>ตัวละคร <span style={{ color: '#d83a2b' }}>CHARACTERS</span></h2>
        <div className="rhide" style={{ flex: 1, height: 4, background: 'repeating-linear-gradient(90deg,#15130e 0 9px,transparent 9px 14px)' }} />
      </div>

      <div style={{ fontFamily: "'Anton'", fontSize: 18, marginBottom: 10 }}>ยอดนิยม <span style={{ color: '#d83a2b' }}>POPULAR</span></div>
      <div className="rgrid-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, marginBottom: 28 }}>
        {popular.map((c, i) => <CharCard key={`p-${c.id}-${i}`} c={c} onClick={() => s.openChar(c.id)} />)}
      </div>

      <div style={{ fontFamily: "'Anton'", fontSize: 18, marginBottom: 10 }}>เลือกเรื่อง <span style={{ color: '#d83a2b' }}>BY SERIES</span></div>
      <div className="rgrid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
        {withChars.map((a) => (
          <div key={a.id} className="hv-row" onClick={() => s.selectCharAnime(a.id)}
            style={{ cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'center', background: 'var(--paper)', color: 'var(--text)', border: '3px solid #15130e', padding: 8 }}>
            <div style={{ width: 40, height: 54, flex: 'none', background: coverBg(a), border: '2px solid #15130e' }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.15 }}>{a.en}</div>
              <div style={{ fontSize: 10, color: '#8c8678', marginTop: 2 }}>{s.characters.filter((c) => c.animeId === a.id).length} ตัวละคร →</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Series: one anime's full cast, organised into groups               */
/* ------------------------------------------------------------------ */
const SECTION_LIMIT = 18; // cards shown before "ดูทั้งหมด"

function SectionBlock({ title, chars, onOpen }: { title: string; chars: Char[]; onOpen: (id: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? chars : chars.slice(0, SECTION_LIMIT);
  const hidden = chars.length - shown.length;
  return (
    <div style={{ marginBottom: 22, background: 'var(--paper)', border: '4px solid #15130e', boxShadow: '6px 6px 0 #15130e' }}>
      <div style={{ background: '#15130e', color: '#efebe0', fontFamily: "'Anton'", fontSize: 17, padding: '8px 16px', letterSpacing: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{title}</span><span style={{ fontSize: 12, color: '#8c8678' }}>{chars.length}</span>
      </div>
      <div className="rgrid-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, padding: 14 }}>
        {shown.map((c, i) => <CharCard key={`${c.id}-${i}`} c={c} onClick={() => onOpen(c.id)} />)}
      </div>
      {chars.length > SECTION_LIMIT && (
        <div style={{ padding: '0 14px 14px', textAlign: 'center' }}>
          <button className="hv-outline" onClick={() => setExpanded((v) => !v)}
            style={{ background: 'none', border: '2px solid #15130e', fontFamily: "'Anton'", fontSize: 13, padding: '7px 16px', cursor: 'pointer', color: 'var(--text)' }}>
            {expanded ? '▲ ย่อ' : `▼ ดูทั้งหมด (+${hidden})`}
          </button>
        </div>
      )}
    </div>
  );
}

function Series({ s }: { s: Store }) {
  const anime = s.anime.find((a) => a.id === s.charAnimeId) ?? s.anime[0];
  const sections = useMemo(() => groupsFor(s.charAnimeId, s.characters), [s.charAnimeId, s.characters]);
  const total = sections.reduce((n, g) => n + g.chars.length, 0);

  return (
    <div className="slidein">
      <button className="hv-outline" onClick={s.openCharBrowse}
        style={{ background: 'none', border: '2px solid #15130e', fontWeight: 700, fontSize: 12, padding: '6px 12px', cursor: 'pointer', marginBottom: 16, color: 'var(--text)' }}>← ตัวละครทั้งหมด</button>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 22, background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '5px 5px 0 #d83a2b', padding: 14 }}>
        <div style={{ width: 70, height: 96, flex: 'none', background: coverBg(anime), border: '3px solid #15130e' }} />
        <div>
          <div style={{ fontFamily: "'Zen Kaku Gothic New'", fontWeight: 900, color: '#d83a2b', fontSize: 15 }}>{anime.jp}</div>
          <h1 className="rh1" style={{ fontFamily: "'Anton'", fontSize: 34, lineHeight: '.95' }}>{anime.en}</h1>
          <div style={{ fontSize: 12, color: '#8c8678', fontWeight: 600, marginTop: 4 }}>ตัวละคร {total} ตัว · {sections.length} กลุ่ม · จากอนิเมะ & มังงะ</div>
        </div>
      </div>

      {sections.map((g) => (
        <SectionBlock key={g.title} title={g.title} chars={g.chars} onOpen={s.openChar} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Detail: full wiki page with the enriched profile card              */
/* ------------------------------------------------------------------ */
function Detail({ s }: { s: Store }) {
  const sc = s.characters.find((c) => c.id === s.charId) ?? s.characters[0];
  const anime = s.anime.find((a) => a.id === sc.animeId) ?? s.anime[0];
  const authored = sc.sections.length > 0;
  const bioOv = useMemo(() => bioOverrideFor(sc), [sc]); // hand-written Thai bio, if any

  const [bio, setBio] = useState<CharBio | null>(null);
  const [loadingBio, setLoadingBio] = useState(false);

  useEffect(() => {
    setBio(null);
    if (authored || bioOv) return; // a local bio wins — no need to hit AniList
    let alive = true;
    setLoadingBio(true);
    fetchCharacterBio(sc.id)
      .then((b) => alive && setBio(b))
      .catch(() => alive && setBio({ jp: '', sections: [['ภาพรวม · ABOUT', 'โหลดข้อมูลตัวละครไม่สำเร็จ']], fields: {}, nicknames: [] }))
      .finally(() => alive && setLoadingBio(false));
    return () => { alive = false; };
  }, [sc.id, authored, bioOv]);

  const sections = authored ? sc.sections : bioOv ?? bio?.sections ?? [];
  const jp = sc.jp || bio?.jp || '';
  const profile: [string, string][] = authored
    ? [...sc.info, ['จากเรื่อง', anime.en]]
    : buildProfileRows(sc, anime.en, bio?.fields, bio?.nicknames, affiliationOf(sc.animeId, sc));

  return (
    <div className="slidein">
      <button className="hv-outline" onClick={() => s.selectCharAnime(anime.id)}
        style={{ background: 'none', border: '2px solid #15130e', fontWeight: 700, fontSize: 12, padding: '6px 12px', cursor: 'pointer', marginBottom: 12, color: 'var(--text)' }}>← ย้อนกลับ</button>

      <div style={{ fontSize: 12, color: '#8c8678', fontWeight: 600, marginBottom: 14 }}>
        <span onClick={s.openCharBrowse} style={{ cursor: 'pointer' }}>ตัวละคร</span>
        {' › '}
        <span onClick={() => s.selectCharAnime(anime.id)} style={{ cursor: 'pointer', color: '#d83a2b' }}>{anime.en}</span>
        {' › '}{sc.name}
      </div>

      <div className="rgrid-char" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <div>
          <div style={{ borderBottom: '4px solid #15130e', paddingBottom: 8, marginBottom: 6 }}>
            <div style={{ fontFamily: "'Zen Kaku Gothic New'", fontWeight: 900, color: '#d83a2b', fontSize: 18 }}>{jp || sc.role}</div>
            <h1 className="rh1" style={{ fontFamily: "'Anton'", fontSize: 48, lineHeight: '.92' }}>{sc.name}</h1>
          </div>

          {loadingBio && sections.length === 0 && (
            <div style={{ marginTop: 20, fontSize: 14, color: '#8c8678', fontWeight: 600 }}>กำลังโหลดประวัติตัวละคร…</div>
          )}

          {sections.map(([title, body]) => (
            <div key={title} style={{ marginTop: 20 }}>
              <div style={{ display: 'inline-block', background: '#15130e', color: '#efebe0', fontFamily: "'Anton'", fontSize: 15, padding: '4px 12px', letterSpacing: 1, marginBottom: 10 }}>{title}</div>
              <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text2)' }}>{body}</p>
            </div>
          ))}

          {sc.quote && (
            <div style={{ marginTop: 22, background: '#15130e', borderLeft: '8px solid #d83a2b', padding: '18px 22px' }}>
              <div style={{ fontFamily: "'Zen Kaku Gothic New'", color: '#efebe0', fontWeight: 900, fontSize: 20, lineHeight: 1.4 }}>「{sc.quote}」</div>
              <div style={{ color: '#8c8678', fontSize: 11, fontWeight: 600, marginTop: 8 }}>— {sc.name}</div>
            </div>
          )}
        </div>

        <aside style={{ height: 'fit-content' }}>
          <div style={{ background: 'var(--paper)', border: '4px solid #15130e', boxShadow: '7px 7px 0 #d83a2b' }}>
            <div style={{ height: 300, background: coverBg(sc), borderBottom: '4px solid #15130e', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.22) 1.3px,transparent 1.3px) 0 0/7px 7px' }} />
              <div style={{ position: 'absolute', bottom: 6, left: 7, fontFamily: 'monospace', fontSize: 9, color: 'rgba(255,255,255,.6)' }}>[ CHARACTER ART ]</div>
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontFamily: "'Anton'", fontSize: 15, borderBottom: '2px solid #15130e', paddingBottom: 6, marginBottom: 8 }}>ข้อมูล · PROFILE</div>
              {profile.map(([k, v], i) => (
                <div key={k + i} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '6px 0', fontSize: 12, borderBottom: i < profile.length - 1 ? '1px dashed #cdc7b7' : 'none' }}>
                  <span style={{ color: '#8c8678', fontWeight: 600, flex: 'none' }}>{k}</span>
                  <span style={{ fontWeight: 700, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function Character({ s }: { s: Store }) {
  if (s.charView === 'detail') return <Detail s={s} />;
  if (s.charView === 'series') return <Series s={s} />;
  return <Landing s={s} />;
}
