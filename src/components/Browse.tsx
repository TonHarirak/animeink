import { useMemo } from 'react';
import { coverBg } from '../data';
import type { Store } from '../store';
import type { WatchStatus } from '../types';

const STATUS_META: Record<WatchStatus, [string, string]> = {
  want: ['อยากดู', '#2a6fdb'],
  watching: ['กำลังดู', '#d9892b'],
  done: ['ดูจบ', '#1f7a3d'],
};

export default function Browse({ s }: { s: Store }) {
  const A = useMemo(() => s.anime.map((a) => ({ ...a, bg: coverBg(a) })), [s.anime]);

  const list = useMemo(() => {
    let bl = A.slice();
    if (s.filter !== 'all') bl = bl.filter((a) => a.genres.includes(s.filter));
    if (s.sort === 'rank') bl.sort((x, y) => x.rank - y.rank);
    if (s.sort === 'score') bl.sort((x, y) => y.score - x.score);
    if (s.sort === 'year') bl.sort((x, y) => y.year - x.year);
    return bl;
  }, [A, s.filter, s.sort]);

  const genreSet = [...new Set(A.flatMap((a) => a.genres))];
  const genres = [{ name: 'ทั้งหมด', key: 'all' }, ...genreSet.map((g) => ({ name: g, key: g }))];
  const sortOpts: [string, string][] = [['rank', 'อันดับยอดนิยม'], ['score', 'คะแนนสูงสุด'], ['year', 'ปีล่าสุด']];

  const tag = (id: number) => {
    const e = s.mylist[id];
    if (!e || !e.status) return null;
    return STATUS_META[e.status];
  };

  return (
    <div className="rgrid-side slidein" style={{ display: 'grid', gridTemplateColumns: '230px 1fr', gap: 22 }}>
      <aside className="rsidebar" style={{ background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '5px 5px 0 #15130e', padding: 16, height: 'fit-content', position: 'sticky', top: 86 }}>
        <div style={{ fontFamily: "'Anton'", fontSize: 18, borderBottom: '3px solid #15130e', paddingBottom: 7, marginBottom: 12 }}>ตัวกรอง <span style={{ color: '#d83a2b' }}>FILTER</span></div>
        <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 7, letterSpacing: '.5px' }}>หมวดหมู่ · GENRE</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {genres.map((g) => {
            const on = s.filter === g.key;
            return (
              <button key={g.key} onClick={() => s.setFilter(g.key)}
                style={{ fontSize: 11, fontWeight: 700, padding: '4px 9px', cursor: 'pointer', border: '2px solid #15130e', background: on ? '#d83a2b' : 'var(--paper)', color: on ? '#fff' : 'var(--text)' }}>
                {g.name}
              </button>
            );
          })}
        </div>
        <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 7, letterSpacing: '.5px' }}>เรียงตาม · SORT</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {sortOpts.map(([k, l]) => {
            const on = s.sort === k;
            return (
              <button key={k} onClick={() => s.setSort(k)}
                style={{ textAlign: 'left', fontSize: 12, fontWeight: 600, padding: '7px 10px', cursor: 'pointer', border: '2px solid #15130e', background: on ? '#15130e' : 'var(--paper)', color: on ? '#efebe0' : 'var(--text)' }}>
                {l}
              </button>
            );
          })}
        </div>
      </aside>

      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
          <h2 style={{ fontFamily: "'Anton'", fontSize: 26 }}>คลังอนิเมะ</h2>
          <span style={{ color: '#8c8678', fontWeight: 600, fontSize: 13 }}>{list.length} เรื่อง</span>
        </div>
        <div className="rgrid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
          {list.map((a) => {
            const t = tag(a.id);
            return (
              <div key={a.id} className="hv-card" onClick={() => s.openAnime(a.id)}
                style={{ cursor: 'pointer', background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '4px 4px 0 #15130e' }}>
                <div style={{ position: 'relative', height: 200, background: a.bg, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.22) 1px,transparent 1px) 0 0/6px 6px' }} />
                  <div style={{ position: 'absolute', top: 0, left: 0, background: '#15130e', color: '#efebe0', fontSize: 10, fontWeight: 700, padding: '3px 8px' }}>{a.type}</div>
                  {t && (
                    <div style={{ position: 'absolute', top: 0, right: 0, background: t[1], color: '#fff', fontSize: 9, fontWeight: 700, padding: '3px 7px' }}>{t[0]}</div>
                  )}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent,rgba(0,0,0,.7))', padding: '18px 8px 7px', color: '#fff', fontFamily: "'Zen Kaku Gothic New'", fontWeight: 900, fontSize: 13 }}>{a.jp}</div>
                </div>
                <div style={{ padding: 9 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>{a.en}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
                    <span style={{ fontSize: 10, color: '#8c8678' }}>{a.year} · {a.eps} ตอน</span>
                    <span style={{ background: '#d83a2b', color: '#fff', fontSize: 11, fontWeight: 700, padding: '2px 7px' }}>★ {a.score}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
