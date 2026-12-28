import type { ThreeEvent } from "@react-three/fiber"
import { useLayoutEffect, useRef, useState } from "react"
import { Color, type InstancedMesh, Matrix4, Quaternion, Vector3 } from "three"
import type { FakeBuilding } from "./fake-city"

type Props = {
    buildings: FakeBuilding[]
    selectedId: number | null
    onSelect: (id: number | null) => void
}

const HOVER_COLOR = new Color("#ffffff")
const SELECTED_COLOR = new Color("#ff4fd8")

export function InstancedBuildings({ buildings, selectedId, onSelect }: Props) {
    const meshRef = useRef<InstancedMesh>(null)
    const [hoveredId, setHoveredId] = useState<number | null>(null)

    // Write each building's position and size into the instance matrices
    useLayoutEffect(() => {
        const mesh = meshRef.current
        if (mesh === null) return
        const matrix = new Matrix4()
        const rotation = new Quaternion() // identity: no rotation
        const position = new Vector3()
        const scale = new Vector3()

        for (const [index, building] of buildings.entries()) {
            // a unit box is centered on its origin, so we need to lift up by half the height
            // to make it look standing on the ground
            position.set(building.x, building.height / 2, building.z)
            scale.set(building.width, building.height, building.depth)
            mesh.setMatrixAt(index, matrix.compose(position, rotation, scale))
        }

        mesh.instanceMatrix.needsUpdate = true // tell three.js to reupload to GPU
        mesh.computeBoundingSphere() // needed so mouse picking sees every instance
    }, [buildings])

    // Color every building, then override the hovered and selected ones
    useLayoutEffect(() => {
        const mesh = meshRef.current
        if (mesh === null) return 
        const color = new Color()
        for (const [index, building] of buildings.entries()) {
            if (index === selectedId) color.copy(SELECTED_COLOR)
            else if (index === hoveredId) color.copy(HOVER_COLOR)
            else color.set(building.color)
            mesh.setColorAt(index, color)
        }
        if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true
    }, [buildings, hoveredId, selectedId])

    // Pointer events on an InstanceMesh report which instance was hit
    function handlePointerMove(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation() // only the closest building reacts, not ones behind it
        setHoveredId(event.instanceId ?? null)
    }

    function handleClick(event: ThreeEvent<PointerEvent>) {
        event.stopPropagation()
        onSelect(event.instanceId ?? null)
    }

    return (
        <instancedMesh
            ref={meshRef}
            args={[undefined, undefined, buildings.length]}
            onPointerMove={handlePointerMove}
            onPointerOut={() => setHoveredId(null)}
            onClick={handleClick}
        >
            <boxGeometry/>
            <meshStandardMaterial/>
        </instancedMesh>
    )
}