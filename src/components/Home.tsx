import { coverBg } from '../data';
import type { Store } from '../store';

export default function Home({ s }: { s: Store }) {
  const A = s.anime.map((a) => ({ ...a, bg: coverBg(a) }));
  const featured = A[0];
  const trending = A.slice(0, 5);
  const seasonalSrc = s.seasonal.length ? s.seasonal : s.anime.filter((a) => a.status === 'กำลังฉาย');
  const seasonal = (seasonalSrc.length ? seasonalSrc : s.anime).slice(0, 4).map((a) => ({ ...a, bg: coverBg(a) }));

  return (
    <div className="slidein">
      {/* hero */}
      <section className="rgrid-hero" style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 0, border: '4px solid #15130e', background: '#15130e', marginBottom: 26, boxShadow: '9px 9px 0 #d83a2b' }}>
        <div style={{ position: 'relative', background: featured.bg, minHeight: 340, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 26 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(115deg,transparent 0 16px,rgba(0,0,0,.16) 16px 18px)' }} />
          <div style={{ position: 'absolute', top: 0, right: 0, background: '#d83a2b', color: '#fff', fontFamily: "'Anton'", fontSize: 13, padding: '7px 16px', letterSpacing: 1, transform: 'skewX(-12deg) translateX(8px)' }}>★ FEATURED</div>
          <div style={{ position: 'relative' }}>
            <div style={{ fontFamily: "'Zen Kaku Gothic New'", fontWeight: 900, color: 'rgba(255,255,255,.55)', fontSize: 15 }}>{featured.jp}</div>
            <h1 className="rhero-title" style={{ fontFamily: "'Anton'", color: '#fff', fontSize: 52, lineHeight: '.92', textShadow: '4px 4px 0 #d83a2b', letterSpacing: 1 }}>{featured.en}</h1>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <span style={{ background: '#efece2', color: '#15130e', fontWeight: 700, fontSize: 12, padding: '4px 10px' }}>★ {featured.score}</span>
              <span style={{ background: 'rgba(255,255,255,.14)', color: '#fff', fontWeight: 600, fontSize: 12, padding: '4px 10px' }}>{featured.year}</span>
              <span style={{ background: 'rgba(255,255,255,.14)', color: '#fff', fontWeight: 600, fontSize: 12, padding: '4px 10px' }}>{featured.eps} ตอน</span>
            </div>
          </div>
        </div>
        <div style={{ background: 'var(--paper)', padding: 26, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: "'Anton'", fontSize: 13, color: '#d83a2b', letterSpacing: 2 }}>เรื่องย่อ · SYNOPSIS</div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text2)', marginTop: 10, flex: 1 }}>{featured.synopsis}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0' }}>
            {featured.genres.map((g) => (
              <span key={g} style={{ border: '2px solid #15130e', fontSize: 11, fontWeight: 700, padding: '3px 9px', color: 'var(--text)' }}>{g}</span>
            ))}
          </div>
          <button className="hv-featbtn" onClick={() => s.openAnime(featured.id)}
            style={{ background: '#15130e', color: '#efebe0', border: 'none', fontFamily: "'Anton'", fontSize: 17, letterSpacing: 1, padding: 13, cursor: 'pointer' }}>ดูรายละเอียด →</button>
        </div>
      </section>

      {/* trending */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <h2 style={{ fontFamily: "'Anton'", fontSize: 28, letterSpacing: '.5px' }}>กำลังฮิต <span style={{ color: '#d83a2b' }}>TRENDING</span></h2>
        <div className="rhide" style={{ flex: 1, height: 4, background: 'repeating-linear-gradient(90deg,#15130e 0 9px,transparent 9px 14px)' }} />
        <button className="hv-outline" onClick={() => s.go('browse')}
          style={{ background: 'none', border: '2px solid #15130e', fontWeight: 700, fontSize: 12, padding: '6px 12px', cursor: 'pointer', color: 'var(--text)' }}>ดูทั้งหมด</button>
      </div>
      <div className="rgrid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14, marginBottom: 30 }}>
        {trending.map((a) => (
          <div key={a.id} className="hv-card" onClick={() => s.openAnime(a.id)}
            style={{ cursor: 'pointer', background: 'var(--paper)', border: '3px solid #15130e', boxShadow: '4px 4px 0 #15130e' }}>
            <div style={{ position: 'relative', height: 175, background: a.bg, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.25) 1px,transparent 1px) 0 0/6px 6px' }} />
              <div style={{ position: 'absolute', top: 0, left: 0, background: '#d83a2b', color: '#fff', fontFamily: "'Anton'", fontSize: 12, padding: '3px 8px' }}>#{a.rank}</div>
              <div style={{ position: 'absolute', bottom: 6, right: 6, background: '#15130e', color: '#efebe0', fontSize: 11, fontWeight: 700, padding: '2px 7px' }}>★ {a.score}</div>
            </div>
            <div style={{ padding: '8px 9px' }}>
              <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>{a.en}</div>
              <div style={{ fontSize: 10, color: '#8c8678', marginTop: 2 }}>{a.type} · {a.year}</div>
            </div>
          </div>
        ))}
      </div>

      {/* seasonal + quiz cta */}
      <div className="rgrid-2" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 22 }}>
        <div>
          <h2 style={{ fontFamily: "'Anton'", fontSize: 24, marginBottom: 12 }}>ประจำซีซั่นนี้ <span style={{ color: '#d83a2b' }}>THIS SEASON</span></h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {seasonal.map((a) => (
              <div key={a.id} className="hv-row" onClick={() => s.openAnime(a.id)}
                style={{ cursor: 'pointer', display: 'flex', gap: 12, background: 'var(--paper)', border: '2px solid #15130e', padding: 9 }}>
                <div style={{ width: 54, height: 72, flex: 'none', background: a.bg, border: '2px solid #15130e' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{a.en}</div>
                    <div style={{ fontWeight: 700, color: '#d83a2b', fontSize: 13 }}>★ {a.score}</div>
                  </div>
                  <div style={{ fontSize: 11, color: '#8c8678' }}>{a.jp}</div>
                  <p style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.4, marginTop: 5 }}>{a.short}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="hv-quiz" onClick={s.goQuizHub}
          style={{ cursor: 'pointer', background: '#d83a2b', border: '4px solid #15130e', boxShadow: '8px 8px 0 #15130e', padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(45deg,transparent 0 14px,rgba(255,255,255,.08) 14px 16px)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontFamily: "'Bangers'", color: '#fff', fontSize: 46, lineHeight: '.9', textShadow: '3px 3px 0 #15130e' }}>QUIZ<br />TIME!</div>
            <p style={{ color: '#fff', fontWeight: 600, fontSize: 13, margin: '12px 0', lineHeight: 1.5 }}>ทายชื่อตัวละคร · ทายภาพ · ทายเพลงเปิด — จับเวลา มีคะแนน เฉลยทันที และกระดานผู้นำ</p>
            <div style={{ background: '#15130e', color: '#fff', fontFamily: "'Anton'", display: 'inline-block', padding: '10px 18px', fontSize: 16 }}>เริ่มเล่น ▶</div>
          </div>
        </div>
      </div>
    </div>
  );
}
