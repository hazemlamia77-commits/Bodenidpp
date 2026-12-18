import { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Edges, Float, OrbitControls } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import { Building2, MousePointer2 } from 'lucide-react';

const towers = [
  { x: -2.2, z: 0.5, w: 0.85, d: 0.85, h: 3.2, color: '#414a78' },
  { x: -1.1, z: -0.8, w: 0.72, d: 0.72, h: 4.8, color: '#a88a4a' },
  { x: 0.1, z: 0.3, w: 1.05, d: 0.9, h: 6.2, color: '#303a68' },
  { x: 1.45, z: -0.5, w: 0.75, d: 0.75, h: 4.1, color: '#48547f' },
  { x: 2.25, z: 0.75, w: 0.65, d: 0.65, h: 2.8, color: '#a88a4a' },
  { x: -2.5, z: -1.4, w: 0.55, d: 0.55, h: 2.1, color: '#535e88' },
  { x: 1.1, z: 1.35, w: 0.65, d: 0.65, h: 2.5, color: '#3b466f' },
];

function Tower({ x, z, w, d, h, color, index, animated }) {
  const floors = Math.min(7, Math.floor(h * 1.15));
  return (
    <Float speed={animated ? 1.1 : 0} rotationIntensity={animated ? 0.04 : 0} floatIntensity={animated ? 0.16 : 0} floatingRange={[-0.025, 0.025]}>
      <group position={[x, 0, z]}>
        <mesh position={[0, h / 2, 0]} castShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.13} metalness={0.28} roughness={0.3} />
          <Edges color={index % 3 === 1 ? '#f3d99c' : '#b99a5b'} threshold={15} />
        </mesh>
        <mesh position={[0, h + 0.18, 0]}>
          <boxGeometry args={[w * 0.55, 0.36, d * 0.55]} />
          <meshStandardMaterial color="#b59655" emissive="#6b4f1f" emissiveIntensity={0.18} metalness={0.45} roughness={0.24} />
        </mesh>
        {index === 2 && (
          <mesh position={[0, h + 0.85, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.1, 8]} />
            <meshStandardMaterial color="#e2c67f" emissive="#8a6a2f" emissiveIntensity={0.35} metalness={0.55} roughness={0.2} />
          </mesh>
        )}
        {Array.from({ length: floors }, (_, floor) => (
          <group key={floor}>
            {[-0.29, 0, 0.29].map((column, columnIndex) => (
              <mesh key={`front-${columnIndex}`} position={[column * w, 0.55 + floor * 0.72, d / 2 + 0.012]}>
                <boxGeometry args={[w * 0.18, 0.17, 0.018]} />
                <meshBasicMaterial color={(floor + columnIndex) % 4 === 0 ? '#f5d88f' : '#a9b9e8'} transparent opacity={(floor + columnIndex) % 3 === 0 ? 0.95 : 0.62} />
              </mesh>
            ))}
            {[-0.22, 0.22].map((column, columnIndex) => (
              <mesh key={`side-${columnIndex}`} position={[w / 2 + 0.012, 0.55 + floor * 0.72, column * d]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[d * 0.22, 0.17, 0.018]} />
                <meshBasicMaterial color={(floor + columnIndex) % 3 === 0 ? '#f5d88f' : '#91a5d8'} transparent opacity={0.68} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </Float>
  );
}

function CityModel({ animated }) {
  return (
    <group rotation={[0, -0.45, 0]} position={[0, -1.7, 0]}>
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <cylinderGeometry args={[3.75, 3.95, 0.24, 64]} />
        <meshStandardMaterial color="#222754" emissive="#111333" emissiveIntensity={0.2} metalness={0.3} roughness={0.32} />
        <Edges color="#c5a564" />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.25, 3.29, 64]} />
        <meshBasicMaterial color="#b59655" transparent opacity={0.78} />
      </mesh>
      {towers.map((tower, index) => <Tower key={index} {...tower} index={index} animated={animated} />)}
      <ContactShadows position={[0, 0.04, 0]} opacity={0.38} scale={12} blur={2.4} far={5} color="#000000" />
    </group>
  );
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="scene-fallback"><Building2 size={70} /><span>BODENDIP · DUBAI</span></div>;
    return this.props.children;
  }
}

export default function Scene3D() {
  const reduceMotion = useReducedMotion();
  const animated = !reduceMotion;
  return (
    <div className="scene-3d" dir="ltr">
      <SceneBoundary>
        <Canvas shadows dpr={[1, 1.5]} camera={{ position: [7.5, 5.2, 9], fov: 42 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
          <ambientLight intensity={2.1} />
          <hemisphereLight args={['#e5e7ff', '#17152f', 1.8]} />
          <directionalLight position={[4, 8, 5]} intensity={3.8} color="#fff1d2" castShadow />
          <directionalLight position={[-4, 3, 5]} intensity={1.6} color="#9aa8ff" />
          <pointLight position={[-5, 2, -3]} intensity={35} color="#7779c9" />
          <pointLight position={[3, 1, 4]} intensity={22} color="#d7b56d" />
          <Suspense fallback={null}><CityModel animated={animated} /></Suspense>
          <OrbitControls makeDefault enableZoom={false} enablePan={false} autoRotate={animated} autoRotateSpeed={0.55} minPolarAngle={Math.PI / 3.4} maxPolarAngle={Math.PI / 2.05} target={[0, 1.1, 0]} />
        </Canvas>
      </SceneBoundary>
      <div className="scene-hint"><MousePointer2 size={14} />اسحب لتدوير المجسم</div>
      <span className="scene-caption">BODENDIP · VIRTUAL DISTRICT · 01</span>
    </div>
  );
}
