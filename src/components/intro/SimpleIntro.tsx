"use client";

import { useEffect, useRef, useState } from "react";
import type * as Three from "three";
import { shouldSkipIntroForConnection } from "@/lib/performance/connection";

import styles from "./SimpleIntro.module.css";

const STORAGE_KEY = "upetha-portfolio-globe-intro-v1";

const PLAYBACK_DURATION = 1800;
const EXIT_DURATION = 200;
const PREPARATION_TIMEOUT = 1200;

type IntroPhase = "hidden" | "preparing";

type Coordinate = readonly [number, number];

interface OrbitDefinition {
  readonly radius: number;
  readonly rotation: readonly [number, number, number];
  readonly color: string;
}

const CONTINENTS: readonly (readonly Coordinate[])[] = [
  // North America
  [
    [-168, 65],
    [-150, 72],
    [-125, 72],
    [-100, 80],
    [-65, 70],
    [-55, 50],
    [-75, 44],
    [-80, 25],
    [-95, 18],
    [-115, 30],
    [-125, 48],
    [-145, 58],
  ],

  // Central America
  [
    [-100, 23],
    [-88, 20],
    [-83, 10],
    [-77, 8],
    [-84, 16],
    [-95, 18],
  ],

  // South America
  [
    [-80, 12],
    [-62, 12],
    [-48, 3],
    [-35, -8],
    [-48, -28],
    [-57, -42],
    [-68, -55],
    [-76, -35],
    [-80, -10],
  ],

  // Greenland
  [
    [-72, 60],
    [-55, 83],
    [-20, 80],
    [-18, 65],
    [-45, 59],
  ],

  // Europe
  [
    [-10, 36],
    [-10, 58],
    [5, 60],
    [20, 72],
    [35, 68],
    [45, 50],
    [30, 40],
    [15, 37],
  ],

  // Africa
  [
    [-17, 35],
    [10, 37],
    [32, 31],
    [50, 10],
    [39, -12],
    [30, -34],
    [15, -35],
    [5, -15],
    [-15, 5],
  ],

  // Asia
  [
    [30, 42],
    [40, 65],
    [65, 77],
    [110, 77],
    [155, 65],
    [170, 55],
    [145, 40],
    [125, 25],
    [110, 10],
    [100, 20],
    [80, 8],
    [70, 25],
    [50, 30],
  ],

  // Arabian Peninsula
  [
    [35, 30],
    [56, 26],
    [52, 13],
    [43, 12],
  ],

  // Australia
  [
    [113, -22],
    [125, -12],
    [145, -12],
    [153, -28],
    [145, -39],
    [118, -35],
  ],

  // Madagascar
  [
    [48, -12],
    [50, -18],
    [44, -26],
    [43, -19],
  ],

  // East Asian islands
  [
    [130, 31],
    [141, 43],
    [145, 43],
    [137, 34],
  ],

  // Sri Lanka
  [
    [79.5, 9.8],
    [81.8, 7],
    [80.5, 5.8],
    [79.5, 7.5],
  ],

  // New Zealand
  [
    [166, -35],
    [178, -39],
    [172, -47],
    [166, -44],
  ],
];

const NETWORK_LOCATIONS: readonly Coordinate[] = [
  [-74, 40.7],
  [-118.2, 34],
  [-46.6, -23.5],
  [-0.1, 51.5],
  [2.35, 48.85],
  [55.27, 25.2],
  [79.86, 6.93],
  [77.2, 28.6],
  [103.8, 1.35],
  [139.7, 35.7],
  [151.2, -33.8],
  [18.4, -33.9],
];

const ORBIT_DEFINITIONS: readonly OrbitDefinition[] = [
  {
    radius: 1.85,
    rotation: [0.9, 0.3, 0.2],
    color: "#22d3ee",
  },
  {
    radius: 2.02,
    rotation: [-0.65, 0.7, 0.4],
    color: "#818cf8",
  },
];

