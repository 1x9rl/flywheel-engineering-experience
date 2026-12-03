import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, PerspectiveCamera, Text } from '@react-three/drei'
import * as THREE from 'three'
import { Activity, ArrowDown, ArrowRight, Box, CircleGauge, Cog, Expand, Gauge, Layers3, Menu, Pause, Play, RotateCcw, Ruler, ShieldCheck, Sparkles, Weight, X } from 'lucide-react'

type FlywheelProps = { spinning: boolean; exploded: boolean }

function Flywheel({ spinning, exploded }: FlywheelProps) {
  const group = useRef<THREE.Group>(null)
  const rim = useRef<THREE.Mesh>(null)
  const hub = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (group.current && spinning) group.current.rotation.y += delta * 1.05
    if (rim.current) rim.current.position.y = THREE.MathUtils.damp(rim.current.position.y, exploded ? 0.16 : 0, 5, delta)
    if (hub.current) hub.current.position.y = THREE.MathUtils.damp(hub.current.position.y, exploded ? -0.15 : -0.005, 5, delta)
  })

  const ringGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.absarc(0, 0, 1, 0, Math.PI * 2, false)
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.128, 0, Math.PI * 2, true)
    shape.holes.push(hole)
    return new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 96 })
  }, [])

  return (
    <group ref={group} rotation={[Math.PI / 2, 0, 0]} scale={0.78}>
      <mesh ref={rim} geometry={ringGeometry} castShadow receiveShadow position={[0, 0, -0.11]}>
        <meshStandardMaterial color="#92999c" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh ref={hub} position={[0, 0, -0.005]} castShadow>
        <cylinderGeometry args={[0.205, 0.205, 0.13, 96]} />
        <meshStandardMaterial color="#b9c0c2" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.067]}>
        <cylinderGeometry args={[0.128, 0.128, 0.015, 96]} />
        <meshStandardMaterial color="#202629" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0, 0.078]}>
        <cylinderGeometry args={[0.08, 0.08, 0.008, 64]} />
        <meshStandardMaterial color="#080a0b" metalness={0.25} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, -0.126]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.205, 0.009, 12, 96]} />
        <meshStandardMaterial color="#d5d9d8" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0, -0.12]}>
        <torusGeometry args={[0.78, 0.012, 12, 128]} />
        <meshStandardMaterial color="#e0e4e3" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <torusGeometry args={[0.78, 0.012, 12, 128]} />
        <meshStandardMaterial color="#e0e4e3" metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  )
}

function Scene({ spinning, exploded }: FlywheelProps) {
  return (
    <>
      <color attach="background" args={['#171a1c']} />
      <PerspectiveCamera makeDefault position={[2.8, 2.15, 3.3]} fov={34} />
      <ambientLight intensity={0.65} />
      <spotLight position={[4, 6, 4]} intensity={100} angle={0.35} penumbra={0.8} castShadow />
      <pointLight position={[-4, -1, -3]} intensity={18} color="#7d9ba4" />
      <Flywheel spinning={spinning} exploded={exploded} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#202426" metalness={0.35} roughness={0.72} />
      </mesh>
      <gridHelper args={[8, 32, '#3c4548', '#292f31']} position={[0, -1.01, 0]} />
      <ContactShadows position={[0, -1, 0]} opacity={0.45} scale={5} blur={2.5} far={3} />
      <Environment preset="warehouse" />
      <OrbitControls enablePan={false} minDistance={2.5} maxDistance={7} minPolarAngle={0.35} maxPolarAngle={2.65} />
    </>
  )
}

const specs = [
  { icon: Ruler, value: '125 mm', label: 'Outer diameter' },
  { icon: Layers3, value: '28 mm', label: 'Final thickness' },
  { icon: CircleGauge, value: '38 / 16 mm', label: 'Stepped bore' },
  { icon: Weight, value: '≈ 2.55 kg', label: 'Estimated mass' },
]

const steps = [
  ['01', 'Facing', 'Prepare both faces and establish a clean reference surface.'],
  ['02', 'Turning', 'Turn the outside diameter to Ø125 mm and finish the outer profile.'],
  ['03', 'Drilling & boring', 'Machine the concentric stepped recess: Ø38 mm and Ø16 mm.'],
  ['04', 'Finishing', 'Deburr edges, inspect dimensions and verify the final thickness.'],
]

