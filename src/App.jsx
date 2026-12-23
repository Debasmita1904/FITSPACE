
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, useGLTF, useAnimations } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, DoorOpen, Dumbbell, Info, Mouse, X } from "lucide-react";
import "./App.css";
import { Members, Receptionist } from "./Members.jsx";
import { PRICES } from "./prices.js";
import { Rack } from "./Rack.jsx";
import { Chat, Shop } from "./Panels.jsx";

const DATA = {
  Treadmill_13: ["Treadmill", "CARDIO", "A running station for warm-ups, incline work and endurance sessions.", ["Walking & running", "Incline training", "Cardio conditioning"]],
  Treadmill_14: ["Treadmill", "CARDIO", "A dedicated running station for interval and endurance sessions.", ["Running", "Intervals", "Endurance"]],
  Treadmill_15: ["Treadmill", "CARDIO", "A third cardio station for progressive running and warm-ups.", ["Warm-up", "Endurance", "Intervals"]],
  Rower_16: ["Rowing machine", "CARDIO", "Full-body conditioning combining leg drive, core engagement and upper-body pulling.", ["Full-body movement", "Low-impact cardio", "Power & endurance"]],
  Spin_Bike_17: ["Spin bike", "CARDIO", "Indoor cycling for resistance work, intervals and endurance training.", ["Adjustable resistance", "Cycling intervals", "Lower-body endurance"]],
  Dumbbell_Rack_19: ["Dumbbell rack", "FREE WEIGHTS", "A range of free weights for strength, accessory and unilateral training.", ["Free-weight training", "Progressive overload", "Full-body exercise"]],
  Adjustable_Bench_20: ["Adjustable bench", "STRENGTH", "A versatile bench for seated, incline, flat and supported strength exercises.", ["Flat & incline positions", "Dumbbell exercises", "Upper-body strength"]],
  Adjustable_Bench_21: ["Adjustable bench", "STRENGTH", "A second adjustable bench for supported free-weight exercises.", ["Multiple angles", "Free-weight support", "Strength training"]],
  Bench_Press_22: ["Bench press", "STRENGTH", "A compound upper-body station focused on chest, shoulders and triceps.", ["Compound lift", "Chest strength", "Upper-body training"]],
  Plate_Tree_23: ["Weight plate tree", "FREE WEIGHTS", "Organised plate storage beside the lifting area.", ["Plate storage", "Easy access", "Free-weight zone"]],
  Lifting_Platform_24: ["Lifting platform", "STRENGTH", "A dedicated area for controlled barbell and ground-based strength work.", ["Barbell training", "Stable lifting area", "Strength development"]],
  Cable_Crossover_25: ["Cable crossover", "STRENGTH", "A dual-cable station for adjustable resistance and multi-directional exercises.", ["Variable resistance", "Cable fly variations", "Functional strength"]],
  Lat_Pulldown_26: ["Lat pulldown", "STRENGTH", "A vertical pulling station targeting the back and supporting upper-body muscles.", ["Vertical pulling", "Back development", "Adjustable load"]],
  Mat_28: ["Training mat", "FLOOR WORK", "A cushioned surface for mobility, stretching, core work and floor exercises.", ["Mobility", "Core work", "Stretching"]],
  Step_34: ["Aerobic step", "FUNCTIONAL", "A compact platform for step-ups and low-impact cardio circuits.", ["Step-ups", "Conditioning", "Functional movement"]],
  Ball_38: ["Exercise ball", "FUNCTIONAL", "An instability tool for core work, balance and controlled mobility.", ["Core stability", "Balance", "Mobility"]]
};

// Camera start point: outside, facing the door. y = gym floor (0.6) + eye level.
const START = [5.05, 2.25, -10.6];

// Front wall and doorway, measured from gym-interior.glb.
const BODY = 0.25; // how much room the visitor takes up
const WALL = { from: -8.15 - BODY, to: -7.85 + BODY };
const DOORWAY = { minX: 4.58, maxX: 5.5 };
// Where the door leaf rests after swinging open.
const OPEN_DOOR = { x: 4.25, toZ: -6.25, halfWidth: 0.31 };