function createEarthTexture(THREE: typeof Three, isMobile: boolean) {
  const canvas = document.createElement("canvas");

  canvas.width = isMobile ? 1024 : 2048;
  canvas.height = canvas.width / 2;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to create globe texture.");
  }

  const { width, height } = canvas;

  const project = ([longitude, latitude]: Coordinate) => ({
    x: ((longitude + 180) / 360) * width,
    y: ((90 - latitude) / 180) * height,
  });

  context.fillStyle = "#07182c";
  context.fillRect(0, 0, width, height);

  // Longitude and latitude grid.

  context.strokeStyle = "rgba(56, 189, 248, 0.15)";
  context.lineWidth = 1;

  for (let longitude = -180; longitude <= 180; longitude += 15) {
    const { x } = project([longitude, 0]);

    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let latitude = -90; latitude <= 90; latitude += 15) {
    const { y } = project([0, latitude]);

    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  // Stylised digital continent surfaces.

  for (const continent of CONTINENTS) {
    context.beginPath();

    continent.forEach((coordinate, index) => {
      const point = project(coordinate);

      if (index === 0) {
        context.moveTo(point.x, point.y);
      } else {
        context.lineTo(point.x, point.y);
      }
    });

    context.closePath();

    context.fillStyle = "#124d6b";
    context.fill();

    context.strokeStyle = "#38bdf8";
    context.lineWidth = 1.5;
    context.stroke();

    context.save();
    context.clip();

    const spacing = isMobile ? 7 : 10;

    context.fillStyle = "rgba(103, 232, 249, 0.55)";

    context.beginPath();

    for (let x = 0; x < width; x += spacing) {
      for (let y = 0; y < height; y += spacing) {
        context.moveTo(x + 1.2, y);
        context.arc(x, y, 1.2, 0, Math.PI * 2);
      }
    }

    context.fill();
    context.restore();
  }

  // Global city connection lights.

  for (const coordinate of NETWORK_LOCATIONS) {
    const { x, y } = project(coordinate);

    const glow = context.createRadialGradient(x, y, 0, x, y, 12);

    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.2, "#67e8f9");
    glow.addColorStop(1, "rgba(34, 211, 238, 0)");

    context.fillStyle = glow;

    context.fillRect(x - 12, y - 12, 24, 24);
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return texture;
}