function App() {
  const [spinning, setSpinning] = useState(true)
  const [exploded, setExploded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'physics' | 'process'>('overview')

  const energy = (0.5 * 0.00524511 * Math.pow((300 * 2 * Math.PI) / 60, 2)).toFixed(2)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#top" aria-label="Flywheel home"><span className="brand-mark">F</span><span>FLYWHEEL<span className="brand-sub">ENGINEERING EXPERIENCE 2026</span></span></a>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <button onClick={() => scrollTo('experience')}>Experience</button>
          <button onClick={() => scrollTo('engineering')}>Engineering</button>
          <button onClick={() => scrollTo('manufacturing')}>Manufacturing</button>
          <button onClick={() => scrollTo('team')}>Team</button>
        </div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
        <button className="nav-cta" onClick={() => scrollTo('experience')}>Explore model <ArrowRight size={15} /></button>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> MECHANICAL ENGINEERING / 2026</div>
          <h1>POWER IN<br /><span>ROTATION.</span></h1>
          <p className="hero-lead">A closer look at the flywheel — a deceptively simple machine element that stores rotational energy through mass and motion.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => scrollTo('experience')}>Enter experience <ArrowDown size={16} /></button>
            <span className="hero-note">DESIGN · PHYSICS · PROCESS</span>
          </div>
          <div className="hero-index"><strong>01</strong><span> / 03 &nbsp; ENGINEERING OBJECTS</span></div>
        </div>
        <div className="hero-visual" id="experience">
          <div className="model-label"><span>FIG. 01</span><span>INTERACTIVE 3D MODEL</span></div>
          <div className="canvas-wrap">
            <Canvas shadows dpr={[1, 1.7]}>
              <Scene spinning={spinning} exploded={exploded} />
            </Canvas>
            <div className="axis-label axis-x">X — 125 mm</div>
            <div className="axis-label axis-y">Z — 28 mm</div>
            <div className="model-crosshair">+</div>
          </div>
          <div className="model-controls">
            <button onClick={() => setSpinning(!spinning)}>{spinning ? <Pause size={15} /> : <Play size={15} />}{spinning ? 'PAUSE ROTATION' : 'ROTATE MODEL'}</button>
            <button onClick={() => setExploded(!exploded)}><Expand size={15} />{exploded ? 'ASSEMBLE' : 'EXPLODE VIEW'}</button>
            <span>DRAG TO ORBIT · SCROLL TO ZOOM</span>
          </div>
        </div>
        <div className="hero-bottom"><span>DESIGNED TO STORE ENERGY</span><span>01 — 04 &nbsp; / &nbsp; SCROLL TO DISCOVER</span></div>
      </section>

      <section className="intro section-pad" id="engineering">
        <div className="section-kicker">01 / THE COMPONENT</div>
        <div className="intro-grid">
          <h2>STABILITY<br />BY <em>DESIGN.</em></h2>
          <div className="intro-text"><p>A flywheel is a rotating mechanical element designed to resist changes in rotational speed. By storing kinetic energy in its rotating mass, it helps smooth fluctuations and deliver more consistent motion.</p><p className="muted">This project presents a stationary exhibition model and an engineering study of its geometry, estimated mass and manufacturing route.</p></div>
        </div>
        <div className="spec-grid">
          {specs.map(({ icon: Icon, value, label }) => <div className="spec-card" key={label}><Icon size={19} /><strong>{value}</strong><span>{label}</span></div>)}
        </div>
      </section>

      <section className="engineering-section section-pad">
        <div className="section-kicker">02 / ENGINEERING NOTES</div>
        <div className="section-heading"><h2>BEHIND THE<br /><em>ROTATION.</em></h2><p>Explore the geometry, material assumptions and fundamental physics behind this component.</p></div>
        <div className="tab-bar">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>Geometry</button>
          <button className={activeTab === 'physics' ? 'active' : ''} onClick={() => setActiveTab('physics')}>Physics</button>
          <button className={activeTab === 'process' ? 'active' : ''} onClick={() => setActiveTab('process')}>Assumptions</button>
        </div>
        {activeTab === 'overview' && <div className="data-panel"><div className="data-main"><span className="data-label">DESIGN DIMENSIONS</span><div className="dimension-row"><span>Outer diameter</span><b>Ø125 mm</b></div><div className="dimension-row"><span>Final thickness</span><b>28 mm</b></div><div className="dimension-row"><span>First recess</span><b>Ø38 × 14 mm</b></div><div className="dimension-row"><span>Second recess</span><b>Ø16 × 13 mm</b></div><div className="dimension-row"><span>Remaining base</span><b>1 mm*</b></div></div><div className="formula-card"><Ruler size={22} /><span>CONCENTRIC STEPPED BORE</span><strong>38 <small>→</small> 16</strong><p>Two coaxial recess diameters machined from one face.</p><small>*Dimension interpretation must be verified against the final drawing and supervisor approval.</small></div></div>}
        {activeTab === 'physics' && <div className="data-panel"><div className="data-main"><span className="data-label">THEORETICAL RESULTS</span><div className="dimension-row"><span>Estimated mass</span><b>2.552 kg</b></div><div className="dimension-row"><span>Axial moment of inertia</span><b>0.005245 kg·m²</b></div><div className="dimension-row"><span>Illustrative speed</span><b>300 rpm</b></div><div className="dimension-row"><span>Angular velocity</span><b>31.416 rad/s</b></div><div className="dimension-row"><span>Stored kinetic energy</span><b>{energy} J</b></div></div><div className="formula-card"><Activity size={22} /><span>ROTATIONAL KINETIC ENERGY</span><strong>E = ½ Iω²</strong><p>Energy increases with the square of angular velocity.</p><small>300 rpm is an illustrative calculation only, not an approved operating speed.</small></div></div>}
        {activeTab === 'process' && <div className="data-panel"><div className="data-main"><span className="data-label">CALCULATION BASIS</span><div className="dimension-row"><span>Material assumption</span><b>Steel / iron</b></div><div className="dimension-row"><span>Density used</span><b>7,850 kg/m³</b></div><div className="dimension-row"><span>Geometry</span><b>Solid disc − recesses</b></div><div className="dimension-row"><span>Mass status</span><b>Estimated</b></div><div className="dimension-row"><span>Final verification</span><b>Required</b></div></div><div className="formula-card"><ShieldCheck size={22} /><span>ENGINEERING INTEGRITY</span><strong>Measure.<br />Verify.</strong><p>Actual mass and dimensions should be measured after machining.</p><small>Material grade and density must be confirmed before treating these values as final.</small></div></div>}
      </section>

      <section className="manufacturing section-pad" id="manufacturing">
        <div className="section-kicker">03 / FROM STOCK TO COMPONENT</div>
        <div className="section-heading"><h2>MADE WITH<br /><em>PRECISION.</em></h2><p>A proposed machining sequence for producing the exhibition component using conventional workshop processes.</p></div>
        <div className="process-list">
          {steps.map(([n, title, description]) => <div className="process-step" key={n}><span className="process-number">{n}</span><div><h3>{title}</h3><p>{description}</p></div><Cog size={20} /></div>)}
        </div>
        <div className="process-note"><Sparkles size={18} /><p>Quality checks: diameter, thickness, concentricity, recess depth, surface finish and edge condition.</p></div>
      </section>

      <section className="applications section-pad">
        <div className="section-kicker">04 / WHERE IT WORKS</div>
        <div className="section-heading"><h2>ENERGY IN<br /><em>EVERY CYCLE.</em></h2><p>Flywheels are used wherever rotational energy needs to be buffered, stabilised or delivered smoothly.</p></div>
        <div className="application-grid">
          <div className="application-card"><span>01</span><Gauge /><h3>Engines</h3><p>Help smooth cyclic torque variations in reciprocating engines.</p></div>
          <div className="application-card"><span>02</span><Activity /><h3>Industrial machinery</h3><p>Support more uniform rotation in presses and mechanical drives.</p></div>
          <div className="application-card"><span>03</span><Box /><h3>Energy storage</h3><p>Store and release energy through a high-speed rotating mass in purpose-designed systems.</p></div>
        </div>
      </section>

      <section className="safety-strip"><ShieldCheck size={22} /><div><strong>SAFETY FIRST — EXHIBITION MODEL</strong><p>This project is intended for stationary display. Do not spin the physical flywheel at high speed without engineering verification of material, balance, mounting, guarding and a safe operating limit.</p></div></section>

      <section className="team section-pad" id="team">
        <div className="section-kicker">05 / THE PEOPLE BEHIND IT</div>
        <div className="team-content"><div><h2>BUILT BY<br /><em>ENGINEERS.</em></h2><p>A student engineering project celebrating design thinking, manufacturing and mechanical fundamentals.</p></div><div className="team-placeholder"><span>PROJECT TEAM</span><strong>TEAM MEMBERS</strong><small>Names to be added</small></div></div>
      </section>

      <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">F</span><span>FLYWHEEL<span className="brand-sub">ENGINEERING EXPERIENCE 2026</span></span></a><span>MECHANICAL ENGINEERING · 2026</span><button onClick={() => scrollTo('top')}>BACK TO TOP ↑</button></footer>
    </main>
  )
}

export default App