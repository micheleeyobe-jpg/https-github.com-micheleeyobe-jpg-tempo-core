import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type gsap from 'gsap'
import { Background } from './components/Background'
import { Controls } from './components/Controls'
import { Guide } from './components/Guide'
import { gallery, stills, stillUrl, defaultScenes, type Layout, type SceneDef } from './config'
import { videoUrl } from './components/SyncVideo'
import type { SceneCtx } from './player/types'
import { Scene01Problem } from './scenes/Scene01Problem'
import { Scene02Solution } from './scenes/Scene02Solution'
import { Scene03Demo } from './scenes/Scene03Demo'
import { Scene04Features } from './scenes/Scene04Features'
import { Scene05Value } from './scenes/Scene05Value'
import { Scene06Cta } from './scenes/Scene06Cta'

const SCENES = [Scene01Problem, Scene02Solution, Scene03Demo, Scene04Features, Scene05Value, Scene06Cta]
const q = new URLSearchParams(location.search)
const RECORD = q.get('record') === '1'
const STORE = 'kiko-promo-durations-v1'

function loadScenes(): SceneDef[] {
  let saved: Record<string, number> = {}
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') } catch { /* ignore */ }
  const urlD = (q.get('d') || '').split(',').map(Number)
  return defaultScenes.map((s, i) => ({ ...s, duration: urlD[i] > 0 ? urlD[i] : saved[s.id] ?? s.duration }))
}

declare global { interface Window { __kiko?: unknown; __kikoReady?: boolean; __kikoDone?: boolean } }

export default function App() {
  const [scenes, setScenes] = useState<SceneDef[]>(loadScenes)
  const [index, setIndex] = useState(() => Math.min(5, Math.max(0, Number(q.get('scene') || 1) - 1)))
  const [runId, setRunId] = useState(0)
  const [playing, setPlaying] = useState(q.get('autoplay') !== '0')
  const [layout, setLayout] = useState<Layout>((['left', 'right', 'center'] as const).find((l) => l === q.get('layout')) ?? 'left')
  const [preview, setPreview] = useState(!RECORD && q.get('preview') !== '0')
  const [hidden, setHidden] = useState(RECORD || q.get('controls') === '0')
  const [loop, setLoop] = useState(q.get('loop') === '1')
  const [scale, setScale] = useState(1)
  const viewport = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  // ----- scale the 1080×1920 stage to the available space -----
  useLayoutEffect(() => {
    const el = viewport.current!
    const fit = () => setScale(Math.min(el.clientWidth / 1080, el.clientHeight / 1920))
    fit()
    const ro = new ResizeObserver(fit); ro.observe(el)
    return () => ro.disconnect()
  }, [hidden])

  // ----- player actions -----
  const playingRef = useRef(playing); playingRef.current = playing
  const indexRef = useRef(index)
  const go = useCallback((i: number) => { const n = Math.max(0, Math.min(SCENES.length - 1, i)); indexRef.current = n; setIndex(n); setRunId((r) => r + 1) }, [])
  const next = useCallback(() => go(indexRef.current + 1), [go])
  const prev = useCallback(() => go(indexRef.current - 1), [go])
  const restart = useCallback(() => { go(0); setPlaying(true) }, [go])
  const onDone = useCallback(() => {
    if (index < SCENES.length - 1) next()
    else if (loop) restart()
    else { setPlaying(false); window.__kikoDone = true }
  }, [index, loop, next, restart])
  const onDoneRef = useRef(onDone); onDoneRef.current = onDone

  useEffect(() => { tlRef.current?.paused(!playing) }, [playing])
  const getProgress = useCallback(() => tlRef.current?.progress() ?? 0, [])
  const fullscreen = useCallback(() => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}) }, [])
  const setDuration = (i: number, sec: number) => {
    const v = Math.max(5, Math.min(60, Math.round(sec) || 5))
    setScenes((s) => { const n = s.map((x, k) => (k === i ? { ...x, duration: v } : x)); localStorage.setItem(STORE, JSON.stringify(Object.fromEntries(n.map((x) => [x.id, x.duration])))); return n })
  }
  const resetDurations = () => { localStorage.removeItem(STORE); setScenes(defaultScenes) }

  // ----- keyboard -----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p) }
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'f' || e.key === 'F') fullscreen()
      else if (e.key === 'h' || e.key === 'H') setHidden((h) => !h)
      else if (e.key === 'r' || e.key === 'R') restart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, fullscreen, restart])

  // ----- recorder / test hooks and asset warm-up -----
  useEffect(() => {
    window.__kiko = { play: () => setPlaying(true), pause: () => setPlaying(false), go, restart }
    Promise.all([
      document.fonts.ready,
      ...[videoUrl(gallery.name), ...stills.map(stillUrl)].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`Missing asset ${u}`); return r.blob() })),
    ]).then(() => { window.__kikoReady = true }).catch((e) => { console.error(e); window.__kikoReady = false })
  }, [go, restart])

  const Scene = SCENES[index]
  const duration = scenes[index].duration
  const ctx: SceneCtx = useMemo(() => ({
    duration, playing, layout, preview, record: RECORD,
    register: (tl) => { tlRef.current = tl },
    done: () => onDoneRef.current(),
  }), [duration, playing, layout, preview])

  return (
    <div className={`app${RECORD ? ' record' : ''}`} data-scene={index + 1} data-layout={layout}>
      <div className="viewport" ref={viewport}>
        <div className="stage-scaler" style={{ width: 1080 * scale, height: 1920 * scale }}>
          <div className={`stage layout-${layout}`} style={{ transform: `scale(${scale})` }} data-testid="stage">
            <Background />
            <Scene key={`${index}-${runId}-${duration}`} ctx={ctx} />
            {preview && !RECORD && <Guide layout={layout} />}
          </div>
        </div>
        {hidden && !RECORD && <button className="btn reveal-btn" onClick={() => setHidden(false)} data-testid="show-controls">Show controls</button>}
      </div>
      {!hidden && (
        <Controls scenes={scenes} index={index} playing={playing} layout={layout} preview={preview} loop={loop} getProgress={getProgress}
          onPlayPause={() => setPlaying((p) => !p)} onRestart={restart} onPrev={prev} onNext={next} onGo={go}
          onFullscreen={fullscreen} onHide={() => setHidden(true)} onLayout={setLayout} onPreview={() => setPreview((p) => !p)}
          onLoop={() => setLoop((l) => !l)} onDuration={setDuration} onResetDurations={resetDurations} />
      )}
    </div>
  )
}
