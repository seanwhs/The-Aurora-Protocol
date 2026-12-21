import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { gates } from './data'
import { BOUNDS, input, world } from './input'
import { useDrill } from './store'
import type { Gate } from './types'

const SPEED = 5.6
const NEAR = 3.5
const NPC_COLORS: Record<string, string> = {
  Hassan: '#d9922b', Raj: '#e0745a', Devi: '#c27af0', Nadia: '#f0b44a', Arjun: '#6f8ff0', 'Mei Lin': '#e86a9a',
  'Kopi Bot': '#9fb3c8', 'Auntie Lim': '#9bd0a8', Marshall: '#8aa0b8', Mira: '#2fb5a0',
}
const ROBOTS = new Set(['Kopi Bot', 'Marshall'])

// Circular colliders the player cannot walk through.
const COLLIDERS: { x: number; z: number; r: number }[] = [
  ...gates.map((g) => ({ x: g.position[0], z: g.position[1], r: 1.35 })),
  { x: -2.8, z: 0.2, r: 1.0 }, { x: 2.8, z: 0.2, r: 1.0 }, { x: 0, z: -1.6, r: 1.0 },
  { x: -10.4, z: -1.2, r: 1.0 }, { x: -10.4, z: 0.6, r: 1.0 }, { x: -10.4, z: 2.2, r: 1.0 },
  { x: 10.3, z: 0, r: 1.1 },
]

function useTex(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 256, repeat?: [number, number]) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    draw(c.getContext('2d')!, w, h)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
    return t
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}


/** A text label drawn to a canvas and shown as a sprite: no DOM, so it unmounts cleanly. */
function Label({ lines, border, bg = 'rgba(8,13,27,0.88)', color = '#ffffff', position, width = 2.5 }: {
  lines: string[]; border: string; bg?: string; color?: string; position: [number, number, number]; width?: number
}) {
  const key = lines.join('|') + border + bg + color
  const { tex, aspect } = useMemo(() => {
    const W = 512, rows = lines.length, H = 64 + rows * 54
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const x = c.getContext('2d')!
    const r = 26
    x.fillStyle = bg; x.strokeStyle = border; x.lineWidth = 8
    x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, r); x.fill(); x.stroke()
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'
    lines.forEach((l, i) => { x.font = `${i === 0 ? 'bold 46px' : '36px'} system-ui, sans-serif`; x.globalAlpha = i === 0 ? 1 : 0.8; x.fillText(l, W / 2, 46 + i * 54 + 14) })
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return { tex: t, aspect: H / W }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <sprite position={position} scale={[width, width * aspect, 1]} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthTest={false} fog={false} />
    </sprite>
  )
}

