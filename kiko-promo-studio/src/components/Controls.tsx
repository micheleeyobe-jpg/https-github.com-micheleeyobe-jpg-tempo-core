import { useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Maximize, EyeOff, ScanEye, Repeat } from 'lucide-react'
import type { Layout, SceneDef } from '../config'

interface Props {
  scenes: SceneDef[]
  index: number
  playing: boolean
  layout: Layout
  preview: boolean
  loop: boolean
  getProgress: () => number
  onPlayPause: () => void
  onRestart: () => void
  onPrev: () => void
  onNext: () => void
  onGo: (i: number) => void
  onFullscreen: () => void
  onHide: () => void
  onLayout: (l: Layout) => void
  onPreview: () => void
  onLoop: () => void
  onDuration: (i: number, sec: number) => void
  onResetDurations: () => void
}

export function Controls(p: Props) {
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([])
  useEffect(() => {
    let raf = 0
    const tick = () => {
      fillRefs.current.forEach((el, i) => { if (el) el.style.width = i < p.index ? '100%' : i === p.index ? `${p.getProgress() * 100}%` : '0%' })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [p.index, p.getProgress])

  const layouts: { id: Layout; label: string }[] = [
    { id: 'left', label: 'Presenter left' }, { id: 'center', label: 'Presenter centre' }, { id: 'right', label: 'Presenter right' },
  ]
  return (
    <div className="controls" role="toolbar" aria-label="Presentation controls" data-testid="controls">
      <div className="scene-tabs">
        {p.scenes.map((s, i) => (
          <button key={s.id} className={`tab${i === p.index ? ' active' : ''}`} onClick={() => p.onGo(i)} data-testid={`scene-${i + 1}`}>
            {i + 1}. {s.title}<span className="fill" ref={(el) => { fillRefs.current[i] = el }} />
          </button>
        ))}
      </div>
      <div className="row">
        <button className="btn" onClick={p.onPrev} aria-label="Previous scene" data-testid="prev"><SkipBack size={15} />Prev</button>
        <button className="btn" onClick={p.onPlayPause} aria-label={p.playing ? 'Pause' : 'Play'} data-testid="playpause">{p.playing ? <Pause size={15} /> : <Play size={15} />}{p.playing ? 'Pause' : 'Play'}</button>
        <button className="btn" onClick={p.onNext} aria-label="Next scene" data-testid="next"><SkipForward size={15} />Next</button>
        <button className="btn" onClick={p.onRestart} aria-label="Restart" data-testid="restart"><RotateCcw size={15} />Restart</button>
        <button className={`btn${p.loop ? ' on' : ''}`} onClick={p.onLoop} aria-pressed={p.loop} data-testid="loop"><Repeat size={15} />Loop</button>
        <span style={{ width: 8 }} />
        {layouts.map((l) => (
          <button key={l.id} className={`btn${p.layout === l.id ? ' on' : ''}`} onClick={() => p.onLayout(l.id)} aria-pressed={p.layout === l.id} data-testid={`layout-${l.id}`}>{l.label}</button>
        ))}
        <span style={{ width: 8 }} />
        <button className={`btn${p.preview ? ' on' : ''}`} onClick={p.onPreview} aria-pressed={p.preview} data-testid="preview"><ScanEye size={15} />Preview guides</button>
        <button className="btn" onClick={p.onFullscreen} data-testid="fullscreen"><Maximize size={15} />Full screen</button>
        <button className="btn" onClick={p.onHide} data-testid="hide"><EyeOff size={15} />Hide controls</button>
      </div>
      <div className="durations">
        <span>Scene seconds:</span>
        {p.scenes.map((s, i) => (
          <label key={s.id}>{i + 1}
            <input type="number" min={5} max={60} value={s.duration} aria-label={`Scene ${i + 1} duration in seconds`} data-testid={`dur-${i + 1}`}
              onChange={(e) => p.onDuration(i, Number(e.target.value))} />
          </label>
        ))}
        <button className="btn" onClick={p.onResetDurations}>Reset</button>
        <span>Total {p.scenes.reduce((a, s) => a + s.duration, 0)}s. Keys: Space, ←/→, F, H, R</span>
      </div>
    </div>
  )
}
