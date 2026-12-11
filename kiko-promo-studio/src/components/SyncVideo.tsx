import { useEffect, useRef } from 'react'
import type { VideoAsset } from '../config'

let ext: 'mp4' | 'webm' | null = null
/** Chrome/Safari get H.264 MP4; Chromium builds without proprietary codecs (e.g. Playwright) get WebM. */
export function videoExt() {
  if (!ext) ext = document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') ? 'mp4' : 'webm'
  return ext
}
export const videoUrl = (name: string) => `/assets/video/${name}.${videoExt()}`
export const posterUrl = (name: string) => `/assets/video/${name}.jpg`

/**
 * Plays the [start,end] slice of a recording in a loop, following the presenter's play/pause.
 * Calls onTime(t) every frame (in recording seconds) so captions can follow what is on screen.
 */
export function SyncVideo({ asset, playing, active = true, onTime }: { asset: VideoAsset; playing: boolean; active?: boolean; onTime?: (t: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  const onTimeRef = useRef(onTime)
  onTimeRef.current = onTime

  useEffect(() => {
    const v = ref.current!
    let raf = 0
    const seekStart = () => { v.currentTime = asset.start }
    v.addEventListener('loadedmetadata', seekStart)
    const tick = () => {
      if (v.currentTime >= asset.end - 0.05) { if (asset.hold) { if (!v.paused) v.pause() } else v.currentTime = asset.start }
      onTimeRef.current?.(v.currentTime)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    if (v.readyState >= 1) seekStart()
    return () => { cancelAnimationFrame(raf); v.removeEventListener('loadedmetadata', seekStart) }
  }, [asset])

  useEffect(() => {
    const v = ref.current!
    if (playing && active) v.play().catch(() => {})
    else v.pause()
    if (!active && v.readyState >= 1) v.currentTime = asset.start
  }, [playing, active, asset])

  return <video ref={ref} src={videoUrl(asset.name)} poster={posterUrl(asset.name)} muted playsInline preload="auto" loop={false} data-video={asset.name} />
}