// ───────────────────────── Sky ─────────────────────────
function Sky({ reduce }: { reduce: boolean }) {
  const sky = useTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#03060f'); g.addColorStop(0.55, '#0a1230'); g.addColorStop(1, '#16264f')
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; ctx.fillRect(Math.random() * w, Math.random() * h * 0.8, 1.5, 1.5) }
    // a faint skyline of glass towers
    ctx.fillStyle = '#0b1530'
    for (let i = 0; i < 18; i++) { const bw = 20 + Math.random() * 26, bh = 20 + Math.random() * 70; ctx.fillRect(i * (w / 18), h - bh, bw, bh) }
  }, 512, 256)
  const ribbon = useTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
  }, 64, 256)
  const ribbons = useRef<(THREE.Mesh | null)[]>([])
  const colors = ['#2fe0b0', '#8b7cf8', '#3fd0e0', '#e87ac8']
  useFrame(({ clock }) => {
    const gi = useDrill.getState().gateIndex
    const intensity = reduce ? 0.5 : 0.25 + 0.75 * (gi / gates.length)
    const t = clock.elapsedTime
    ribbons.current.forEach((m, i) => {
      if (!m) return
      const mat = m.material as THREE.MeshBasicMaterial
      mat.opacity = intensity * (reduce ? 0.6 : 0.45 + 0.3 * Math.sin(t * 0.6 + i * 1.7))
      if (!reduce) { m.position.x = Math.sin(t * 0.08 + i) * 5; m.rotation.z = Math.sin(t * 0.17 + i) * 0.06; m.scale.y = 1 + 0.18 * Math.sin(t * 0.45 + i) }
    })
  })
  return (
    <group position={[0, 0, -16]}>
      <mesh position={[0, 8, 0]}><planeGeometry args={[80, 30]} /><meshBasicMaterial map={sky} fog={false} /></mesh>
      {colors.map((c, i) => (
        <mesh key={c} ref={(m) => { ribbons.current[i] = m }} position={[i * 3 - 4, 10 + (i % 2) * 1.5, 3 - i * 1.2]}>
          <planeGeometry args={[34, 11]} />
          <meshBasicMaterial map={ribbon} color={c} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </group>
  )
}

// ───────────────────────── People ─────────────────────────
function Person({ name, color, robot = false, facePlayer = true, position, scale = 1, reduce }: {
  name: string; color: string; robot?: boolean; facePlayer?: boolean; position?: [number, number, number]; scale?: number; reduce: boolean
}) {
  const g = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const seed = useMemo(() => name.length * 1.3, [name])
  useFrame(({ clock }) => {
    if (!g.current || !body.current) return
    if (facePlayer) {
      const wp = g.current.getWorldPosition(new THREE.Vector3())
      const dx = world.x - wp.x, dz = world.z - wp.z
      if (dx * dx + dz * dz < 64) {
        const target = Math.atan2(dx, dz)
        let d = target - g.current.rotation.y
        d = Math.atan2(Math.sin(d), Math.cos(d))
        g.current.rotation.y += d * 0.08
      }
    }
    if (!reduce) body.current.position.y = 0.04 * Math.sin(clock.elapsedTime * 1.8 + seed)
  })
  return (
    <group ref={g} position={position} scale={scale}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}><circleGeometry args={[0.5, 20]} /><meshBasicMaterial color="#000" transparent opacity={0.35} /></mesh>
      <group ref={body}>
        {robot ? (
          <>
            <RoundedBox args={[0.8, 0.9, 0.6]} radius={0.12} position={[0, 0.75, 0]}><meshStandardMaterial color={color} metalness={0.3} roughness={0.5} /></RoundedBox>
            <RoundedBox args={[0.62, 0.45, 0.5]} radius={0.1} position={[0, 1.45, 0]}><meshStandardMaterial color="#d6e0ea" /></RoundedBox>
            <mesh position={[-0.14, 1.48, 0.26]}><sphereGeometry args={[0.07, 10, 10]} /><meshBasicMaterial color="#2fe0b0" /></mesh>
            <mesh position={[0.14, 1.48, 0.26]}><sphereGeometry args={[0.07, 10, 10]} /><meshBasicMaterial color="#2fe0b0" /></mesh>
          </>
        ) : (
          <>
            <mesh position={[0, 0.8, 0]}><capsuleGeometry args={[0.3, 0.7, 6, 14]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
            <mesh position={[0, 1.62, 0]}><sphereGeometry args={[0.25, 18, 18]} /><meshStandardMaterial color="#e2b690" roughness={0.8} /></mesh>
            <mesh position={[0, 1.76, -0.02]}><sphereGeometry args={[0.26, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1c1c28" /></mesh>
          </>
        )}
      </group>
    </group>
  )
}

// ───────────────────────── Props for each gate ─────────────────────────
const M = ({ c, e = 0, r = 0.6 }: { c: string; e?: number; r?: number }) => <meshStandardMaterial color={c} emissive={e ? c : '#000'} emissiveIntensity={e} roughness={r} />

function Prop({ kind, color, reduce }: { kind: string; color: string; reduce: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const belt = useRef<THREE.Group>(null)
  useFrame(({ clock }, dt) => {
    if (reduce) return
    if (spin.current) spin.current.rotation.y += dt * 0.8
    if (belt.current) belt.current.children.forEach((c, i) => { c.position.x = ((clock.elapsedTime * 0.6 + i * 0.5) % 2.4) - 1.2 })
  })
  switch (kind) {
    case 'press': return (<group><mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.8, 0.8, 0.08, 24]} /><M c="#7a5a3c" /></mesh><mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.08, 0.08, 0.7, 8]} /><M c="#5a4028" /></mesh><mesh rotation-x={-Math.PI / 2} position={[0, 0.75, 0]}><planeGeometry args={[0.8, 0.6]} /><meshStandardMaterial color="#fffdf0" /></mesh><group ref={spin} position={[0, 1.05, 0]}><mesh><torusGeometry args={[0.22, 0.03, 8, 24]} /><M c={color} e={0.8} /></mesh><mesh position={[0, 0, 0]}><coneGeometry args={[0.07, 0.34, 6]} /><M c="#ff7a70" e={0.4} /></mesh></group></group>)
    case 'cadres': return (<group ref={spin} position={[0, 1.1, 0]}><mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.85, 0.06, 10, 40]} /><M c={color} e={0.7} /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.85, 0, Math.sin((i / 5) * Math.PI * 2) * 0.85]}><sphereGeometry args={[0.14, 12, 12]} /><M c="#fff" e={0.5} /></mesh>)}</group>)
    case 'ledger': return (<group><RoundedBox args={[1.0, 1.0, 0.6]} radius={0.05} position={[0, 0.5, 0]}><M c="#3a4a6a" /></RoundedBox><group position={[0, 1.08, 0]} rotation-x={-0.5}><mesh position={[-0.28, 0, 0]} rotation-z={0.08}><boxGeometry args={[0.55, 0.04, 0.7]} /><M c="#f1ead7" /></mesh><mesh position={[0.28, 0, 0]} rotation-z={-0.08}><boxGeometry args={[0.55, 0.04, 0.7]} /><M c="#f1ead7" /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.28, 0.03, -0.25 + i * 0.16]}><boxGeometry args={[0.4, 0.01, 0.02]} /><M c={color} e={0.5} /></mesh>)}</group></group>)
    case 'prompt': return (<group><RoundedBox args={[1.1, 0.7, 0.7]} radius={0.06} position={[0, 0.35, 0]}><M c="#34415f" /></RoundedBox>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.76 + i * 0.05, 0]} rotation-y={i * 0.25}><boxGeometry args={[0.55, 0.04, 0.38]} /><M c={i === 2 ? color : '#f1ead7'} e={i === 2 ? 0.5 : 0} /></mesh>)}</group>)
    case 'harness': return (<group><RoundedBox args={[1.5, 1.3, 0.4]} radius={0.04} position={[0, 0.65, 0]}><M c="#2c3a58" /></RoundedBox>{[-0.45, 0, 0.45].map((x, i) => <group key={x} position={[x, 0.85, 0.24]}><mesh><cylinderGeometry args={[0.1, 0.1, 0.6, 12]} /><meshStandardMaterial color="#cfe8f5" transparent opacity={0.55} /></mesh><mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.09, 10, 10]} /><M c={i === 1 ? '#ff7a70' : '#5be0a5'} e={1} /></mesh></group>)}</group>)
    case 'agents': return (<group><mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.55, 0.65, 0.7, 20]} /><M c="#3b2f5e" /></mesh><mesh position={[0, 0.78, 0]}><cylinderGeometry args={[0.26, 0.26, 0.12, 20]} /><M c="#ff3b30" e={0.9} /></mesh>{[-1.1, 0, 1.1].map((x, i) => <group key={x} position={[x, 0, 1.1]} rotation-y={(i - 1) * -0.4}><RoundedBox args={[0.4, 0.4, 0.35]} radius={0.06} position={[0, 0.35, 0]}><M c={color} /></RoundedBox><mesh position={[0, 0.68, 0]}><sphereGeometry args={[0.15, 10, 10]} /><M c="#e8f0fa" /></mesh></group>)}</group>)
    case 'route': return (<group><RoundedBox args={[2.6, 0.5, 0.8]} radius={0.05} position={[0, 0.3, 0]}><M c="#2c3550" /></RoundedBox><group ref={belt} position={[0, 0.66, 0]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[i * 0.5 - 1.2, 0, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.14, 0.14, 0.06, 14]} /><M c="#f5c542" e={0.5} /></mesh>)}</group></group>)
    case 'reflex': return (<group><mesh position={[-0.5, 0.95, 0]}><sphereGeometry args={[0.22, 16, 16]} /><M c="#f5c542" e={0.9} /></mesh><mesh position={[0.45, 1.05, 0]}><sphereGeometry args={[0.42, 20, 20]} /><M c="#8b7cf8" e={0.5} /></mesh><mesh position={[0, 1.0, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.04, 0.04, 0.9, 8]} /><M c="#c9d4e6" /></mesh><group position={[0, 0.45, 0.2]}>{['#5be0a5', '#f5b82e', '#ff7a70'].map((c, i) => <mesh key={c} position={[(i - 1) * 0.55, 0, 0]}><boxGeometry args={[0.5, 0.12, 0.12]} /><M c={c} e={0.7} /></mesh>)}</group><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.5, 0.6, 0.4, 16]} /><M c="#2c3550" /></mesh></group>)
    case 'home': return (<group><mesh position={[0, 0.5, 0]}><boxGeometry args={[1.5, 1.0, 1.2]} /><M c="#e8dcc4" /></mesh><mesh position={[0, 1.35, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.25, 0.8, 4]} /><M c={color} e={0.2} /></mesh><mesh position={[0, 0.38, 0.61]}><boxGeometry args={[0.4, 0.75, 0.04]} /><M c="#3a2a1a" /></mesh><group ref={spin} position={[0.9, 0.9, 0.9]} scale={0.7}><mesh><torusGeometry args={[0.1, 0.03, 8, 16]} /><M c="#f5c542" e={0.9} /></mesh></group></group>)
    case 'proofs': return (<group ref={spin}>{[0, 1, 2].map((i) => <group key={i} position={[Math.cos((i / 3) * Math.PI * 2) * 0.95, 0, Math.sin((i / 3) * Math.PI * 2) * 0.95]}><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.22, 0.26, 0.6, 12]} /><M c="#3a4466" /></mesh><mesh position={[0, 0.8, 0]} rotation={[0.5, 0.5, 0]}><boxGeometry args={[0.32, 0.32, 0.32]} /><M c={color} e={1} /></mesh></group>)}</group>)
    default: return null
  }
}

