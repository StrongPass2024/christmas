// Model coordinates use Y for height. Every surface sample becomes a printed glyph.
const TAU = Math.PI * 2
export const palette = [
  '#39775d', '#4ca263', '#69bc76', '#438d74', '#c88b4c',
  '#ffc653', '#e2473d', '#ff7460', '#659df3', '#bd83df',
  '#eb92b4', '#b1c9cd', '#d5e4db', '#75b8a4', '#f9e6ad',
]

export function createModel() {
  let seed = 18947
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const points = []
  function add(x, y, z, color, light, start, group = 0) {
    points.push({ x, y, z, color, light, start, group, glyph: Math.floor(random() * 10) })
  }

  // Overlapping skirts give the fir its irregular, layered silhouette.
  const tiers = Array.from({ length: 7 }, (_, i) => ({
    floor: 0.39 + i * 0.422, height: 0.97 - i * 0.041, radius: 1.31 - i * 0.171,
  }))
  function contour(y) {
    let r = 0
    for (const tier of tiers) {
      const t = (y - tier.floor) / tier.height
      if (t >= 0 && t <= 1) r = Math.max(r, tier.radius * (1 - t) ** 0.77)
    }
    return r
  }
  tiers.forEach(({ floor, height, radius }, i) => {
    const count = Math.round(4300 * radius * height)
    for (let n = 0; n < count; n++) {
      const t = 1 - Math.sqrt(random()), a = random() * TAU
      const branch = Math.cos(a * (12 - i) + 4 * t + i)
      const r = radius * (1 - t) ** 0.77 * (0.94 + 0.058 * branch + random() * 0.055)
      const y = floor + height * t + 0.058 * branch * (1 - t) + random() * 0.035
      const light = 0.32 + 0.42 * random() + 0.18 * Math.cos(a + 0.65)
      add(r * Math.cos(a), y, r * Math.sin(a), Math.floor(random() * 4), light, (3.6 - y) * 0.52 + random() * 0.6)
    }
  })

  // Snow under the tree, with a slightly uneven rim.
  for (let i = 0; i < 8200; i++) {
    const a = random() * TAU, r = Math.sqrt(random()) * 1.68
    add(r * Math.cos(a), 0.05 + random() * 0.024 - 0.042 * (r / 1.68) ** 4,
      r * Math.sin(a), random() < 0.7 ? 11 : 12, 0.32 + random() * 0.55, 1.8 + r * 0.4 + random() * 0.4)
  }

  // Five-point star sampled on two faceted faces.
  const crown = 3.83
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * TAU / 10, b = a + TAU / 10
    const r1 = i % 2 ? 0.12 : 0.274, r2 = i % 2 ? 0.274 : 0.12
    for (let j = 0; j < 120; j++) {
      let u = random(), v = random()
      if (u + v > 1) { u = 1 - u; v = 1 - v }
      const z = (1 - u - v) * 0.086 * (j % 2 ? 1 : -1)
      add(u*r1*Math.cos(a) + v*r2*Math.cos(b), crown + u*r1*Math.sin(a) + v*r2*Math.sin(b),
        z, i % 2 ? 5 : 14, 0.71 + random() * 0.28, 2.7 + random() * 0.45)
    }
  }

  // A double strand winds around the outside of the branches.
  for (let i = 0; i < 13500; i++) {
    const t = random(), a = t * TAU * 4.6 + 0.55
    const centerY = 0.49 + t * 3.04
    const edge = random(), y = centerY + edge * 0.057
    const r = Math.max(contour(centerY), (3.61-centerY)*0.335) + 0.033
    add(Math.cos(a)*r, y, Math.sin(a)*r, edge < 0.24 ? 5 : 6,
      0.55 + random()*0.38, 3.05 + (1-t)*1.45 + random()*0.16)
  }

  function sphere(x, y, z, radius, color, start) {
    const count = Math.ceil(radius * radius * 18000)
    for (let j = 0; j < count; j++) {
      const ny = random()*2-1, a = random()*TAU, h = Math.sqrt(1-ny*ny)
      const nx = h*Math.cos(a), nz = h*Math.sin(a)
      const lit = Math.max(0, -0.36*nx + 0.73*ny + 0.56*nz)
      const shine = lit > 0.90
      add(x+nx*radius, y+ny*radius, z+nz*radius, shine ? 14 : color,
        0.53 + 0.44*lit, start+random()*0.25, 1)
    }
  }
  const ornamentColors = [6,5,8,10,7,9,12]
  for (let level = 0; level < 6; level++) {
    const count = 13 - level*2
    for (let j = 0; j < count; j++) {
      const a = TAU*(j+0.35*random())/count + level*1.4
      const y = 0.62 + level*0.47 + random()*0.15
      const r = contour(y) + 0.065
      const radius = (0.128-level*0.009)*(0.85+random()*0.3)
      const x = Math.cos(a)*r, z = Math.sin(a)*r
      const start = 4.65 + random()*2.18
      sphere(x,y,z,radius,ornamentColors[(j+3*level)%ornamentColors.length],start)
      for (let s = 0; s < 20; s++) add(x+(random()-0.5)*0.045,y+radius+random()*0.031,z,5,0.8,start+0.12)
    }
  }

  const gifts = [
    [-1.1,0.77,0.38,0.38,0.31,9],[-0.53,1.18,0.46,0.39,0.36,1],
    [0.17,1.38,0.34,0.27,0.33,6],[0.83,1.02,0.40,0.35,0.37,8],
    [1.32,0.32,0.43,0.37,0.33,6],[-1.36,-0.19,0.33,0.32,0.31,8],
    [0.7,-1.18,0.4,0.28,0.38,9],[-0.61,-1.14,0.4,0.31,0.34,6],
  ]
  gifts.forEach(([x,z,w,h,d,color], index) => {
    const a = index*0.63 - 0.35, ca = Math.cos(a), sa = Math.sin(a)
    const start = 2.65 + index*0.19
    for (let j=0;j<1850;j++) {
      const face = j%5, u = random()-0.5, v = random()
      let dx,dy,dz,ribbon
      if (face < 2) { dx=u*w; dy=v*h; dz=(face ? -0.5:0.5)*d; ribbon=Math.abs(u)<0.077 }
      else if (face < 4) { dx=(face===2 ? -0.5:0.5)*w; dy=v*h; dz=u*d; ribbon=Math.abs(u)<0.077 }
      else { dx=u*w; dy=h; dz=(v-0.5)*d; ribbon=Math.abs(u)<0.077 || Math.abs(v-0.5)<0.077 }
      add(x+ca*dx-sa*dz,0.082+dy,z+sa*dx+ca*dz,ribbon ? 5 : color,0.48+0.09*face+random()*0.11,start+random()*0.36)
    }
    for(let j=0;j<400;j++){
      const theta = random()*TAU, side=j%2 ? 1 : -1
      const dx=side*(1+Math.cos(theta))*0.04
      add(x+ca*dx,0.10+h+Math.sin(theta)*0.03,z+sa*dx+(random()-0.5)*0.023,5,0.9,start+0.25)
    }
  })
  return points
}