// Interior walls from the model: [minX, maxX, minZ, maxZ].
// The gaps between them are the real doorways.
const INNER_PAD = 0.18;
const INNER_WALLS = [
  [8.4, 9, -2.66, -1.54], // supplement rack
  [-9, -2.65, -3.66, -3.54], // studio wall, left of its doorway
  [-1.75, -0.95, -3.66, -3.54], // studio wall, right of its doorway
  [-1.84, -1.79, -3.55, -2.75], // studio door, standing open
  [-1.07, -0.93, -3.66, 5.55], // glass studio wall
  [-1.07, -0.93, 6.45, 8], // wall beside the changing area
  [-9, -0.95, 4.45, 4.56], // changing area wall
  [-1.84, -1.05, 6.36, 6.41] // changing area door, standing open
];

function isBlocked(x, z, canEnter) {
  const hitsInnerWall = INNER_WALLS.some(
    ([minX, maxX, minZ, maxZ]) =>
      x > minX - INNER_PAD &&
      x < maxX + INNER_PAD &&
      z > minZ - INNER_PAD &&
      z < maxZ + INNER_PAD
  );

  if (hitsInnerWall) return true;

  if (z > WALL.from && z < WALL.to) {
    return !canEnter || x < DOORWAY.minX || x > DOORWAY.maxX;
  }

  return (
    canEnter &&
    z >= WALL.to &&
    z < OPEN_DOOR.toZ &&
    Math.abs(x - OPEN_DOOR.x) < OPEN_DOOR.halfWidth
  );
}

function equipmentId(object) {
  let current = object;

  while (current) {
    if (current.userData?.equipmentId) {
      return current.userData.equipmentId;
    }
    current = current.parent;
  }

  return null;
}

function isEntranceDoor(object) {
  let current = object;

  while (current) {
    if (current.userData?.isEntranceDoor) return true;
    current = current.parent;
  }

  return false;
}

function Gym({ onSelect, doorOpen, onDoor, canEnterRef }) {
  const { scene } = useGLTF("/models/gym-interior.glb");

  const model = useMemo(() => {
    const clone = scene.clone(true);

    const originalDoor = clone.getObjectByName("Front_Door_8");

    if (originalDoor) {
      const hinge = new THREE.Group();

      hinge.name = "FITSPACE_DOOR_HINGE";
      hinge.position.set(4.25, 0, -8);

      clone.add(hinge);

      originalDoor.userData.isEntranceDoor = true;

      // Attach the real GLB door to the hinge.
      // This preserves its actual model position and appearance.
      hinge.attach(originalDoor);
    }

    clone.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }

      if (DATA[object.name]) {
        object.userData.equipmentId = object.name;
      }
    });

    return clone;
  }, [scene]);

  const doorPivot = useMemo(
    () => model.getObjectByName("FITSPACE_DOOR_HINGE"),
    [model]
  );

  useFrame((_, delta) => {
    if (!doorPivot) return;

    const target = doorOpen ? -Math.PI / 2 : 0;

    doorPivot.rotation.y = THREE.MathUtils.damp(
      doorPivot.rotation.y,
      target,
      3.5,
      delta
    );

    // Let the visitor through only once the door is almost fully open.
    canEnterRef.current = doorOpen && doorPivot.rotation.y < -1.45;
  });

  return (
    <primitive
      object={model}
      onClick={event => {
        event.stopPropagation();

        // The pointer moved: this was a drag to look around, not a click.
        if (event.delta > 5) return;

        if (isEntranceDoor(event.object)) {
          onDoor();
          return;
        }

        const id = equipmentId(event.object);

        if (id && DATA[id]) {
          onSelect({
            id,
            title: DATA[id][0],
            category: DATA[id][1],
            detail: DATA[id][2],
            stats: DATA[id][3],
            price: PRICES[id]
          });
        }
      }}
    />
  );
}

function Person({ url, position, animation = "Idle", scale = 0.9, rotation = 0 }) {
  const { scene, animations } = useGLTF(url);

  const clone = useMemo(
    () => SkeletonUtils.clone(scene),
    [scene]
  );

  const { actions } = useAnimations(animations, clone);

  useEffect(() => {
    const action =
      actions[animation] || actions[Object.keys(actions)[0]];

    if (action) {
      action.reset().fadeIn(0.3).play();
    }

    return () => action?.fadeOut(0.2);
  }, [actions, animation]);

  return (
    <primitive
      object={clone}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    />
  );
}

