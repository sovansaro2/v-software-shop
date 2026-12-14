import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { Product, ProductPlatform } from '../../types/product';
import { getProductTagline } from '../../data/products';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { ShowcaseArt, showcaseOrder } from './ShowcaseArt';
import './showcase.css';

const Details = lazy(() => import('./ProductDetails').then(m => ({default: m.ProductDetails})));
type Platform = 'all' | ProductPlatform;
interface Props {
  products: Product[];
  platformFilters?: Platform[];
}

// Distance from center in card widths, scale, and rotation towards the viewer.
const slots = [[0,1,0],[.78,.73,43],[1.25,.61,46],[1.64,.52,47],[1.97,.45,48]];

export function WorkspaceShowcase({ products: catalog, platformFilters }: Props) {
  const lang = useLanguageStore(s => s.lang);
  const km = lang === 'km';
  const t = getTranslations(lang);
  const [params, setParams] = useSearchParams();
  const [platform, setPlatform] = useState<Platform>('all');
  const [selected, setSelected] = useState('');
  const [open, setOpen] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const action = useRef<HTMLButtonElement>(null);
  const products = catalog
    .filter(p => platform === 'all' || p.platforms.includes(platform))
    .sort((a,b) => showcaseOrder(a) - showcaseOrder(b));
  const current = products.find(p => p.id === selected) ?? products.find(p => p.icon === 'beatmaker') ?? products[0];
  const index = products.indexOf(current);
  const count = products.length;

  useEffect(() => {
    const slug = params.get('app');
    const match = slug && catalog.find(p => p.slug === slug || p.id === slug);
    if (!match) return;
    setPlatform('all');
    setSelected(match.id);
    setOpen(true);
    const next = new URLSearchParams(params);
    next.delete('app');
    setParams(next, {replace:true});
  }, [catalog, params, setParams]);

  function shift(step: number) {
    if (count) setSelected(products[(index + step + count) % count].id);
  }
  function close() {
    setOpen(false);
    requestAnimationFrame(() => action.current?.focus({preventScroll:true}));
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector('[role="dialog"]') || (e.target as Element)?.closest('input,textarea,select,[contenteditable]')) return;
      if (open && e.key === 'Escape') close();
      if (!open && e.key === 'ArrowRight') shift(1);
      if (!open && e.key === 'ArrowLeft') shift(-1);
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  return <div className="gold-showcase">
    <main inert={open} className="gold-stage">
      <div className="eclipse" />
      {platformFilters && <div className="os-switch" aria-label={t.stage.filterPlatformAria}>
        {platformFilters.map(os => <button key={os} aria-pressed={platform===os}
          onClick={() => setPlatform(os)}>{os==='all'? t.stage.filterAll : os}</button>)}
      </div>}
      {current ? <>
        <div className="coverflow" onPointerDown={e=>{
          start.current=e.clientX;
          swiped.current=false;
        }} onPointerMove={e=>{
          if(start.current===null || Math.abs(e.clientX-start.current)<35) return;
          swiped.current=true;
          shift(e.clientX<start.current?1:-1);
          start.current=null;
        }} onPointerUp={()=>start.current=null} onPointerCancel={()=>start.current=null}
          onPointerLeave={()=>start.current=null}>
          {products.map((product,i)=>{
            let distance=i-index;
            if(distance>count/2) distance-=count;
            if(distance< -count/2) distance+=count;
            const rank=Math.abs(distance);
            if(rank>4) return null;
            const [offset,scale,angle]=slots[rank];
            const side=Math.sign(distance);
            // Remount the farthest card when it wraps around, so it never slides across the center.
            const key = rank === Math.floor(count / 2) ? product.id + ':' + side : product.id;
            return <button type="button" key={key} aria-label={product.name} aria-current={rank===0}
              className="gold-card" style={{
                '--offset':offset*side,'--scale':scale,'--angle':(-angle*side)+'deg',
                '--side':side, zIndex:5-rank,
              } as CSSProperties}
              onClick={e=>{
                if(e.detail && swiped.current) return;
                if(!rank) setOpen(true);
                else setSelected(product.id);
              }}>
              <span className="gold-face">
                <ShowcaseArt product={product}/>
                <span className="card-caption">{product.name}</span>
              </span>
            </button>
          })}
        </div>
        <section className="showcase-info">
          {count>1 && <button className="prev" aria-label={km?'មុន':'Previous'} onClick={()=>shift(-1)}><ChevronLeft/></button>}
          <div aria-live="polite" key={current.id}>
            <h1>{current.name}</h1>
            <p>{getProductTagline(current,lang)}</p>
          </div>
          <button ref={action} className="details-action" onClick={()=>setOpen(true)}>{km?'មើលព័ត៌មានលម្អិត':'View details'}</button>
          {count>1 && <button className="next" aria-label={km?'បន្ទាប់':'Next'} onClick={()=>shift(1)}><ChevronRight/></button>}
        </section>
      </> : <p className="showcase-info">{km?'មិនមានកម្មវិធី':'No apps available'}</p>}
    </main>
    {open && current && <Suspense fallback={null}><Details product={current} onClose={close}/></Suspense>}
  </div>;
}
