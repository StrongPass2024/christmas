import { createModel, palette } from './geometry.js'

const symbols = '.,:;i+x*#@%&WM'
const glyphs = symbols.length
const tones = 7
const background = '#030505'
const clamp = (n, low, high) => Math.max(low, Math.min(high, n))

// Cache characters at the display resolution so animating the model only copies pixels.
function createAtlas(cellW, cellH) {
  const atlas = document.createElement('canvas')
  atlas.width = glyphs * cellW
  atlas.height = palette.length * tones * cellH
  const ctx = atlas.getContext('2d')
  ctx.font = `600 ${cellH}px Consolas, "Courier New", monospace`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  palette.forEach((color, index) => {
    for (let tone = 0; tone < tones; tone++) {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.21 + 0.79 * tone / (tones - 1)
      for (let k = 0; k < glyphs; k++) {
        ctx.fillText(symbols[k], (k+0.5)*cellW, (index*tones+tone+0.52)*cellH, cellW)
      }
    }
  })
  return atlas
}

export function startScene(canvas, initialPlaying) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const model = createModel()
  const flakes = Array.from({length: 165}, (_, i) => ({
    x: ((i * 0.6180339) % 1), y: ((i * 0.7548777) % 1), speed: 0.012 + (i % 6) * 0.003,
  }))
  let time = initialPlaying ? 0 : 8, angle = -0.09, playing = initialPlaying
  let width, height, cellW, cellH, cols, rows, scale, centerY, atlas, depths, pixels
  let handle = 0, previous = 0, dirty = true, drag = null

  function resize() {
    const box = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.width = Math.max(1, Math.round(box.width*dpr))
    height = canvas.height = Math.max(1, Math.round(box.height*dpr))
    const footerSpace = Math.min(80*dpr, height*0.18)
    const usableHeight = height-footerSpace
    scale = Math.min(width*0.88/3.48, usableHeight*0.90/4.48)
    centerY = (usableHeight + scale*3.79)/2
    cellH = Math.max(4, Math.round(scale*0.047))
    cellW = Math.max(3, Math.round(cellH*0.65))
    cols = Math.ceil(width/cellW)
    rows = Math.ceil(height/cellH)
    depths = new Float32Array(cols*rows)
    pixels = new Int32Array(cols*rows)
    atlas = createAtlas(cellW, cellH)
    paint()
    dirty = true
    schedule()
  }

  function paint() {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i]
      const x = ((f.x + Math.sin(time*0.19+i)*0.013 + 1)%1)*width
      const y = ((f.y + time*f.speed)%1)*height
      const size = Math.max(1, cellW*(i%7 === 0 ? 0.47 : 0.23))
      ctx.fillStyle = i%4 === 0 ? '#8faaa7' : '#41504f'
      ctx.fillRect(x, y, size, size)
      if (i%13 === 0) ctx.fillRect(x+size*0.4, y-size*0.45, size*0.3, size*1.9)
    }
    depths.fill(-Infinity)
    pixels.fill(-1)
    const cos = Math.cos(angle), sin = Math.sin(angle)
    // Slight downward camera tilt keeps all sides of the snowy base visible.
    for (const p of model) {
      const age = time - p.start
      if (age < 0) continue
      const blend = clamp(age/0.46, 0, 1), scatter = (1-blend)**2
      const x = p.x*cos + p.z*sin
      const z = p.z*cos - p.x*sin
      const y = p.y + scatter*(0.21+p.glyph*0.033)
      const gx = Math.floor((width*0.5 + scale*x*(1+scatter*0.18))/cellW)
      const gy = Math.floor((centerY - scale*(y*0.978-z*0.208))/cellH)
      if (gx<0 || gx>=cols || gy<0 || gy>=rows) continue
      const index = gy*cols + gx, depth = z*0.978 + y*0.208
      if (depth <= depths[index]) continue
      depths[index] = depth
      const shimmer = p.group ? 0.065*Math.sin(time*2.3+p.x*7+p.y*3) : 0
      const brightness = clamp((p.light + shimmer)*(0.25+0.75*blend), 0, 1)
      const tone = Math.round(brightness*(tones-1))
      const glyph = p.color < 4 ? 2 + p.glyph : 6 + p.glyph % (glyphs-6)
      pixels[index] = (p.color*tones + tone)*glyphs + glyph
    }
    for (let i=0; i<pixels.length; i++) {
      const code = pixels[i]
      if (code < 0) continue
      ctx.drawImage(atlas, (code%glyphs)*cellW, Math.floor(code/glyphs)*cellH, cellW, cellH,
        (i%cols)*cellW, Math.floor(i/cols)*cellH, cellW, cellH)
    }
  }

  function schedule() {
    if (!handle && !document.hidden) handle = requestAnimationFrame(frame)
  }
  function frame(now) {
    handle = 0
    if (dirty || now-previous >= 1000/30 - 1) {
      const dt = previous ? Math.min((now-previous)/1000, 0.12) : 0
      if (playing) {
        time += dt
        if (!drag) angle += dt*0.15
      }
      previous = now
      paint()
      dirty = false
    }
    if (playing) schedule()
  }
  function pointerDown(e) {
    if (!e.isPrimary || e.button!==0) return
    drag = { id: e.pointerId, x: e.clientX }
    canvas.setPointerCapture(e.pointerId)
  }
  function pointerMove(e) {
    if (drag?.id !== e.pointerId) return
    angle += (e.clientX-drag.x)*0.012
    drag.x = e.clientX
    dirty = true
    schedule()
  }
  function pointerUp(e) { if (drag?.id === e.pointerId) drag = null }
  function keyDown(e) {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    angle += e.key === 'ArrowLeft' ? -0.13 : 0.13
    dirty = true
    schedule()
  }
  function visibility() {
    if (document.hidden) { cancelAnimationFrame(handle); handle = 0 }
    else { previous = 0; dirty = true; schedule() }
  }
  const listeners = [['pointerdown',pointerDown],['pointermove',pointerMove],
    ['pointerup',pointerUp],['pointercancel',pointerUp],['lostpointercapture',pointerUp],['keydown',keyDown]]
  for (const [event, handler] of listeners) canvas.addEventListener(event, handler)
  document.addEventListener('visibilitychange', visibility)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    setPlaying(value) { playing = value; previous = 0; dirty = true; schedule() },
    replay() { time = 0; angle = -0.09; previous = 0; playing = true; dirty = true; schedule() },
    dispose() {
      cancelAnimationFrame(handle)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      for (const [event,handler] of listeners) canvas.removeEventListener(event,handler)
    },
  }
}