function Station({ gate, index, reduce }: { gate: Gate; index: number; reduce: boolean }) {
  const gateIndex = useDrill((s) => s.gateIndex)
  const state = index < gateIndex ? 'done' : index === gateIndex ? 'active' : 'locked'
  const ring = useRef<THREE.Mesh>(null)
  const beam = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const p = state === 'active' && !reduce ? 0.6 + 0.4 * Math.sin(clock.elapsedTime * 3) : 1
    if (ring.current) (ring.current.material as THREE.MeshBasicMaterial).opacity = state === 'active' ? p : state === 'done' ? 0.8 : 0.35
    if (beam.current) { beam.current.visible = state === 'active'; (beam.current.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.08 * p }
  })
  const ringColor = state === 'done' ? '#35d08a' : state === 'active' ? gate.color : '#4a5578'
  const [x, z] = gate.position
  const approach = () => { if (useDrill.getState().phase === 'play') input.target = { x, z: z + (z > 0 ? -2.6 : 2.6) } }
  return (
    <group position={[x, 0, z]} onPointerDown={(e) => { e.stopPropagation(); approach() }}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}><ringGeometry args={[1.9, 2.25, 48]} /><meshBasicMaterial color={ringColor} transparent opacity={0.6} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}><circleGeometry args={[1.9, 40]} /><meshBasicMaterial color={ringColor} transparent opacity={0.08} /></mesh>
      <mesh ref={beam} position={[0, 3, 0]} visible={false}><cylinderGeometry args={[0.9, 0.9, 6, 20, 1, true]} /><meshBasicMaterial color={gate.color} transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <Prop kind={gate.prop} color={gate.color} reduce={reduce} />
      <Person name={gate.npc} color={NPC_COLORS[gate.npc] ?? '#aab'} robot={ROBOTS.has(gate.npc)} position={[1.5, 0, z > 0 ? -0.6 : 0.6]} reduce={reduce} />
      <Label position={[0, 3.5, 0]} lines={[`${index + 1} · ${gate.lens}${state === 'done' ? '  ✓' : state === 'locked' ? '  (locked)' : ''}`, gate.npc]} border={ringColor} />
    </group>
  )
}

