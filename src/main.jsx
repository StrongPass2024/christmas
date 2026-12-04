import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { startScene } from './renderer.js'
import './style.css'

function Icon({ name }) {
  const paths = {
    replay: <><path d="M4 9a8 8 0 1 1 .7 7M4 4v5h5" /></>,
    pause: <><path d="M9 5v14M15 5v14" strokeWidth="3" /></>,
    play: <path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none" />,
  }
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Tree() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    scene.current = startScene(canvas.current, playing)
    return () => scene.current.dispose()
  }, [])

  useEffect(() => { scene.current.setPlaying(playing) }, [playing])

  function replay() {
    scene.current.replay()
    setPlaying(true)
  }

  return <main className="relative isolate h-dvh min-h-64 w-full overflow-hidden bg-[#030505] text-stone-200">
    <h1 className="sr-only">ต้นคริสต์มาสสามมิติจากตัวอักษร</h1>
    <canvas ref={canvas} tabIndex={0} role="img" aria-label="ต้นคริสต์มาสประดับดาวสีทองและของขวัญกลางหิมะ ลากหรือกดปุ่มลูกศรซ้ายและขวาเพื่อหมุนต้นไม้" className="block h-full w-full cursor-grab touch-none focus-visible:outline-1 focus-visible:outline-offset-[-3px] focus-visible:outline-amber-200 active:cursor-grabbing" />
    <div className="controls absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#0b1010]/95 p-1 shadow-xl" role="group" aria-label="ควบคุมแอนิเมชัน">
      <button type="button" className="control" onClick={() => setPlaying(v => !v)} aria-label={playing ? 'หยุดแอนิเมชันชั่วคราว' : 'เล่นแอนิเมชันต่อ'}><Icon name={playing ? 'pause' : 'play'} />{playing ? 'หยุด' : 'เล่นต่อ'}</button>
      <span aria-hidden="true" className="h-4 w-px bg-white/15" />
      <button type="button" className="control" onClick={replay}><Icon name="replay" />เล่นซ้ำ</button>
    </div>
  </main>
}

createRoot(document.getElementById('root')).render(<Tree />)