function geographicPosition(THREE: typeof Three, coordinate: Coordinate, radius: number) {
  const [longitude, latitude] = coordinate;

  const phi = THREE.MathUtils.degToRad(90 - latitude);

  const theta = THREE.MathUtils.degToRad(longitude + 180);

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function createGlobeScene(THREE: typeof Three, container: HTMLDivElement) {
  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

  camera.position.set(0, 0.35, 6.8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: !isMobile,
    powerPreference: "low-power",
  });

  let earthTexture: Three.CanvasTexture | undefined;

  let disposed = false;

  const dispose = () => {
    if (disposed) {
      return;
    }

    disposed = true;

    const geometries = new Set<Three.BufferGeometry>();
    const materials = new Set<Three.Material>();

    scene.traverse((object) => {
      const mesh = object as Three.Mesh;

      if (mesh.geometry) {
        geometries.add(mesh.geometry);
      }

      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((material) => {
          materials.add(material);
        });
      } else if (mesh.material) {
        materials.add(mesh.material);
      }
    });

    geometries.forEach((geometry) => {
      geometry.dispose();
    });

    materials.forEach((material) => {
      material.dispose();
    });

    earthTexture?.dispose();

    renderer.dispose();

    scene.clear();

    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  try {
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.domElement.setAttribute("aria-hidden", "true");

    container.appendChild(renderer.domElement);

    const globe = new THREE.Group();

    globe.rotation.z = 0.15;

    scene.add(globe);

    earthTexture = createEarthTexture(THREE, isMobile);

    const radius = 1.45;
    const segments = isMobile ? 32 : 64;

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(radius, segments, segments),
      new THREE.MeshStandardMaterial({
        map: earthTexture,
        emissiveMap: earthTexture,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.3,
        metalness: 0.2,
        roughness: 0.65,
      }),
    );

    globe.add(earth);

    // Atmospheric rim lighting.

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.025, segments, segments),
      new THREE.ShaderMaterial({
        uniforms: {
          glowColor: {
            value: new THREE.Color("#22d3ee"),
          },
        },

        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDirection;

          void main() {
            vec4 mvPosition =
              modelViewMatrix * vec4(position, 1.0);

            vNormal = normalize(normalMatrix * normal);
            vViewDirection = normalize(-mvPosition.xyz);

            gl_Position =
              projectionMatrix * mvPosition;
          }
        `,

        fragmentShader: `
          uniform vec3 glowColor;

          varying vec3 vNormal;
          varying vec3 vViewDirection;

          void main() {
            float rim = pow(
              1.0 - abs(
                dot(
                  normalize(vNormal),
                  normalize(vViewDirection)
                )
              ),
              3.0
            );

            gl_FragColor =
              vec4(glowColor, rim * 0.8);
          }
        `,

        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    globe.add(atmosphere);

    // Illuminated network nodes.

    const nodeGeometry = new THREE.SphereGeometry(0.022, 8, 8);

    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: "#a5f3fc",
    });

    const locations = isMobile ? NETWORK_LOCATIONS.slice(0, 8) : NETWORK_LOCATIONS;

    for (const location of locations) {
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);

      node.position.copy(geographicPosition(THREE, location, radius + 0.02));

      globe.add(node);
    }

    // Elevated global communication arcs.
    // Explicit coordinate guards preserve strict
    // noUncheckedIndexedAccess compatibility.

    for (let index = 0; index < locations.length - 1; index++) {
      const startLocation = locations[index];
      const endLocation = locations[index + 1];

      if (!startLocation || !endLocation) {
        continue;
      }

      const start = geographicPosition(THREE, startLocation, radius + 0.02);

      const end = geographicPosition(THREE, endLocation, radius + 0.02);

      const midpoint = start
        .clone()
        .add(end)
        .normalize()
        .multiplyScalar(radius + 0.65);

      const curve = new THREE.QuadraticBezierCurve3(start, midpoint, end);

      const points = curve.getPoints(isMobile ? 20 : 40);

      points.forEach((point) => {
        if (point.length() < radius + 0.02) {
          point.setLength(radius + 0.02);
        }
      });

      const geometry = new THREE.BufferGeometry().setFromPoints(points);

      const material = new THREE.LineBasicMaterial({
        color: "#38bdf8",
        transparent: true,
        opacity: 0.55,
      });

      globe.add(new THREE.Line(geometry, material));
    }

    // Three-dimensional orbital rings.

    const orbitGroup = new THREE.Group();

    scene.add(orbitGroup);

    for (const definition of ORBIT_DEFINITIONS) {
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(definition.radius, 0.008, 6, isMobile ? 64 : 128),
        new THREE.MeshBasicMaterial({
          color: definition.color,
          transparent: true,
          opacity: 0.65,
        }),
      );

      // Explicit tuple destructuring prevents TS2556.

      const [rotationX, rotationY, rotationZ] = definition.rotation;

      orbit.rotation.set(rotationX, rotationY, rotationZ);

      orbitGroup.add(orbit);
    }

    // Moving orbital satellite.

    const satelliteGroup = new THREE.Group();

    satelliteGroup.rotation.set(0.9, 0.3, 0.2);

    const satellite = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({
        color: "#e0f2fe",
      }),
    );

    satelliteGroup.add(satellite);
    scene.add(satelliteGroup);

    // Studio lighting.

    scene.add(new THREE.AmbientLight(0x93c5fd, 1.2));

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 3);

    keyLight.position.set(4, 3, 5);

    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 2);

    rimLight.position.set(-4, 1, -3);

    scene.add(rimLight);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);

      const height = Math.max(container.clientHeight, 1);

      camera.aspect = width / height;

      camera.position.z = 6.8 / Math.min(camera.aspect, 1);

      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
    };

    const render = (elapsedSeconds: number) => {
      globe.rotation.y = -0.8 + elapsedSeconds * 0.9;

      orbitGroup.rotation.y = elapsedSeconds * 0.2;

      const satelliteAngle = elapsedSeconds * 2.4;

      satellite.position.set(Math.cos(satelliteAngle) * 1.85, Math.sin(satelliteAngle) * 1.85, 0);

      camera.position.y = 0.35 + Math.sin(elapsedSeconds) * 0.1;

      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    resize();
    render(0);

    return {
      renderer,
      resize,
      render,
      dispose,
    };
  } catch (error) {
    dispose();

    throw error;
  }
}

export default function SimpleIntro() {
  const [phase, setPhase] = useState<IntroPhase>("hidden");

  const containerRef = useRef<HTMLDivElement>(null);

  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (window.location.pathname !== "/") {
      return;
    }

    const root = document.documentElement;

    if (root.getAttribute("data-motion") !== "full") {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const browser = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (shouldSkipIntroForConnection(browser.connection)) {
      return;
    }

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "completed") {
        return;
      }
    } catch {
      // Session storage is optional.
    }

    let active = true;

    const startTimer = window.setTimeout(() => {
      if (active) {
        setPhase("preparing");
      }
    }, 0);

    return () => {
      active = false;

      window.clearTimeout(startTimer);
    };
  }, []);

  useEffect(() => {
    if (phase !== "preparing") {
      return;
    }

    const container = containerRef.current;

    if (!container) {
      return;
    }

    let cancelled = false;
    let completed = false;

    let frameId = 0;
    let exitTimer = 0;
    let playbackTimer = 0;

    let scene: ReturnType<typeof createGlobeScene> | undefined;

    let resizeObserver: ResizeObserver | undefined;

    const root = document.documentElement;

    const rememberCompletion = () => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "completed");
      } catch {
        // Session storage is optional.
      }
    };

    const stopRendering = () => {
      window.cancelAnimationFrame(frameId);

      resizeObserver?.disconnect();

      scene?.renderer.domElement.removeEventListener("webglcontextlost", handleContextLoss);

      scene?.dispose();

      scene = undefined;
    };

    const finish = (reason = "finished") => {
      if (cancelled || completed) {
        return;
      }

      completed = true;

      window.clearTimeout(preparationTimer);
      window.clearTimeout(playbackTimer);
      window.clearTimeout(exitTimer);

      root.setAttribute("data-globe-intro-result", reason);

      if (reason === "finished" || reason === "skipped") {
        rememberCompletion();
      }

      stopRendering();

      setPhase("hidden");
    };

    function handleContextLoss(event: Event) {
      event.preventDefault();

      finish("context-lost");
    }

    skipRef.current = () => {
      finish("skipped");
    };

    const preparationTimer = window.setTimeout(
      () => finish("preparation-timeout"),
      PREPARATION_TIMEOUT,
    );

    const motionObserver = new MutationObserver(() => {
      if (root.getAttribute("data-motion") !== "full") {
        finish("motion-restricted");
      }
    });

    motionObserver.observe(root, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        finish("motion-restricted");
      }
    };

    motionQuery.addEventListener("change", handleMotionChange);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        finish("skipped");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    root.setAttribute("data-globe-intro-result", "preparing");

    const initialize = async () => {
      try {
        const THREE = await import("three");

        if (cancelled || completed) {
          return;
        }

        if (root.getAttribute("data-motion") !== "full") {
          finish("motion-restricted");

          return;
        }

        scene = createGlobeScene(THREE, container);

        scene.renderer.domElement.addEventListener("webglcontextlost", handleContextLoss);

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (cancelled || completed) {
              return;
            }

            try {
              scene?.resize();
            } catch {
              finish("resize-error");
            }
          });

          resizeObserver.observe(container);
        }

        window.clearTimeout(preparationTimer);

        const startedAt = performance.now();

        let exiting = false;

        container.dataset.ready = "true";

        const overlay = container.closest("[data-globe-intro]");

        overlay?.setAttribute("data-ready", "true");

        root.setAttribute("data-globe-intro-result", "playing");

        const beginExit = () => {
          if (cancelled || completed || exiting) {
            return;
          }

          exiting = true;

          overlay?.setAttribute("data-exiting", "true");

          exitTimer = window.setTimeout(() => finish("finished"), EXIT_DURATION);
        };

        playbackTimer = window.setTimeout(beginExit, PLAYBACK_DURATION);

        const animate = (now: number) => {
          if (cancelled || completed || !scene) {
            return;
          }

          try {
            const elapsed = Math.max(0, now - startedAt);

            scene.render(Math.min(elapsed, PLAYBACK_DURATION + EXIT_DURATION) / 1000);

            if (elapsed >= PLAYBACK_DURATION) {
              beginExit();
            }

            if (elapsed >= PLAYBACK_DURATION + EXIT_DURATION) {
              finish("finished");

              return;
            }

            frameId = window.requestAnimationFrame(animate);
          } catch {
            finish("render-error");
          }
        };

        frameId = window.requestAnimationFrame(animate);
      } catch {
        finish("initialization-error");
      }
    };

    void initialize();

    return () => {
      cancelled = true;

      window.clearTimeout(preparationTimer);
      window.clearTimeout(playbackTimer);
      window.clearTimeout(exitTimer);

      motionObserver.disconnect();

      motionQuery.removeEventListener("change", handleMotionChange);

      window.removeEventListener("keydown", handleKeyDown);

      stopRendering();

      skipRef.current = () => {};
    };
  }, [phase]);

  if (phase === "hidden") {
    return null;
  }

  return (
    <div className={styles.overlay} data-globe-intro="">
      <div className={styles.backgroundGlow} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.eyebrow}>Engineering without boundaries</div>

        <div ref={containerRef} className={styles.globeContainer} aria-hidden="true" />

        <div className={styles.branding}>
          <p className={styles.name}>Upetha Laksiluni</p>

          <p className={styles.subtitle}>Engineering Intelligence</p>

          <div className={styles.accentLine} aria-hidden="true" />
        </div>
      </div>

      <button type="button" className={styles.skipButton} onClick={() => skipRef.current()}>
        Skip intro
        <span aria-hidden="true"> →</span>
      </button>
    </div>
  );
}