// ───────────────────────── Room ─────────────────────────
function Room({ reduce }: { reduce: boolean }) {
  const tiles = useTex((ctx, w, h) => {
    ctx.fillStyle = '#4a5568'; ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#3d4759'; ctx.fillRect(0, 0, w / 2, h / 2); ctx.fillRect(w / 2, h / 2, w / 2, h / 2)
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, w, h)
  }, 64, 64, [13, 9])
  const floor = useRef<THREE.Mesh>(null)
  const onFloor = (e: { point: THREE.Vector3; stopPropagation: () => void }) => {
    if (useDrill.getState().phase !== 'play') return
    e.stopPropagation()
    input.target = { x: THREE.MathUtils.clamp(e.point.x, -BOUNDS.x, BOUNDS.x), z: THREE.MathUtils.clamp(e.point.z, BOUNDS.zMin, BOUNDS.zMax) }
  }
  return (
    <>
      <mesh ref={floor} rotation-x={-Math.PI / 2} position={[0, 0, 0]} onPointerDown={onFloor}><planeGeometry args={[26, 18]} /><meshStandardMaterial map={tiles} roughness={0.85} /></mesh>
      <mesh position={[0, -0.25, 0]}><boxGeometry args={[26.4, 0.5, 18.4]} /><meshStandardMaterial color="#2a3248" /></mesh>
      {/* low kopitiam wall + railing along the open back */}
      <mesh position={[0, 0.5, -8.7]}><boxGeometry args={[26.4, 1, 0.4]} /><meshStandardMaterial color="#35405c" /></mesh>
      {[-12, -8, -4, 0, 4, 8, 12].map((x) => <mesh key={x} position={[x, 1.6, -8.7]}><boxGeometry args={[0.2, 1.2, 0.2]} /><meshStandardMaterial color="#4a577a" /></mesh>)}
      <mesh position={[0, 2.2, -8.7]}><boxGeometry args={[26.4, 0.12, 0.2]} /><meshStandardMaterial color="#4a577a" /></mesh>
      {/* kopi counter */}
      <group position={[-10.4, 0, 0.5]}>
        <RoundedBox args={[1.4, 1.1, 4.4]} radius={0.06} position={[0, 0.55, 0]}><meshStandardMaterial color="#6b4a2f" /></RoundedBox>
        {[-1.4, -0.3, 0.8, 1.6].map((z, i) => <mesh key={z} position={[0, 1.2, z]}><cylinderGeometry args={[0.12, 0.1, 0.2, 10]} /><meshStandardMaterial color={i % 2 ? '#fff' : '#e8dcc4'} /></mesh>)}
        <Label position={[0, 2.6, 0]} lines={['Kopi counter']} border="#c98a3c" color="#ffd9a0" width={1.7} />
      </group>
      {/* kopitiam tables */}
      {[[-2.8, 0.2], [2.8, 0.2], [0, -1.6]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.78, 0]}><cylinderGeometry args={[0.8, 0.8, 0.07, 24]} /><meshStandardMaterial color="#c9b79a" /></mesh>
          <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.07, 0.07, 0.76, 8]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1 + 0.4) * 1.2, 0.25, Math.sin(i * 2.1 + 0.4) * 1.2]}><cylinderGeometry args={[0.22, 0.22, 0.5, 10]} /><meshStandardMaterial color="#8a3d33" /></mesh>)}
        </group>
      ))}
      {/* Pallimpsest: the mirror deployment */}
      <group position={[10.3, 0, 0]}>
        <RoundedBox args={[1.2, 1.7, 1.6]} radius={0.08} position={[0, 0.85, 0]}><meshStandardMaterial color="#1b1f2e" /></RoundedBox>
        <mesh position={[-0.61, 1.1, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[1.2, 0.8]} /><meshBasicMaterial color="#ff5a50" /></mesh>
        <Label position={[0, 2.8, 0]} lines={['Pallimpsest (mirror)']} border="#ff5a50" bg="rgba(40,8,12,0.9)" color="#ff9a92" width={2.3} />
      </group>
      <Person name="Hassan" color={NPC_COLORS.Hassan} position={[-11.5, 0, 0.5]} reduce={reduce} />
      {gates.map((g, i) => <Station key={g.id} gate={g} index={i} reduce={reduce} />)}
    </>
  )
}