function CameraRig({ canEnterRef }) {
  const { camera, gl } = useThree();

  const keys = useRef({});
  const drag = useRef(false);
  const previous = useRef({ x: 0, y: 0 });
  const angles = useRef({ yaw: Math.PI, pitch: 0 });
  useEffect(() => {
    camera.position.set(...START);
    camera.rotation.order = "YXZ";

    const keyDown = event => {
      // Typing in the chat must not move the camera.
      if (event.target.tagName === "INPUT") return;
      keys.current[event.code] = true;
    };

    const keyUp = event => {
      keys.current[event.code] = false;
    };

    const reset = () => {
      camera.position.set(...START);
      angles.current = { yaw: Math.PI, pitch: 0 };
      keys.current = {};
    };

    const blur = () => {
      keys.current = {};
      drag.current = false;
    };

    const element = gl.domElement;

    const pointerDown = event => {
      if (event.button !== 0) return;

      drag.current = true;

      previous.current = {
        x: event.clientX,
        y: event.clientY
      };
    };

    const pointerMove = event => {
      if (!drag.current) return;

      const dx = event.clientX - previous.current.x;
      const dy = event.clientY - previous.current.y;

      angles.current.yaw -= dx * 0.004;

      angles.current.pitch = THREE.MathUtils.clamp(
        angles.current.pitch - dy * 0.003,
        -0.72,
        0.62
      );

      previous.current = {
        x: event.clientX,
        y: event.clientY
      };
    };

    const pointerUp = () => {
      drag.current = false;
    };

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", blur);
    window.addEventListener("fitspace-reset", reset);

    element.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);

    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", blur);
      window.removeEventListener("fitspace-reset", reset);

      element.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerUp);
    };
  }, [camera, gl]);

  useFrame((_, delta) => {
    // The third value (roll) must be 0, otherwise the view is upside down.
    camera.rotation.set(angles.current.pitch, angles.current.yaw, 0, "YXZ");

    // Always 1 (held) or 0 (not held), even for keys never pressed.
    const held = (...codes) =>
      codes.some(code => keys.current[code]) ? 1 : 0;

    const forward = held("KeyW", "ArrowUp") - held("KeyS", "ArrowDown");
    const sideways = held("KeyD") - held("KeyA");

    if (forward || sideways) {
      const direction = new THREE.Vector3(
        sideways,
        0,
        -forward
      )
        .normalize()
        .applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          angles.current.yaw
        );

      const nextPosition = camera.position.clone().addScaledVector(
        direction,
        // Capping delta stops a slow frame from jumping through the wall.
        (keys.current.ShiftLeft ? 4 : 2.4) * Math.min(delta, 0.05)
      );

      nextPosition.x = THREE.MathUtils.clamp(
        nextPosition.x,
        -8.2,
        8.2
      );

      nextPosition.z = THREE.MathUtils.clamp(
        nextPosition.z,
        -11.2,
        7.3
      );

      // Check each direction separately so you slide along walls.
      const canEnter = canEnterRef.current;

      if (!isBlocked(nextPosition.x, camera.position.z, canEnter)) {
        camera.position.x = nextPosition.x;
      }

      if (!isBlocked(camera.position.x, nextPosition.z, canEnter)) {
        camera.position.z = nextPosition.z;
      }
    }
  });

  return null;
}

function Scene({ onSelect, doorOpen, onDoor, onPanel }) {
  const canEnterRef = useRef(false);

  return (
    <>
      <color attach="background" args={["#151914"]} />
      <fog attach="fog" args={["#151914", 18, 40]} />

      <ambientLight intensity={0.85} />
      <hemisphereLight intensity={0.75} groundColor="#3a4038" />

      <directionalLight
        position={[5, 10, 4]}
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <pointLight
        position={[5, 3.5, -5]}
        intensity={1.1}
        color="#d8b77a"
        distance={14}
      />

      <Suspense
        fallback={
          <Html center>
            <div className="loading">
              LOADING FITSPACE
              <span>Preparing your space</span>
            </div>
          </Html>
        }
      >
        <Gym
          onSelect={onSelect}
          doorOpen={doorOpen}
          onDoor={onDoor}
          canEnterRef={canEnterRef}
        />

        <Person
          url="/models/member-man.glb"
          position={[-2.5, 0.6, 0.5]}
          animation="Idle"
          rotation={-0.7}
        />

        <Person
          url="/models/member-woman.glb"
          position={[1.6, 0.6, 1.8]}
          animation="Squat"
          rotation={2.4}
        />

        <Members />
        <Receptionist onOpen={() => onPanel("chat")} />
        <Rack onOpen={() => onPanel("shop")} />

        <Environment preset="warehouse" />
      </Suspense>

      <CameraRig canEnterRef={canEnterRef} />
    </>
  );
}

