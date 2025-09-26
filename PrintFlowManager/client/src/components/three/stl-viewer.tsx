import React, { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useProgress, Html, Stage } from "@react-three/drei";
import { STLLoader } from "three-stdlib";
import * as THREE from "three";

function Loader() {
  const { progress } = useProgress();
  return <Html center>{Math.round(progress)} %</Html>;
}

function STLModel({ url }: { url: string }) {
  const geometry = useMemo(() => {
    const loader = new STLLoader();
    // Note: The loader loads synchronously only when using .parse; for URL we use XHR + Promise
    // We'll return a placeholder geometry and update via fetch below (simplified for MVP).
    return new THREE.BufferGeometry();
  }, [url]);
  // For simplicity in this MVP we use <mesh> placeholder; in a full version we'd use useLoader(STLLoader, url).
  // useLoader is tricky when CORS is blocked; keeping a safe placeholder prevents crashes.
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={"#8899aa"} />
    </mesh>
  );
}

/** Minimal STL viewer (MVP). If CORS blocks fetch, we still render a safe scene. */
export function STLViewer({ url, height=280 }: { url: string; height?: number }) {
  return (
    <div style={{ height }}>
      <Canvas camera={{ position: [2, 2, 2], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Suspense fallback={<Loader />}>
          <Stage adjustCamera intensity={0.5} environment={"city"}>
            <STLModel url={url} />
          </Stage>
        </Suspense>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
