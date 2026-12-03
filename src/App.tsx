import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, PerspectiveCamera, Float } from '@react-three/drei'
import * as THREE from 'three'
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, ChevronDown, CircleGauge, Cog, Gauge, Layers3, Menu, Pause, Play, RotateCcw, Ruler, ShieldAlert, ShieldCheck, Sparkles, Target, Weight, X, Zap } from 'lucide-react'

const I = 0.00524511
type ModelProps = { rpm: number; running: boolean; section: boolean }

function FlywheelModel({ rpm, running, section }: ModelProps) {
  const group = useRef<THREE.Group>(null)
  const profile = useMemo(() => [
    new THREE.Vector2(0, -0.224), new THREE.Vector2(1, -0.224),
    new THREE.Vector2(1, 0.224), new THREE.Vector2(0.304, 0.224),
    new THREE.Vector2(0.304, 0), new THREE.Vector2(0.128, 0),
    new THREE.Vector2(0.128, -0.208), new THREE.Vector2(0, -0.208),
  ], [])
  const geometry = useMemo(() => new THREE.LatheGeometry(profile, 160), [profile])
  useFrame((_, delta) => {
    if (group.current && running) group.current.rotation.y += delta * Math.min(rpm / 300, 3) * 0.72
  })
  return <group ref={group} scale={1.18}>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial color="#9ca8a7" metalness={0.96} roughness={0.29} clearcoat={0.9} clearcoatRoughness={0.12} reflectivity={1} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.215, 0]}>
      <torusGeometry args={[0.985, 0.009, 10, 160]} />
      <meshStandardMaterial color="#edf2ef" metalness={1} roughness={0.18} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.215, 0]}>
      <torusGeometry args={[0.985, 0.009, 10, 160]} />
      <meshStandardMaterial color="#657273" metalness={0.95} roughness={0.25} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.224, 0]}>
      <torusGeometry args={[0.304, section ? 0.009 : 0.004, 10, 120]} />
      <meshStandardMaterial color={section ? '#e5b66d' : '#596365'} metalness={0.8} roughness={0.28} emissive={section ? '#6d4317' : '#000000'} emissiveIntensity={section ? 0.6 : 0} />
    </mesh>
    {/* Fine concentric turning marks: surface finish detail only, not added geometry. */}
    {Array.from({ length: 11 }, (_, i) => 0.39 + i * 0.054).map((radius, i) => (
      <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.2245, 0]}>
        <torusGeometry args={[radius, 0.00115, 5, 160]} />
        <meshStandardMaterial color={i % 2 ? '#7d8988' : '#d0d7d2'} metalness={1} roughness={0.34} />
      </mesh>
    ))}
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <torusGeometry args={[0.128, section ? 0.008 : 0.003, 10, 100]} />
      <meshStandardMaterial color={section ? '#e5b66d' : '#4a5556'} metalness={0.8} roughness={0.25} emissive={section ? '#6d4317' : '#000000'} emissiveIntensity={section ? 0.6 : 0} />
    </mesh>
    {section && <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.115, 0]}><torusGeometry args={[0.304, 0.012, 10, 120]} /><meshBasicMaterial color="#e5b66d" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.105, 0]}><torusGeometry args={[0.128, 0.01, 10, 100]} /><meshBasicMaterial color="#e5b66d" /></mesh>
    </group>}
  </group>
}

function Scene({ rpm, running, section, cameraKey }: ModelProps & { cameraKey: number }) {
  return <>
    <color attach="background" args={['#111719']} />
    <PerspectiveCamera key={cameraKey} makeDefault position={[3.15, 2.55, 4.1]} fov={32} />
    <ambientLight intensity={0.42} />
    <spotLight position={[4, 6, 4]} intensity={155} angle={0.32} penumbra={0.95} castShadow />
    <spotLight position={[-4, 2, -3]} intensity={82} color="#b9c9c4" angle={0.55} />
    <pointLight position={[0, -2, 3]} intensity={24} color="#e5b66d" /><pointLight position={[2, 1, -3]} intensity={22} color="#dce5df" />
    <Float speed={0.6} rotationIntensity={0.025} floatIntensity={0.08}><FlywheelModel rpm={rpm} running={running} section={section} /></Float>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.12, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} /><meshStandardMaterial color="#171e20" metalness={0.42} roughness={0.72} />
    </mesh>
    <gridHelper args={[8, 40, '#465254', '#263033']} position={[0, -1.1, 0]} />
    <ContactShadows position={[0, -1.1, 0]} opacity={0.48} scale={5} blur={2.8} far={3} />
    <Environment preset="warehouse" />
    <OrbitControls enablePan={false} minDistance={2.45} maxDistance={7} minPolarAngle={0.35} maxPolarAngle={2.65} />
  </>
}

