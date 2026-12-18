import { useMemo, useState } from 'react';
import { coverBg } from '../data';
import type { Page } from '../types';
import type { Store } from '../store';

interface SearchResult {
  kind: string;
  label: string;
  sub: string;
  bg: string;
  open: () => void;
}

export default function TopBar({ s }: { s: Store }) {
  const navItems: { label: string; page: Page }[] = [
    { label: 'หน้าแรก', page: 'home' },
    { label: 'คลังอนิเมะ', page: 'browse' },
    { label: 'ตัวละคร', page: 'char' },
    { label: 'My List', page: 'mylist' },
    { label: 'Quiz', page: 'quiz' },
  ];

  const q = s.query.trim().toLowerCase();
  const results = useMemo<SearchResult[]>(() => {
    if (!q) return [];
    const out: SearchResult[] = [];
    s.anime.forEach((a) => {
      if ((a.en + a.jp + a.genres.join('')).toLowerCase().includes(q))
        out.push({ kind: 'อนิเมะ', label: a.en, sub: `${a.jp || a.type} · ${a.year || '—'}`, bg: coverBg(a), open: () => s.openAnime(a.id) });
    });
    s.characters.forEach((c) => {
      if ((c.name + c.jp).toLowerCase().includes(q))
        out.push({ kind: 'ตัวละคร', label: c.name, sub: c.jp || c.role, bg: coverBg(c), open: () => s.openChar(c.id) });
    });
    return out.slice(0, 7);
  }, [q, s]);

  const [menuOpen, setMenuOpen] = useState(false);

  const navGo = (p: Page) => {
    setMenuOpen(false); // close the mobile menu after picking a page
    if (p === 'char') { s.openCharBrowse(); return; }
    if (p === 'quiz') s.goQuizHub();
    s.go(p);
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: '#15130e', borderBottom: '4px solid #15130e', boxShadow: '0 4px 0 #d83a2b' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 18, padding: '0 18px', height: 66 }}>
        <div onClick={() => s.go('home')} style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer' }}>
          <div style={{ width: 38, height: 38, background: '#d83a2b', border: '3px solid #efebe0', transform: 'rotate(-6deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Bangers', cursive", color: '#fff', fontSize: 26, lineHeight: 1 }}>墨</div>
          <div style={{ fontFamily: "'Anton', sans-serif", color: '#efebe0', fontSize: 25, letterSpacing: '.5px', lineHeight: '.85' }}>
            ANIME<span style={{ color: '#d83a2b' }}>INK</span>
            <div style={{ fontFamily: "'IBM Plex Sans Thai'", fontSize: 9, letterSpacing: 3, color: '#8c8678', fontWeight: 600 }}>หมึก · ANIME DB</div>
          </div>
        </div>

        <nav className="rnav" style={{ display: 'flex', gap: 2, marginLeft: 6 }}>
          {navItems.map((item) => (
            <button key={item.page} className="hv-nav" onClick={() => navGo(item.page)}
              style={{ background: 'none', border: 'none', color: '#cfc9ba', fontFamily: "'IBM Plex Sans Thai'", fontWeight: 700, fontSize: 14, padding: '8px 11px', cursor: 'pointer', letterSpacing: '.3px' }}>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="rburger" onClick={() => setMenuOpen((v) => !v)} aria-label="เมนู" aria-expanded={menuOpen}
            style={{ width: 36, height: 36, background: '#26221a', border: '2px solid #3c362a', color: '#efebe0', fontSize: 18, cursor: 'pointer', alignItems: 'center', justifyContent: 'center' }}>
            {menuOpen ? '✕' : '☰'}
          </button>
          <div style={{ position: 'relative' }}>
            <div className="rsearch hv-search" style={{ display: 'flex', alignItems: 'center', background: '#26221a', border: '2px solid #3c362a', padding: '7px 12px', width: 210 }}>
              <span style={{ color: '#6b6557', fontSize: 13 }}>⌕</span>
              <input value={s.query} onChange={(e) => s.setQuery(e.target.value)} placeholder="ค้นหาอนิเมะ / ตัวละคร"
                style={{ background: 'none', border: 'none', outline: 'none', color: '#efebe0', fontFamily: "'IBM Plex Sans Thai'", fontSize: 12, marginLeft: 7, width: '100%' }} />
            </div>
            {q.length > 0 && (
              <div style={{ position: 'absolute', top: 46, right: 0, width: 300, background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '5px 5px 0 #d83a2b', zIndex: 60, maxHeight: 360, overflow: 'auto' }}>
                {results.map((r, i) => (
                  <div key={i} className="hv-srow" onClick={r.open}
                    style={{ display: 'flex', gap: 9, alignItems: 'center', padding: '8px 10px', cursor: 'pointer', borderBottom: '1px solid var(--dot)' }}>
                    <div style={{ width: 30, height: 40, flex: 'none', background: r.bg, border: '2px solid #15130e' }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{r.label}</div>
                      <div style={{ fontSize: 10, color: '#8c8678' }}>{r.kind} · {r.sub}</div>
                    </div>
                  </div>
                ))}
                {results.length === 0 && (
                  <div style={{ padding: 14, textAlign: 'center', fontSize: 12, color: '#8c8678' }}>ไม่พบผลลัพธ์สำหรับ "{s.query}"</div>
                )}
              </div>
            )}
          </div>

          <button onClick={s.toggleTheme} title="สลับธีม" className="hv-search"
            style={{ width: 36, height: 36, background: '#26221a', border: '2px solid #3c362a', color: '#efebe0', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {s.theme === 'dark' ? '☀' : '☾'}
          </button>
          <div className="rhide" style={{ width: 36, height: 36, background: '#d83a2b', border: '2px solid #efebe0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>月</div>
        </div>
      </div>

      {menuOpen && (
        <nav className="rmenu" style={{ borderTop: '2px solid #3c362a', background: '#15130e' }}>
          <div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: '4px 18px 8px' }}>
            {navItems.map((item) => (
              <button key={item.page} onClick={() => navGo(item.page)}
                style={{ background: 'none', border: 'none', color: '#cfc9ba', fontFamily: "'IBM Plex Sans Thai'", fontWeight: 700, fontSize: 16, padding: '13px 6px', textAlign: 'left', cursor: 'pointer', borderBottom: '1px solid #2a251c' }}>
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
