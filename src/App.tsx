import { useStore } from './store';
import { useAnimeData } from './useAnimeData';
import type { Catalog } from './types';
import TopBar from './components/TopBar';
import Home from './components/Home';
import Browse from './components/Browse';
import MyList from './components/MyList';
import Detail from './components/Detail';
import Character from './components/Character';
import Quiz from './components/Quiz';

function Loading() {
  return (
    <div data-theme="light" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, background: 'radial-gradient(#d9d4c6 1.2px,transparent 1.2px) 0 0/13px 13px,#efebe0' }}>
      <div style={{ width: 64, height: 64, background: '#d83a2b', border: '4px solid #15130e', transform: 'rotate(-6deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Bangers', cursive", color: '#fff', fontSize: 40, boxShadow: '6px 6px 0 #15130e', animation: 'pop .5s ease' }}>墨</div>
      <div style={{ fontFamily: "'Anton', sans-serif", fontSize: 22, letterSpacing: 1, color: '#15130e' }}>กำลังโหลดคลังอนิเมะ…</div>
      <div style={{ fontSize: 12, color: '#8c8678', fontWeight: 600 }}>ดึงข้อมูลจาก AniList</div>
    </div>
  );
}

function Shell({ catalog }: { catalog: Catalog }) {
  const s = useStore(catalog.anime, catalog.characters, catalog.seasonal);

  return (
    <div data-theme={s.theme} style={{ minHeight: '100vh', background: 'radial-gradient(var(--dot) 1.2px,transparent 1.2px) 0 0/13px 13px,var(--pagebg)', color: 'var(--text)' }}>
      <TopBar s={s} />

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 18px 70px' }}>
        {s.page === 'home' && <Home s={s} />}
        {s.page === 'browse' && <Browse s={s} />}
        {s.page === 'mylist' && <MyList s={s} />}
        {s.page === 'detail' && <Detail s={s} />}
        {s.page === 'char' && <Character s={s} />}
        {s.page === 'quiz' && <Quiz s={s} />}
      </main>

      <footer style={{ background: '#15130e', color: '#6b6557', textAlign: 'center', padding: 22, fontSize: 12, fontWeight: 600, borderTop: '4px solid #d83a2b' }}>
        ANIMEINK · ฐานข้อมูลอนิเมะ &amp; วิกิตัวละคร —{' '}
        {catalog.source === 'fallback' ? 'ข้อมูลสำรอง (offline)' : 'ข้อมูลจาก AniList'} · ภาพจากเจ้าของลิขสิทธิ์
      </footer>
    </div>
  );
}

export default function App() {
  const { catalog, loading } = useAnimeData();
  if (loading || !catalog) return <Loading />;
  return <Shell catalog={catalog} />;
}
