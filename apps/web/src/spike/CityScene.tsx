import { CameraControls, Stats } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { FakeBuilding } from "./fake-city";
import { InstancedBuildings } from "./InstancedBuildings";

type Props = {
    buildings: FakeBuilding[]
    selectedId: number | null
    onSelect: (id: number | null) => void
}

/** Camera, lights, ground, buildings, and camera controls  */
export function CityScene({ buildings, selectedId, onSelect }: Props) {
    return (
        <Canvas
            camera={{ position: [60, 50, 60], fov: 45, near: 0.1, far: 1000 }}
            dpr={[1, 2]}
            onPointerMissed={() => onSelect(null)}
        >
            <color attach="background" args={["#0b1020"]}/>
            <ambientLight intensity={0.5}/>
            <directionalLight position={[30, 60, 20]} intensity={2}/>

            {/* Flat plane as ground, rotated to lie horizontally */}
            <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
                <planeGeometry args={[400, 400]}/>
                <meshStandardMaterial color="#1b2238"/>
            </mesh>

            <InstancedBuildings buildings={buildings} selectedId={selectedId} onSelect={onSelect}/>

            <CameraControls makeDefault maxPolarAngle={Math.PI / 2.1}/>
            <Stats/>
        </Canvas>
    )
}