// ───────────────────────── Player + camera ─────────────────────────
function Player({ reduce }: { reduce: boolean }) {
  const g = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  const moving = useRef(false)

  useEffect(() => { world.x = 0; world.z = 2.2; input.target = null }, [])

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = useDrill.getState()
    let dx = 0, dz = 0
    if (s.phase === 'play') {
      const k = input.keys
      if (k.has('w') || k.has('arrowup')) dz -= 1
      if (k.has('s') || k.has('arrowdown')) dz += 1
      if (k.has('a') || k.has('arrowleft')) dx -= 1
      if (k.has('d') || k.has('arrowright')) dx += 1
      dx += input.stick.x; dz += input.stick.y
      if (dx || dz) input.target = null
      else if (input.target) {
        const tx = input.target.x - world.x, tz = input.target.z - world.z
        if (tx * tx + tz * tz < 0.04) input.target = null
        else { dx = tx; dz = tz }
      }
    } else input.target = null
    const len = Math.hypot(dx, dz)
    moving.current = len > 0.01
    if (moving.current) {
      const m = Math.min(1, len) > 0 ? 1 : 0
      dx = (dx / len) * SPEED * dt * m; dz = (dz / len) * SPEED * dt * m
      let nx = world.x + dx, nz = world.z + dz
      for (const c of COLLIDERS) {
        const ox = nx - c.x, oz = nz - c.z
        const d = Math.hypot(ox, oz), min = c.r + 0.4
        if (d < min && d > 0.0001) { nx = c.x + (ox / d) * min; nz = c.z + (oz / d) * min }
      }
      world.x = THREE.MathUtils.clamp(nx, -BOUNDS.x, BOUNDS.x)
      world.z = THREE.MathUtils.clamp(nz, BOUNDS.zMin, BOUNDS.zMax)
      if (g.current) {
        const target = Math.atan2(dx, dz)
        let d = target - g.current.rotation.y
        d = Math.atan2(Math.sin(d), Math.cos(d))
        g.current.rotation.y += d * 0.25
      }
    }
    if (g.current) g.current.position.set(world.x, 0, world.z)
    if (body.current) body.current.position.y = moving.current && !reduce ? 0.06 * Math.abs(Math.sin(clock.elapsedTime * 12)) : 0

    // nearest unlocked-or-not gate in reach
    let near: string | null = null, best = NEAR
    for (const gate of gates) {
      const d = Math.hypot(gate.position[0] - world.x, gate.position[1] - world.z)
      if (d < best) { best = d; near = gate.id }
    }
    if (s.near !== near) useDrill.setState({ near })

    // follow camera
    const tx = world.x * 0.8, tz = world.z
    camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 4)
    camera.position.z += (tz + 14.5 - camera.position.z) * Math.min(1, dt * 4)
    camera.position.y += (13 - camera.position.y) * Math.min(1, dt * 3)
    look.current.set(camera.position.x, 0.6, camera.position.z - 14)
    camera.lookAt(look.current)
  })

  return (
    <group ref={g} position={[0, 0, 2.2]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}><circleGeometry args={[0.55, 20]} /><meshBasicMaterial color="#000" transparent opacity={0.4} /></mesh>
      <group ref={body}>
        <mesh position={[0, 0.82, 0]}><capsuleGeometry args={[0.32, 0.7, 6, 14]} /><meshStandardMaterial color="#26c6da" roughness={0.6} /></mesh>
        <mesh position={[0, 1.66, 0]}><sphereGeometry args={[0.26, 18, 18]} /><meshStandardMaterial color="#e2b690" /></mesh>
        <mesh position={[0, 1.8, -0.02]}><sphereGeometry args={[0.27, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#14141e" /></mesh>
        {/* on-call headset */}
        <mesh position={[0, 1.72, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.28, 0.025, 6, 20, Math.PI]} /><meshStandardMaterial color="#e8f0fa" /></mesh>
        <mesh position={[0.3, 1.62, 0.04]}><sphereGeometry args={[0.07, 8, 8]} /><meshStandardMaterial color="#ffc933" emissive="#ffc933" emissiveIntensity={0.6} /></mesh>
      </group>
      <Label position={[0, 2.7, 0]} lines={['You · Jia Hui']} border="#26c6da" bg="rgba(38,198,218,0.95)" color="#04222a" width={1.9} />
    </group>
  )
}

function Lights() {
  const gateIndex = useDrill((s) => s.gateIndex)
  const gate = gates[Math.min(gateIndex, gates.length - 1)]
  return (
    <>
      <ambientLight intensity={0.85} color="#9db4ff" />
      <hemisphereLight args={['#bcd0ff', '#3b3350', 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={1.1} color="#ffe9cf" />
      <pointLight position={[-9, 3.2, 0.5]} intensity={40} distance={16} color="#ffb766" />
      <pointLight position={[gate.position[0], 3.4, gate.position[1]]} intensity={45} distance={9} color={gate.color} />
    </>
  )
}

export default function World({ reduce, low }: { reduce: boolean; low: boolean }) {
  useEffect(() => {
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return
      const k = e.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        if (useDrill.getState().phase === 'play') e.preventDefault()
        input.keys.add(k)
      }
    }
    const up = (e: KeyboardEvent) => input.keys.delete(e.key.toLowerCase())
    const blur = () => input.keys.clear()
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); input.keys.clear() }
  }, [])
  return (
    <Canvas dpr={low ? 1 : [1, 1.6]} camera={{ position: [0, 13, 16.7], fov: 40, near: 0.1, far: 120 }} gl={{ antialias: !low, powerPreference: low ? 'low-power' : 'default' }} aria-hidden>
      <color attach="background" args={['#050914']} />
      <fog attach="fog" args={['#070c1c', 30, 70]} />
      <Lights />
      <Sky reduce={reduce} />
      <Room reduce={reduce} />
      <Player reduce={reduce} />
    </Canvas>
  )
}
