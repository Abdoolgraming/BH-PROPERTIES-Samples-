import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STATUS_COLORS } from '../../config/siteConfig';
import { Project } from '../../types/bh';
import {
  createAsphaltTexture,
  createGroundGrassTexture,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from '../../utils/threeHelpers';
import { toVideoEmbedUrl } from '../../utils/whatsapp';

interface EstateVideoTourProps {
  project: Project;
}

interface Chapter {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  caption: string;
  camPos: [number, number, number];
  lookAt: [number, number, number];
}

const TOTAL_DURATION = 30;

export const EstateVideoTour: React.FC<EstateVideoTourProps> = ({ project }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const isPlayingRef = useRef(isPlaying);
  const currentTimeRef = useRef(currentTime);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  const chapters: Chapter[] = useMemo(
    () => [
      {
        id: 'aerial',
        label: 'Aerial approach',
        startSec: 0,
        endSec: 5,
        caption: `Approaching ${project.name} in Abuja — estate perimeter and structured road grid.`,
        camPos: [20, 15, 22],
        lookAt: [0, 0.5, 0],
      },
      {
        id: 'entrance',
        label: 'Gatehouse',
        startSec: 5,
        endSec: 10,
        caption: 'Controlled security gatehouse opening onto the 12-metre paved central boulevard.',
        camPos: [4, 3.6, 17.5],
        lookAt: [0, 1.4, 9],
      },
      {
        id: 'road',
        label: 'Paved Boulevard',
        startSec: 10,
        endSec: 15,
        caption: 'Gliding along the central avenue linking 250 sqm, 300 sqm, and 600 sqm plot zones.',
        camPos: [0, 3.2, 8.5],
        lookAt: [0, 1.1, -6],
      },
      {
        id: 'plots',
        label: 'Plot Zones',
        startSec: 15,
        endSec: 20,
        caption: 'Residential plot zones demarcated with clear dimensions and road frontage.',
        camPos: [-10, 6.2, -1],
        lookAt: [-2, 0.8, -4],
      },
      {
        id: 'homes',
        label: 'Homes taking shape',
        startSec: 20,
        endSec: 25,
        caption: 'Duplex envelopes balanced with setback lawns and green cover.',
        camPos: [10.5, 4.6, -7.5],
        lookAt: [2, 1.3, 1],
      },
      {
        id: 'next',
        label: 'Your next step',
        startSec: 25,
        endSec: 30,
        caption: '50% initial deposit, 0% interest balance plan, and guided site inspections in Abuja.',
        camPos: [15, 11.5, 16],
        lookAt: [0, 0.5, 0],
      },
    ],
    [project.name]
  );

  const activeChapter = useMemo(() => {
    return (
      chapters.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ||
      chapters[chapters.length - 1]
    );
  }, [chapters, currentTime]);

  const hasRealVideo = Boolean(project.videoUrl && project.videoUrl.trim().length > 0);

  useEffect(() => {
    if (hasRealVideo || !webglSupported) return;
    const mountEl = mountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    const isSoftware = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftware,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSoftware ? 1.0 : 2.0));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F7F3EC');
    scene.fog = new THREE.Fog('#F7F3EC', 32, 82);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.2,
      140
    );
    camera.position.set(20, 15, 22);
    camera.lookAt(0, 0.5, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0xa8a29e, 0.8);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.65);
    sun.position.set(16, 24, 14);
    sun.castShadow = !isSoftware;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    scene.add(sun);

    const disposables: Array<{ dispose: () => void }> = [];

    // Ground & Roads
    const grassTex = createGroundGrassTexture(maxAniso);
    const asphaltTex = createAsphaltTexture(maxAniso);
    disposables.push(grassTex, asphaltTex);

    const groundGeo = new THREE.PlaneGeometry(70, 70);
    const groundMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    disposables.push(groundGeo, groundMat);

    const mainRoadGeo = new THREE.BoxGeometry(3.2, 0.06, 26);
    const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88 });
    const mainRoad = new THREE.Mesh(mainRoadGeo, roadMat);
    mainRoad.position.set(0, 0.03, 0);
    mainRoad.receiveShadow = true;
    scene.add(mainRoad);

    const crossRoadGeo = new THREE.BoxGeometry(27, 0.055, 2.4);
    const crossRoad = new THREE.Mesh(crossRoadGeo, roadMat);
    crossRoad.position.set(0, 0.028, 0);
    crossRoad.receiveShadow = true;
    scene.add(crossRoad);
    disposables.push(mainRoadGeo, crossRoadGeo, roadMat);

    // Gatehouse
    const gateGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(0.65, 2.8, 0.65);
    const gateMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.5 });
    const roofBeamGeo = new THREE.BoxGeometry(5.8, 0.5, 1.3);
    const leftPillar = new THREE.Mesh(pillarGeo, gateMat);
    leftPillar.position.set(-2.4, 1.4, 12.2);
    const rightPillar = new THREE.Mesh(pillarGeo, gateMat);
    rightPillar.position.set(2.4, 1.4, 12.2);
    const canopy = new THREE.Mesh(roofBeamGeo, trimMat);
    canopy.position.set(0, 2.95, 12.2);
    gateGroup.add(leftPillar, rightPillar, canopy);
    scene.add(gateGroup);
    disposables.push(pillarGeo, roofBeamGeo, gateMat, trimMat);

    // Representative plots & duplexes from project units (or synthetic grid if tower)
    const wallMat = new THREE.MeshStandardMaterial({ color: '#FAFAF9', roughness: 0.68 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.2,
      metalness: 0.35,
    });
    const availMat = new THREE.MeshStandardMaterial({ color: STATUS_COLORS.available, roughness: 0.78 });
    const resMat = new THREE.MeshStandardMaterial({ color: STATUS_COLORS.reserved, roughness: 0.78 });
    const soldMat = new THREE.MeshStandardMaterial({ color: STATUS_COLORS.sold, roughness: 0.78 });
    disposables.push(wallMat, roofMat, glassMat, availMat, resMat, soldMat);

    const unitsToPlace =
      project.units.some((u) => typeof u.x === 'number')
        ? project.units
        : Array.from({ length: 12 }, (_, idx) => ({
            id: `P-${idx + 1}`,
            status: idx % 3 === 0 ? ('sold' as const) : idx % 3 === 1 ? ('reserved' as const) : ('available' as const),
            x: ((idx % 4) - 1.5) * 5.2,
            z: (Math.floor(idx / 4) - 1) * 5.2,
            width: 3.4,
            depth: 3.2,
          }));

    const padGeo = new THREE.BoxGeometry(1, 0.1, 1);
    const houseBodyGeo = new THREE.BoxGeometry(1.75, 1.35, 1.6);
    const houseRoofGeo = new THREE.ConeGeometry(1.4, 0.75, 4);
    const winGeo = new THREE.BoxGeometry(0.45, 0.42, 0.08);
    disposables.push(padGeo, houseBodyGeo, houseRoofGeo, winGeo);

    unitsToPlace.forEach((u) => {
      const px = u.x ?? 0;
      const pz = u.z ?? 0;
      const w = u.width ?? 3.3;
      const d = u.depth ?? 3.1;

      const pad = new THREE.Mesh(
        padGeo,
        u.status === 'available' ? availMat : u.status === 'reserved' ? resMat : soldMat
      );
      pad.scale.set(w, 1, d);
      pad.position.set(px, 0.05, pz);
      pad.receiveShadow = true;
      scene.add(pad);

      if (u.status === 'sold' || u.status === 'reserved') {
        const g = new THREE.Group();
        const body = new THREE.Mesh(houseBodyGeo, wallMat);
        body.position.y = 0.75;
        body.castShadow = !isSoftware;
        g.add(body);

        if (u.status === 'sold') {
          const roof = new THREE.Mesh(houseRoofGeo, roofMat);
          roof.position.y = 1.8;
          roof.rotation.y = Math.PI / 4;
          roof.castShadow = !isSoftware;
          g.add(roof);

          const win = new THREE.Mesh(winGeo, glassMat);
          win.position.set(0, 0.85, 0.82);
          g.add(win);
        }
        g.position.set(px, 0.05, pz);
        scene.add(g);
      }
    });

    // Trees instanced (muted architectural olive foliage)
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.8, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78716C', roughness: 0.9 });
    const crownGeo = new THREE.SphereGeometry(0.58, 9, 8);
    const crownMat = new THREE.MeshStandardMaterial({ color: '#5C6E60', roughness: 0.85 });
    disposables.push(trunkGeo, trunkMat, crownGeo, crownMat);

    const treeCoords: Array<[number, number]> = [
      [-13, -10],
      [-13, -3],
      [-13, 3],
      [-13, 10],
      [13.5, -10],
      [13.5, -3],
      [13.5, 3],
      [13.5, 10],
      [-2.1, -9.5],
      [2.1, -9.5],
      [-2.1, 6.2],
      [2.1, 6.2],
    ];
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
    const dummy = new THREE.Object3D();
    treeCoords.forEach(([tx, tz], i) => {
      dummy.position.set(tx, 0.4, tz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 1.05, tz);
      dummy.scale.set(1, 1.15, 1);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    });
    scene.add(trunks, crowns);

    const handleResize = () => {
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(mountEl);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(containerEl);

    let rafId = 0;
    let lastTs = performance.now();
    const lookTarget = new THREE.Vector3(0, 0.5, 0);
    const targetCamPos = new THREE.Vector3(20, 15, 22);
    const targetLook = new THREE.Vector3(0, 0.5, 0);

    const animate = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;

      if (inView) {
        let t = currentTimeRef.current;
        if (isPlayingRef.current) {
          t += dt;
          if (t >= TOTAL_DURATION) {
            t = 0;
          }
          currentTimeRef.current = t;
          setCurrentTime(t);
        }

        // Interpolate camera between current chapter and next chapter smoothly
        const chIdx = Math.min(
          chapters.length - 1,
          Math.max(0, Math.floor((t / TOTAL_DURATION) * chapters.length))
        );
        const ch = chapters[chIdx];
        const nextCh = chapters[Math.min(chapters.length - 1, chIdx + 1)];
        const localSpan = Math.max(0.01, ch.endSec - ch.startSec);
        const alpha = Math.min(1, Math.max(0, (t - ch.startSec) / localSpan));
        const ease = alpha * alpha * (3 - 2 * alpha);

        targetCamPos.set(
          THREE.MathUtils.lerp(ch.camPos[0], nextCh.camPos[0], ease * 0.55),
          THREE.MathUtils.lerp(ch.camPos[1], nextCh.camPos[1], ease * 0.55),
          THREE.MathUtils.lerp(ch.camPos[2], nextCh.camPos[2], ease * 0.55)
        );
        targetLook.set(
          THREE.MathUtils.lerp(ch.lookAt[0], nextCh.lookAt[0], ease * 0.55),
          THREE.MathUtils.lerp(ch.lookAt[1], nextCh.lookAt[1], ease * 0.55),
          THREE.MathUtils.lerp(ch.lookAt[2], nextCh.lookAt[2], ease * 0.55)
        );

        camera.position.lerp(targetCamPos, 0.08);
        lookTarget.lerp(targetLook, 0.08);
        camera.lookAt(lookTarget);

        renderer.render(scene, camera);
      }

      if (isSoftware) {
        setTimeout(() => {
          rafId = requestAnimationFrame(animate);
        }, 65);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (mountEl.contains(renderer.domElement)) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [hasRealVideo, webglSupported, project.units, chapters]);

  const formatSec = (s: number) => {
    const whole = Math.floor(s);
    const secs = String(whole % 60).padStart(2, '0');
    return `00:${secs}`;
  };

  const handleTogglePlay = () => {
    setHasStarted(true);
    setIsPlaying((prev) => !prev);
  };

  const handleJumpChapter = (startSec: number) => {
    setHasStarted(true);
    currentTimeRef.current = startSec;
    setCurrentTime(startSec);
    setIsPlaying(true);
  };

  const embeddedVideo = toVideoEmbedUrl(project.videoUrl);

  if (hasRealVideo && embeddedVideo) {
    return (
      <div className="rounded-xl overflow-hidden border border-[#E5DFD3] dark:border-slate-700 bg-slate-950 shadow-[0_4px_20px_rgba(22,24,61,0.08)]">
        {embeddedVideo.type === 'iframe' ? (
          <div className="aspect-video w-full">
            <iframe
              src={embeddedVideo.src}
              title={`${project.name} Video Tour`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : (
          <video
            src={embeddedVideo.src}
            controls
            playsInline
            className="w-full aspect-video object-cover"
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Hutu Crest Estate 3D Guided Tour"
      data-hide-floating-wa="true"
      className="rounded-[14px] overflow-hidden border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
    >
      <div className="relative h-[300px] sm:h-[400px] md:h-[440px] bg-[#0E1A33]">
        {webglSupported ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#F7F3EC] bg-[#0E1A33]">
            <Film className="w-10 h-10 mb-3 opacity-80" />
            <p className="font-display text-lg font-semibold">{project.name} Guided Tour</p>
            <p className="text-sm text-slate-300 max-w-md mt-1">{activeChapter.caption}</p>
          </div>
        )}

        {/* Prominent initial Play button */}
        {!hasStarted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0E1A33]/60 p-4 text-center">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="min-h-[52px] px-6 py-3 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold shadow-lg transition flex items-center gap-2.5 cursor-pointer"
              aria-label="Play estate 3D tour"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Play Guided Tour (00:30)</span>
            </button>
            <span className="mt-2.5 text-xs font-medium text-[#F7F3EC] bg-[#0E1A33]/90 px-3 py-1 rounded-full">
              Interactive 3D architectural tour · [REPLACE: drone video URL]
            </span>
          </div>
        )}

        {/* Top badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#0E1A33]/90 text-[#F7F3EC]">
            3D Estate Tour
          </span>
        </div>

        {/* Live Subtitle bar */}
        <div className="absolute bottom-3 left-3 right-3 bg-[#0E1A33]/92 text-[#F7F3EC] rounded-[14px] px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B8893B]">
              {activeChapter.label}
            </p>
            <p className="text-xs sm:text-sm text-white truncate">{activeChapter.caption}</p>
          </div>
          <span className="text-xs tabular-nums shrink-0 text-slate-200 font-semibold">
            {formatSec(currentTime)} / 00:{TOTAL_DURATION}
          </span>
        </div>
      </div>

      {/* Controls & Chapter Pills */}
      <div className="p-4 bg-[#F7F3EC] dark:bg-[#0B1427] border-t border-[#E6DFD2] dark:border-[#223254] space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[44px] px-5 rounded-full bg-[#B8893B] hover:bg-[#9E7430] text-[#0E1A33] font-bold text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <input
            type="range"
            min={0}
            max={TOTAL_DURATION - 0.1}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const val = Number(e.target.value);
              setHasStarted(true);
              currentTimeRef.current = val;
              setCurrentTime(val);
            }}
            aria-label="Scrub video tour timeline"
            className="w-full accent-[#B8893B] cursor-pointer"
          />

          <button
            type="button"
            onClick={() => {
              setHasStarted(true);
              currentTimeRef.current = 0;
              setCurrentTime(0);
              setIsPlaying(false);
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B] cursor-pointer"
            aria-label="Restart tour"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Tour chapters">
          {chapters.map((ch) => {
            const isActive = activeChapter.id === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleJumpChapter(ch.startSec)}
                className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0E1A33] text-[#F7F3EC] dark:bg-[#B8893B] dark:text-[#0E1A33]'
                    : 'bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                }`}
              >
                {ch.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
