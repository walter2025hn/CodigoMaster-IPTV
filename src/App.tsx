import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import mpegts from 'mpegts.js';
import { Activity, Clapperboard, Film, Heart, ListVideo, Play, Plus, Search, Settings2, Tv, Upload, X, MonitorPlay, Maximize2 } from 'lucide-react';
import { parseM3U, type MediaItem, type MediaKind } from './lib/playlist';
import { mapXtreamCatalog } from './lib/xtream';
type Section = 'live' | 'movie' | 'series' | 'favorites';
const labels: Record<Section,string> = { live:'Televisión en vivo', movie:'Películas', series:'Series', favorites:'Favoritos' };
export default function App() {
  const [items,setItems] = useState<MediaItem[]>([]); const [section,setSection] = useState<Section>('live'); const [active,setActive] = useState<MediaItem|null>(null);
  const [search,setSearch] = useState(''); const deferredSearch = useDeferredValue(search); const [visibleCount,setVisibleCount] = useState(120); const [category,setCategory] = useState('Todas'); const [favorites,setFavorites] = useState<string[]>([]);
  const [message,setMessage] = useState('Importa una lista M3U o conecta tu cuenta Xtream Codes.'); const [modal,setModal] = useState(false);
  const [server,setServer] = useState(''); const [username,setUsername] = useState(''); const [password,setPassword] = useState(''); const video = useRef<HTMLVideoElement>(null); const hls = useRef<Hls|null>(null); const tsPlayer = useRef<ReturnType<typeof mpegts.createPlayer>|null>(null);
  const filtered = useMemo(() => items.filter(x => (section==='favorites'?favorites.includes(x.id):x.kind===section) && (category==='Todas'||x.group===category) && x.name.toLowerCase().includes(deferredSearch.toLowerCase())),[items,section,category,favorites,deferredSearch]);
  const visibleItems = filtered.slice(0,visibleCount);
  useEffect(()=>{setVisibleCount(120);},[section,category,deferredSearch,items]);
  const categories = useMemo(()=>['Todas',...Array.from(new Set(items.filter(x=>section==='favorites'?favorites.includes(x.id):x.kind===section).map(x=>x.group))).sort()],[items,section,favorites]);
  function play(item:MediaItem) {
    setActive(item);
    const el=video.current;
    if(!el)return;
    hls.current?.destroy(); hls.current=null;
    tsPlayer.current?.destroy(); tsPlayer.current=null;
    el.pause(); el.removeAttribute('src'); el.load();
    el.preload='auto'; el.playsInline=true;
    setMessage('Preparando reproducción: '+item.name);
    const isLive=item.kind==='live';
    const isHls=/\.m3u8(?:$|[?#])/i.test(item.url);
    const isTransportStream=/\.(?:ts|m2ts)(?:$|[?#])/i.test(item.url);
    const startPlayback=()=>{ el.play().catch(()=>setMessage('El contenido está cargado. Pulsa reproducir si el proveedor bloquea la reproducción automática.')); };
    if(isHls && Hls.isSupported()){
      const player=new Hls({
        enableWorker:true, lowLatencyMode:isLive, capLevelToPlayerSize:true, startLevel:-1,
        liveSyncDurationCount:3, liveMaxLatencyDurationCount:6, maxLiveSyncPlaybackRate:1.2,
        maxBufferLength:isLive?20:30, maxMaxBufferLength:isLive?40:60, backBufferLength:30, maxBufferHole:0.5,
        manifestLoadingTimeOut:20000, manifestLoadingMaxRetry:4, manifestLoadingRetryDelay:1000,
        levelLoadingTimeOut:20000, levelLoadingMaxRetry:4, fragLoadingTimeOut:30000, fragLoadingMaxRetry:6,
        fragLoadingRetryDelay:1000
      });
      hls.current=player;
      player.on(Hls.Events.MANIFEST_PARSED,()=>{setMessage('Reproduciendo: '+item.name);startPlayback();});
      player.on(Hls.Events.ERROR,(_event,data)=>{
        if(!data.fatal)return;
        if(data.type===Hls.ErrorTypes.NETWORK_ERROR){setMessage('Reconectando con el servidor…');player.startLoad();}
        else if(data.type===Hls.ErrorTypes.MEDIA_ERROR){setMessage('Recuperando decodificación de audio y video…');player.recoverMediaError();}
        else{setMessage('No se pudo reproducir este HLS. Comprueba el enlace o el servidor del proveedor.');player.destroy();if(hls.current===player)hls.current=null;}
      });
      player.loadSource(item.url); player.attachMedia(el); return;
    }
    if(isTransportStream && mpegts.isSupported()){
      const player=mpegts.createPlayer({type:'mpegts',isLive,url:item.url},{
        enableWorker:true,enableStashBuffer:true,stashInitialSize:isLive?128:384,
        liveBufferLatencyChasing:isLive,liveBufferLatencyMaxLatency:3,liveBufferLatencyMinRemain:1,
        autoCleanupSourceBuffer:true,autoCleanupMaxBackwardDuration:30,autoCleanupMinBackwardDuration:15
      });
      tsPlayer.current=player;
      player.on(mpegts.Events.ERROR,()=>setMessage('La transmisión tuvo un error. Puede ser el enlace, el servidor o la conexión.'));
      player.attachMediaElement(el); player.load(); player.play().then(()=>setMessage('Reproduciendo: '+item.name)).catch(()=>setMessage('Pulsa reproducir para iniciar el contenido.')); return;
    }
    if(isHls && el.canPlayType('application/vnd.apple.mpegurl')){el.src=item.url;el.load();startPlayback();return;}
    el.src=item.url;el.load();startPlayback();
  }
  useEffect(()=>()=>{hls.current?.destroy();tsPlayer.current?.destroy();},[]);
  async function importM3U(){try{const file=await window.desktop.openPlaylist();if(!file)return;const parsed=parseM3U(file.content);setItems(parsed);setSection('live');setCategory('Todas');setMessage(parsed.length+' elementos importados desde '+file.path);}catch(e){setMessage('Error al abrir la lista: '+String(e));}}
  async function connect(e:React.FormEvent){e.preventDefault();try{setMessage('Conectando y leyendo catálogo…');const data=await window.desktop.loadXtreamCatalog({server,username,password});const parsed=mapXtreamCatalog(data);setItems(parsed);setSection('live');setCategory('Todas');setModal(false);setMessage('Conexión realizada: '+parsed.length+' elementos recibidos.');}catch(err){setMessage('No se pudo conectar: '+(err instanceof Error?err.message:String(err)));}}
  const menu: {id:Section;icon:any;label:string}[]=[{id:'live',icon:Tv,label:'Canales'},{id:'movie',icon:Film,label:'Películas'},{id:'series',icon:Clapperboard,label:'Series'},{id:'favorites',icon:Heart,label:'Favoritos'}];
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-symbol"><MonitorPlay size={23}/></div><div><b>CÓDIGO MASTER</b><small>PC IPTV PLAYER</small></div></div><div className="side-caption">TU BIBLIOTECA</div><nav>{menu.map(m=><button key={m.id} className={'nav-item '+(section===m.id?'selected':'')} onClick={()=>{setSection(m.id);setCategory('Todas');}}><m.icon size={18}/><span>{m.label}</span>{m.id==='live'&&<small>{items.filter(x=>x.kind==='live').length}</small>}</button>)}</nav><div className="side-bottom"><div className="connection-state"><i/><span>Reproductor preparado</span></div><button className="nav-item" onClick={()=>setModal(true)}><Settings2 size={18}/>Conexiones</button><div className="version">CÓDIGO MASTER PC IPTV · 1.0.0</div></div></aside><main className="workspace"><header className="topbar"><div><div className="eyebrow">ENTRETENIMIENTO SIN LÍMITES</div><h1>{labels[section]}</h1><p>Tu contenido, organizado en una experiencia premium.</p></div><div className="top-actions"><button className="btn-secondary" onClick={()=>window.desktop.toggleFullscreen()}><Maximize2 size={16}/> Pantalla completa</button><button className="btn-secondary" onClick={importM3U}><Upload size={16}/> Importar M3U</button><button className="btn-primary" onClick={()=>setModal(true)}><Plus size={17}/> Añadir conexión</button></div></header><section className="player-card"><div className="player-screen">{active?<video ref={video} controls autoPlay playsInline/>:<div className="welcome"><div className="play-emblem"><Play fill="currentColor" size={26}/></div><strong>Código Master PC IPTV</strong><span>Selecciona un canal, película o episodio para reproducir</span></div>}<div className="screen-glow"/></div><div className="player-footer"><div><small>REPRODUCIENDO</small><b>{active?.name||'Esperando contenido'}</b></div><span className="live-tag"><i/> PLAYER</span></div></section><section className="library-section"><div className="library-title"><div><h2>Explorar contenido</h2><span>{filtered.length} elementos disponibles</span></div><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar en tu biblioteca..."/></div></div><div className="category-row">{categories.map(c=><button key={c} className={category===c?'active-chip':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>{filtered.length?<><div className="media-grid">{visibleItems.map(item=><article key={item.id} className={'media-card '+(active?.id===item.id?'is-playing':'')}><button className="media-main" onClick={()=>play(item)}>{item.logo?<img src={item.logo} loading="lazy" decoding="async" onError={e=>{e.currentTarget.style.visibility='hidden'}}/>:<div className="poster-fallback">{item.kind==='live'?<Tv/>:<Film/>}</div>}<div className="media-copy"><b>{item.name}</b><span>{item.group}</span></div><Play size={16}/></button><button className="favorite-btn" aria-label="Favorito" onClick={()=>setFavorites(v=>v.includes(item.id)?v.filter(x=>x!==item.id):[...v,item.id])}><Heart size={16} fill={favorites.includes(item.id)?'currentColor':'none'}/></button></article>)}</div>{visibleCount<filtered.length&&<div className="load-more-wrap"><button className="btn-secondary" onClick={()=>setVisibleCount(v=>Math.min(v+120,filtered.length))}>Cargar 120 más ({filtered.length-visibleCount} restantes)</button></div></>:<div className="empty-state"><div className="empty-icon"><ListVideo size={30}/></div><b>{items.length?'No encontramos resultados':'Tu biblioteca está esperando contenido'}</b><span>{items.length?'Prueba otra búsqueda o categoría.':'Importa tu lista M3U/M3U8 o conecta Xtream Codes para cargar tus canales, películas y series.'}</span><div><button className="btn-secondary" onClick={importM3U}><Upload size={15}/> Importar lista</button><button className="btn-primary" onClick={()=>setModal(true)}><Plus size={15}/> Conectar Xtream</button></div></div>}</section><footer><span><Activity size={13}/>{message}</span><span>© Código Master</span></footer></main>{modal&&<div className="modal-overlay" onClick={()=>setModal(false)}><form className="connect-modal" onSubmit={connect} onClick={e=>e.stopPropagation()}><button type="button" className="close-modal" onClick={()=>setModal(false)}><X size={19}/></button><div className="modal-mark"><Activity size={22}/></div><div className="modal-kicker">CONFIGURACIÓN IPTV</div><h2>Conectar Xtream Codes</h2><p>Introduce los datos de tu proveedor autorizado.</p><label>Servidor / URL<input required value={server} onChange={e=>setServer(e.target.value)} placeholder="https://servidor.com:8080"/></label><label>Usuario<input required value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tu usuario"/></label><label>Contraseña<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña"/></label><button className="btn-primary connect-submit" type="submit">Conectar y cargar catálogo</button><small>Los datos se procesan localmente en esta aplicación.</small></form></div>}</div>;
}