import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

// Illustrative examples only. No prices or nutrition values on purpose.
export const PRODUCTS = [
  ["Optimum Nutrition", "Gold Standard 100% Whey", "Whey blend (isolate, concentrate, peptides)", "Double Rich Chocolate", "#1d1d1f", "A widely known everyday whey."],
  ["MuscleBlaze", "Biozyme Performance Whey", "Whey protein blend", "Rich Chocolate", "#8b2f2a", "A performance-focused whey from an Indian brand."],
  ["Myprotein", "Impact Whey Protein", "Whey concentrate", "Vanilla", "#d8d2c2", "A simple whey often used in shakes."],
  ["Avvatar", "Whey Protein", "Whey protein", "Kulfi", "#24507a", "A whey range from an Indian dairy-based brand."]
].map(([brand, name, type, flavour, color, about]) => ({ brand, name, type, flavour, color, about }));

function Block({ at, size, color }) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

function Sign() {
  // Lettering is drawn on a canvas, so no extra image or font files are needed.
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(document.createElement("canvas"));
    t.image.width = 1024;
    t.image.height = 320;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

  useEffect(() => {
    const draw = () => {
      const c = texture.image.getContext("2d");
      c.fillStyle = "#141914";
      c.fillRect(0, 0, 1024, 320);
      c.strokeStyle = "#c8b58c";
      c.lineWidth = 8;
      c.strokeRect(18, 18, 988, 284);
      c.textAlign = "center";
      c.fillStyle = "#f1f0e9";
      c.font = "700 82px 'DM Sans', sans-serif";
      c.fillText("FITSPACE NUTRITION", 512, 155, 940);
      c.fillStyle = "#c8b58c";
      c.fillRect(312, 190, 400, 4);
      c.font = "500 38px 'DM Sans', sans-serif";
      c.fillText("PROTEIN • SUPPLEMENTS • RECOVERY", 512, 252, 940);
      texture.needsUpdate = true;
    };
    draw();
    document.fonts.ready.then(draw);
  }, [texture]);

  // Angled toward the entrance.
  return (
    <group position={[-0.27, 2.47, 0]} rotation={[0, -Math.PI / 2 - 0.5, 0]}>
      <Block at={[0, 0, -0.03]} size={[1.96, 0.66, 0.05]} color="#c8b58c" />
      <mesh>
        <planeGeometry args={[1.9, 0.6]} />
        <meshBasicMaterial map={texture} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

// Stands on the right wall, past the reception desk, in view from the doorway.
export function Rack({ onOpen }) {
  return (
    <group
      position={[8.62, 0.6, -2.1]}
      onClick={e => {
        e.stopPropagation();
        if (e.delta <= 5) onOpen();
      }}
    >
      <Sign />
      <Block at={[0.2, 1, 0]} size={[0.05, 2, 1.06]} color="#1d231c" />
      {[-0.52, 0.52].map(z => (
        <Block key={z} at={[0, 1, z]} size={[0.44, 2, 0.04]} color="#141914" />
      ))}
      <Block at={[-0.02, 2.05, 0]} size={[0.46, 0.1, 1.1]} color="#c8b58c" />
      {[0.15, 0.6, 1.05, 1.5].map((y, row) => (
        <group key={y}>
          <Block at={[0, y, 0]} size={[0.42, 0.04, 1]} color="#6b5537" />
          {[-0.36, -0.12, 0.12, 0.36].map((z, i) => {
            const product = PRODUCTS[(i + row) % PRODUCTS.length];
            return (
              <group key={z} position={[-0.06, y + 0.17, z]}>
                {[
                  [0, 0.09, 0.3, product.color],
                  [0, 0.092, 0.1, "#c8b58c"],
                  [0.17, 0.075, 0.04, "#f1f0e9"]
                ].map(([dy, r, h, color]) => (
                  <mesh key={dy + color} position={[0, dy, 0]} castShadow>
                    <cylinderGeometry args={[r, r, h, 16]} />
                    <meshStandardMaterial color={color} roughness={0.45} />
                  </mesh>
                ))}
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
}