const steps = [
  { n: '01', title: 'Raw stock inspection', detail: 'Confirm the stock material, inspect for visible defects and record starting dimensions before machining.', tools: 'Steel stock · Vernier caliper · Surface marker', check: 'Material identity and stock allowance' },
  { n: '02', title: 'Facing & datum setup', detail: 'Face the first side, reverse the workpiece and establish a reliable reference face for the final 28 mm thickness.', tools: 'Lathe · Facing tool · Micrometer', check: 'Parallel faces and thickness allowance' },
  { n: '03', title: 'External turning', detail: 'Turn the outside diameter to Ø125 mm, maintaining concentricity with the established datum.', tools: 'Lathe · Turning tool · Outside micrometer', check: 'Ø125 mm outside diameter' },
  { n: '04', title: 'Pilot drilling & boring', detail: 'Locate the centre, create the pilot hole and machine the concentric stepped recesses from the same face.', tools: 'Drill · Boring bar · Depth gauge', check: 'Ø38 × 14 mm and Ø16 × 13 mm — verify drawing' },
  { n: '05', title: 'Deburring & finishing', detail: 'Remove sharp edges carefully, clean the part and prepare all surfaces for final inspection.', tools: 'Deburring tool · Abrasive paper · Cleaning cloth', check: 'No sharp burrs or visible machining damage' },
  { n: '06', title: 'Final inspection', detail: 'Measure all critical dimensions, record actual mass and compare the finished component against the approved drawing.', tools: 'Caliper · Micrometer · Depth gauge · Scale', check: 'Dimensional inspection record' },
]