function Panel({ item, onClose }) {
  return (
    <AnimatePresence>
      {item && (
        <motion.aside
          className="detail-panel"
          initial={{ x: 36, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 36, opacity: 0 }}
        >
          <div className="panel-top">
            <span className="eyebrow">EQUIPMENT DETAILS</span>

            <button className="icon-button" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <span className="category">{item.category}</span>
          <h2>{item.title}</h2>
          <p>{item.detail}</p>

          <div className="price">
            <b>₹{item.price.toLocaleString("en-IN")}</b>
            <small>Illustrative equipment price, not a supplier quotation</small>
          </div>

          <div className="panel-rule" />

          <span className="eyebrow">GOOD FOR</span>

          <ul>
            {item.stats.map(stat => (
              <li key={stat}>{stat}</li>
            ))}
          </ul>

          <div className="panel-note">
            <Info size={15} />
            Select another machine to explore its use.
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const [doorOpen, setDoorOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const [panel, setPanel] = useState(null); // "chat" | "shop" | null

  // Only one panel is open at a time.
  const openPanel = name => {
    setSelected(null);
    setPanel(name);
  };

  const selectEquipment = item => {
    setPanel(null);
    setSelected(item);
  };

  const openDoor = () => {
    setDoorOpen(true);
  };

  const reset = () => {
    setDoorOpen(false);
    setSelected(null);
    setPanel(null);
    window.dispatchEvent(new Event("fitspace-reset"));
  };

  return (
    <main className="app-shell">
      <Canvas
        shadows
        camera={{
          position: START,
          fov: 68
        }}
        dpr={[1, 1.7]}
        gl={{ antialias: true }}
      >
        <Scene
          onSelect={selectEquipment}
          onPanel={openPanel}
          doorOpen={doorOpen}
          onDoor={openDoor}
        />
      </Canvas>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Dumbbell size={17} />
          </span>

          <span>
            FIT<span className="brand-light">SPACE</span>
          </span>
        </div>

        <div className="top-meta">
          <span className="live-dot" />
          INTERACTIVE GYM EXPERIENCE
          <span>·</span>
          01 / EXPLORE
        </div>

        <button className="top-action" onClick={reset}>
          RESET EXPERIENCE ↗
        </button>
      </header>

      <section className={doorOpen ? "intro-copy inside" : "intro-copy"}>
        <span className="eyebrow">YOUR SPACE TO MOVE</span>

        <h1>
          Find your
          <br />
          <em>strong.</em>
        </h1>

        <p>
          A closer look at the space, the equipment
          <br />
          and everything in between.
        </p>
      </section>

      <div className="scene-caption">
        <span className="caption-line" />
        {doorOpen ? "WELCOME INSIDE" : "ARRIVAL · MAIN ENTRANCE"}
      </div>

      {!doorOpen && (
        <button
          type="button"
          className="door-prompt"
          onClick={openDoor}
        >
          <span className="prompt-icon">
            <DoorOpen size={19} />
          </span>

          <span>
            <b>Open the entrance</b>
            <small>Click the front door to step inside</small>
          </span>

          <ArrowUpRight size={18} />
        </button>
      )}

      <div className="controls-hint">
        <span>
          <Mouse size={15} /> CLICK + DRAG <b>LOOK AROUND</b>
        </span>

        <i />

        <span>
          W A S D <b>MOVE</b>
        </span>

        <i />

        <span>
          CLICK <b>EXPLORE EQUIPMENT</b>
        </span>
      </div>

      <div className="bottom-left">
        <span>FITSPACE / 3D WALKTHROUGH</span>
        <span>MODEL ENVIRONMENT · 01</span>
      </div>

      {panel === "chat" && <Chat onClose={() => setPanel(null)} />}
      {panel === "shop" && <Shop onClose={() => setPanel(null)} />}

      <Panel
        item={selected}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}

useGLTF.preload("/models/gym-interior.glb");
useGLTF.preload("/models/member-man.glb");
useGLTF.preload("/models/member-woman.glb");