function App() {
  const [rpm, setRpm] = useState(300)
  const [running, setRunning] = useState(true)
  const [section, setSection] = useState(false)
  const [activeProcess, setActiveProcess] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cameraKey, setCameraKey] = useState(0)
  const [presentationMode, setPresentationMode] = useState(false)
  useEffect(() => {
    const syncFullscreen = () => setPresentationMode(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])
  const togglePresentation = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch {
      setPresentationMode(false)
    }
  }
  const [activeTab, setActiveTab] = useState('geometry')
  const omega = rpm * 2 * Math.PI / 60
  const energy = 0.5 * I * omega * omega
  const momentum = I * omega
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false) }

  return <main className={presentationMode ? "presentation-mode" : ""}>
    <div className="topline"><span>MECHANICAL ENGINEERING / STAGE III</span><span>DESIGN STUDY · 2026</span></div>
    <nav className="nav">
      <a className="brand" href="#top"><span className="brand-mark">F</span><span>FLYWHEEL<span className="brand-sub">ENGINEERING EXPERIENCE 2026</span></span></a>
      <div className={'nav-links ' + (menuOpen ? 'open' : '')}>
        <button onClick={() => scrollTo('model')}>3D MODEL</button><button onClick={() => scrollTo('engineering')}>ENGINEERING</button><button onClick={() => scrollTo('process')}>WORKSHOP</button><button onClick={() => scrollTo('applications')}>APPLICATIONS</button>
      </div>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
      <button className="nav-cta" onClick={() => scrollTo('model')}>Launch 3D lab <ArrowUpRight size={15} /></button>
    </nav>

    <section className="hero" id="top">
      <div className="hero-backdrop">FLYWHEEL / 01</div>
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot" /> AN INTERACTIVE ENGINEERING STUDY</div>
        <h1>THE ART OF<br /><span>ROTATION.</span></h1>
        <p className="hero-lead">One component. A world of engineering. Explore the geometry, physics and manufacturing logic behind a flywheel — built as an interactive digital experience.</p>
        <div className="hero-actions"><button className="primary-btn" onClick={() => scrollTo('model')}>Explore the flywheel <ArrowDown size={16} /></button><span className="hero-note">01 — DESIGN / 02 — PHYSICS / 03 — PROCESS</span></div>
        <div className="hero-stamp"><span>ENGINEERED</span><strong>TO<br />STORE<br />ENERGY.</strong><span>MECHANICAL SYSTEMS · 2026</span></div>
      </div>
      <div className="hero-side"><div className="hero-index"><span>FEATURED COMPONENT</span><strong>FW—125</strong><small>STEEL / TURNED DISC</small></div><div className="hero-vertical">ENGINEERING EXPERIENCE · UNIVERSITY PROJECT</div></div>
    </section>

    <section className="opening-team" aria-label="Project team">
      <div className="opening-team-head">
        <div><span className="section-kicker">THE PEOPLE BEHIND THE PROJECT</span><h2>MEET THE <em>TEAM.</em></h2></div>
        <span className="opening-team-code">FW—125 / TEAM ROSTER</span>
      </div>
      <div className="opening-team-grid">
        <article className="opening-member"><span className="member-index">01</span><div><strong lang="ar">محمد مهدي مؤيد</strong><small>70_A</small></div><span className="member-mark">M</span></article>
        <article className="opening-member"><span className="member-index">02</span><div><strong lang="ar">محمد عبد الغني عبد الرزاق</strong><small>65_A</small></div><span className="member-mark">M</span></article>
        <article className="opening-member"><span className="member-index">03</span><div><strong lang="ar">مصطفى احمد سعيد</strong><small>74_A</small></div><span className="member-mark">M</span></article>
        <article className="opening-member featured-member"><span className="member-index">04</span><div><strong lang="ar">مهدي صلاح يحيى</strong><small>79_A</small></div><span className="member-mark">M</span></article>
      </div>
    </section>

    <section className="model-section" id="model">
      <div className="model-head"><div><div className="section-kicker">01 / INTERACTIVE DIGITAL TWIN</div><h2>MEET THE <em>FLYWHEEL.</em></h2></div><p>Drag to inspect. Change the virtual speed. Switch on the section guide to understand the stepped recess.</p></div>
      <div className="model-stage">
        <div className="model-meta"><span>FIG. 01 — PARAMETRIC FORM</span><span className="model-meta-center">Ø125 × 28 MM · STEEL STUDY</span><button className="presentation-toggle" onClick={togglePresentation}>{presentationMode ? 'EXIT PRESENTATION' : 'ENTER PRESENTATION'} <ArrowUpRight size={13}/></button></div>
        <div className="canvas-wrap">
          <Canvas shadows dpr={[1, 1.7]}><Scene rpm={rpm} running={running} section={section} cameraKey={cameraKey} /></Canvas>
          <div className="model-crosshair">+</div><div className="model-callout callout-a"><span>01</span> OUTER RIM <b>Ø125 mm</b></div><div className="model-callout callout-b"><span>02</span> STEPPED RECESS <b>Ø38 / Ø16</b></div><div className="model-caption">DIGITAL MODEL · NOT TO SCALE FOR INSPECTION</div>
        </div>
        <div className="model-toolbar">
          <button className={running ? 'tool-active' : ''} onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />}{running ? 'PAUSE' : 'ROTATE'}</button>
          <button className={section ? 'tool-active' : ''} onClick={() => setSection(!section)}><Layers3 size={15} />{section ? 'HIDE SECTION GUIDE' : 'SECTION GUIDE'}</button>
          <button onClick={() => { setCameraKey(v => v + 1); setRpm(300); setRunning(true); setSection(false) }}><RotateCcw size={15} />RESET VIEW</button><span>TOUCH / DRAG TO ORBIT · PINCH TO ZOOM</span>
        </div>
        <div className="simulation">
          <div className="simulation-title"><div><span className="section-kicker">VIRTUAL ROTATION CONTROL</span><strong>{rpm.toLocaleString()} <small>RPM</small></strong></div><div className="sim-state"><span className={running ? 'sim-dot active' : 'sim-dot'} />{running ? 'SIMULATION ACTIVE' : 'PAUSED'}</div></div>
          <input aria-label="Virtual rotational speed in RPM" type="range" min="0" max="900" step="10" value={rpm} onChange={e => setRpm(Number(e.target.value))} />
          <div className="range-labels"><span>0 RPM</span><span>450 RPM</span><span>900 RPM</span></div>
          <div className="simulation-context"><span>LIVE ENGINEERING TELEMETRY</span><span>INERTIA BASIS · 0.00524511 kg·m²</span></div>
          <div className="simulation-readouts">
            <div><span>ANGULAR VELOCITY</span><strong>{omega.toFixed(2)} <small>rad/s</small></strong></div>
            <div><span>THEORETICAL ENERGY</span><strong>{energy.toFixed(2)} <small>J</small></strong></div>
            <div><span>ANGULAR MOMENTUM</span><strong>{momentum.toFixed(3)} <small>kg·m²/s</small></strong></div>
          </div>
          <p className="simulation-note"><ShieldAlert size={14} /> Virtual calculation only. This slider does not authorise operating the physical exhibition part at any speed.</p>
        </div>
      </div>
    </section>

    <section className="manifesto section-pad"><div className="manifesto-mark">“</div><div className="section-kicker">THE ENGINEERING IDEA</div><h2>ROTATION IS MORE<br />THAN MOVEMENT.<br /><em>IT IS STORED ENERGY.</em></h2><p>A flywheel uses its moment of inertia to resist changes in rotational speed. Its mass distribution matters: material farther from the axis contributes more strongly to rotational inertia.</p><div className="manifesto-foot"><span>MECHANICAL PRINCIPLE / 01</span><span>DESIGN WITH PURPOSE ↗</span></div></section>

    <section className="engineering section-pad" id="engineering">
      <div className="section-kicker">02 / ENGINEERING INTELLIGENCE</div><div className="section-heading"><h2>EVERY DIMENSION<br />HAS A <em>REASON.</em></h2><p>Explore the geometry and theoretical performance using the dimensions interpreted from the project drawing.</p></div>
      <div className="metric-grid">
        <div className="metric-card"><Ruler /><strong>125 mm</strong><span>OUTER DIAMETER</span></div><div className="metric-card"><Layers3 /><strong>28 mm</strong><span>FINAL THICKNESS</span></div><div className="metric-card"><CircleGauge /><strong>38 / 16</strong><span>STEPPED RECESS · mm</span></div><div className="metric-card"><Weight /><strong>≈ 2.55 kg</strong><span>THEORETICAL MASS</span></div>
      </div>
      <div className="engineering-tabs">
        <div className="tab-list"><button className={activeTab === 'geometry' ? 'active' : ''} onClick={() => setActiveTab('geometry')}>01 / GEOMETRY</button><button className={activeTab === 'physics' ? 'active' : ''} onClick={() => setActiveTab('physics')}>02 / PHYSICS</button><button className={activeTab === 'material' ? 'active' : ''} onClick={() => setActiveTab('material')}>03 / MATERIAL</button></div>
        {activeTab === 'geometry' && <div className="engineering-panel">
          <div className="drawing-card"><div className="drawing-top"><span>FIG. 02 / SECTION A—A</span><span>SCHEMATIC · mm</span></div>
            <svg viewBox="0 0 540 310" role="img" aria-label="Schematic cross-section of a flywheel showing stepped recess dimensions">
              <defs><pattern id="hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="#9ba9a6" strokeWidth="1" /></pattern></defs>
              <path d="M75 55 H465 V250 H75 Z M170 55 V153 H250 V244 H290 V153 H370 V55" fill="url(#hatch)" fillRule="evenodd" stroke="#c7d2ce" strokeWidth="2"/>
              <path d="M75 42 V20 M465 42 V20 M75 27 H465" stroke="#e5b66d" strokeWidth="1.2"/><path d="M75 27 l8 -4 v8 z M465 27 l-8 -4 v8 z" fill="#e5b66d"/><text x="270" y="17" fill="#e5b66d" textAnchor="middle" fontSize="12">Ø125</text>
              <path d="M485 55 H505 M485 250 H505 M498 55 V250" stroke="#e5b66d" strokeWidth="1.2"/><text x="514" y="156" fill="#e5b66d" fontSize="12" transform="rotate(90 514 156)" textAnchor="middle">28</text>
              <path d="M170 68 V92 M370 68 V92 M170 82 H370" stroke="#a9b8b4" strokeWidth="1"/><text x="270" y="77" fill="#e6ece9" textAnchor="middle" fontSize="11">Ø38 · depth 14</text>
              <path d="M250 166 V190 M290 166 V190 M250 181 H290" stroke="#a9b8b4" strokeWidth="1"/><text x="270" y="207" fill="#e6ece9" textAnchor="middle" fontSize="10">Ø16</text>
              <text x="270" y="291" fill="#82908e" textAnchor="middle" fontSize="9">INTERPRETED SECTION — VERIFY AGAINST APPROVED DRAWING</text>
            </svg><div className="drawing-legend"><span><i /> SOLID MATERIAL</span><span><i className="void" /> MACHINED RECESS</span></div>
          </div>
          <div className="data-list"><span className="data-label">DESIGN DIMENSIONS</span><div className="dimension-row"><span>Outside diameter</span><b>Ø125 mm</b></div><div className="dimension-row"><span>Final thickness</span><b>28 mm</b></div><div className="dimension-row"><span>First recess</span><b>Ø38 × 14 mm</b></div><div className="dimension-row"><span>Second recess</span><b>Ø16 × 13 mm</b></div><div className="dimension-row"><span>Remaining base*</span><b>1 mm</b></div><div className="dimension-warning"><ShieldAlert size={15} /><span>*The 1 mm remaining thickness is a critical interpretation and must be checked with the actual drawing and supervisor before machining.</span></div></div>
        </div>}
        {activeTab === 'physics' && <div className="engineering-panel physics-panel"><div className="equation-card"><span>ROTATIONAL KINETIC ENERGY</span><strong>E = ½ Iω²</strong><p>Energy stored in rotation depends on the moment of inertia and the square of angular velocity.</p></div><div className="data-list"><span className="data-label">THEORETICAL REFERENCE VALUES</span><div className="dimension-row"><span>Estimated mass</span><b>2.552 kg</b></div><div className="dimension-row"><span>Axial moment of inertia</span><b>0.005245 kg·m²</b></div><div className="dimension-row"><span>Reference speed</span><b>300 rpm</b></div><div className="dimension-row"><span>Angular velocity</span><b>31.416 rad/s</b></div><div className="dimension-row"><span>Stored energy</span><b>2.59 J</b></div><p className="muted-note">Calculated from the interpreted geometry and assumed steel density. The virtual calculator above updates with the selected RPM.</p></div></div>}
        {activeTab === 'material' && <div className="engineering-panel physics-panel"><div className="equation-card"><span>MATERIAL MODEL</span><strong>ρ = 7,850 kg/m³</strong><p>Density assumption representative of common steel. The exact grade and actual density are not yet confirmed.</p></div><div className="data-list"><span className="data-label">CALCULATION ASSUMPTIONS</span><div className="dimension-row"><span>Material basis</span><b>Steel / iron assumption</b></div><div className="dimension-row"><span>Density used</span><b>7,850 kg/m³</b></div><div className="dimension-row"><span>Geometry model</span><b>Disc − stepped recesses</b></div><div className="dimension-row"><span>Mass result</span><b>≈ 2.552 kg</b></div><div className="dimension-row"><span>Verification</span><b>Weigh finished part</b></div><p className="muted-note">Replace assumed values with the supplier material certificate and measured finished-part mass when available.</p></div></div>}
      </div>
    </section>

    <section className="process-section section-pad" id="process">
      <div className="section-kicker">03 / THE WORKSHOP JOURNEY</div><div className="section-heading"><h2>FROM RAW STOCK<br />TO <em>PRECISION.</em></h2><p>Six proposed stages take the component from material inspection to final dimensional verification.</p></div>
      <div className="process-layout">
        <div className="process-index">{steps.map((step, i) => <button key={step.n} className={activeProcess === i ? 'selected' : ''} onClick={() => setActiveProcess(i)}><span>{step.n}</span><strong>{step.title}</strong><ChevronDown size={15} /></button>)}</div>
        <div className="process-detail"><div className="process-detail-top"><span>WORKSHOP STAGE / {steps[activeProcess].n}</span><Cog size={22} /></div><h3>{steps[activeProcess].title}</h3><p>{steps[activeProcess].detail}</p><div className="process-info"><div><span>TOOLS & EQUIPMENT</span><strong>{steps[activeProcess].tools}</strong></div><div><span>QUALITY GATE</span><strong>{steps[activeProcess].check}</strong></div></div><div className="process-progress"><span style={{ width: ((activeProcess + 1) / steps.length * 100) + '%' }} /></div><div className="process-next"><span>{activeProcess + 1} OF {steps.length} STAGES</span><button onClick={() => setActiveProcess((activeProcess + 1) % steps.length)}>NEXT STAGE <ArrowRight size={14} /></button></div></div>
      </div>
      <div className="quality-band"><BadgeCheck size={19} /><p><strong>QUALITY IS NOT THE LAST STEP.</strong> It is built into every operation — datum control, concentricity, depth measurement, deburring and final inspection.</p></div>
    </section>

    <section className="applications section-pad" id="applications">
      <div className="section-kicker">04 / ENGINEERING IN THE REAL WORLD</div><div className="section-heading"><h2>ONE PRINCIPLE.<br /><em>MANY SYSTEMS.</em></h2><p>Flywheels help regulate motion and store rotational energy across many mechanical applications.</p></div>
      <div className="application-grid">
        <article className="application-card"><span>01 / POWERTRAIN</span><Gauge /><h3>Reciprocating engines</h3><p>Help smooth cyclic torque fluctuations and support more uniform crankshaft rotation.</p></article>
        <article className="application-card"><span>02 / MANUFACTURING</span><Cog /><h3>Industrial presses</h3><p>Store energy between working strokes and release it during high-demand portions of a cycle.</p></article>
        <article className="application-card"><span>03 / ENERGY SYSTEMS</span><Zap /><h3>Flywheel storage</h3><p>Purpose-designed rotor systems can absorb and deliver energy through controlled acceleration and deceleration.</p></article>
      </div>
    </section>

    <section className="principle-band"><div className="principle-icon"><Target size={25} /></div><div><span>THE TAKEAWAY</span><h2>DESIGN. MACHINE. MEASURE. UNDERSTAND.</h2><p>A physical component becomes an engineering project when every dimension, process and assumption can be explained.</p></div></section>
    <section className="safety-strip"><ShieldCheck size={22} /><div><strong>SAFETY FIRST — STATIONARY EXHIBITION MODEL</strong><p>This digital experience is a virtual demonstration. Keep the physical flywheel stationary unless the material, remaining base thickness, balance, mounting, guarding and safe operating speed have been independently verified by the responsible supervisor.</p></div></section>
    <section className="team section-pad" id="team"><div className="section-kicker">05 / THE PEOPLE BEHIND THE ENGINEERING</div><div className="team-content"><div><h2>BUILT BY<br /><em>ENGINEERS.</em></h2><p>Four contributors. One engineering study. A shared focus on design, manufacturing and mechanical fundamentals.</p></div><div className="team-placeholder"><span>PROJECT ID / FW—125</span><strong>PROJECT TEAM · 2026</strong><small>Mechanical Engineering · Stage III</small><div className="team-rule" /></div></div></section>
    <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">F</span><span>FLYWHEEL<span className="brand-sub">ENGINEERING EXPERIENCE 2026</span></span></a><span>MECHANICAL ENGINEERING · 2026</span><button onClick={() => scrollTo('top')}>BACK TO TOP ↑</button></footer>
  </main>
}

export default App