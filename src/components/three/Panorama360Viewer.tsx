import React, { useEffect, useRef, useState } from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PanoramaRoom } from '../../types/bh';
import { detectSoftwareWebGL, isWebGLAvailable } from '../../utils/threeHelpers';

interface Panorama360ViewerProps {
  rooms?: PanoramaRoom[];
  projectName: string;
}

const DEFAULT_ROOMS: PanoramaRoom[] = [
  { room: 'Living room', url: '' },
  { room: 'Bedroom', url: '' },
  { room: 'Kitchen', url: '' },
];

export const Panorama360Viewer: React.FC<Panorama360ViewerProps> = ({
  rooms = DEFAULT_ROOMS,
  projectName,
}) => {
  const safeRooms = rooms.length > 0 ? rooms : DEFAULT_ROOMS;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [resetSeed, setResetSeed] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const currentRoom = safeRooms[activeIndex] || safeRooms[0];
  const hasRealPhoto = Boolean(currentRoom.url && currentRoom.url.trim().length > 0);

  useEffect(() => {
    if (!webglSupported) return;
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
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#DCE7F3');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.7;

    const camera = new THREE.PerspectiveCamera(
      68,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 1.55, 0.25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.45, -1.6);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 0.2;
    controls.maxDistance = 3.2;
    controls.rotateSpeed = -0.55; // Intuitive drag-to-look interior panning
    controls.update();

    const disposables: Array<{ dispose: () => void }> = [];

    if (hasRealPhoto) {
      // Equirectangular real 360 image support
      const sphereGeo = new THREE.SphereGeometry(20, 48, 32);
      const texLoader = new THREE.TextureLoader();
      const tex = texLoader.load(currentRoom.url);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide });
      const sphere = new THREE.Mesh(sphereGeo, mat);
      scene.add(sphere);
      disposables.push(sphereGeo, tex, mat);
    } else {
      // Procedural 3D Sample Interior Room
      const ambient = new THREE.HemisphereLight(0xfff9f0, 0xb8c6d8, 0.9);
      const warmSpot = new THREE.PointLight(0xffe4bd, 6.5, 16);
      warmSpot.position.set(0, 3.0, 0);
      scene.add(ambient, warmSpot);

      const wallMat = new THREE.MeshStandardMaterial({
        color: '#F4F6FA',
        roughness: 0.78,
        side: THREE.BackSide,
      });
      const roomGeo = new THREE.BoxGeometry(8, 3.5, 8);
      const roomBox = new THREE.Mesh(roomGeo, wallMat);
      roomBox.position.y = 1.75;
      scene.add(roomBox);

      const floorMat = new THREE.MeshStandardMaterial({ color: '#C8A882', roughness: 0.62 });
      const floorGeo = new THREE.PlaneGeometry(8, 8);
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.01;
      scene.add(floor);

      // Picture window looking out to soft daylight sky
      const windowMat = new THREE.MeshBasicMaterial({ color: '#DDE5ED' });
      const windowFrameMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 });
      const winPaneGeo = new THREE.PlaneGeometry(3.4, 2.0);
      const winFrameGeo = new THREE.BoxGeometry(3.6, 2.2, 0.08);
      const winFrame = new THREE.Mesh(winFrameGeo, windowFrameMat);
      winFrame.position.set(0, 1.85, -3.96);
      const winPane = new THREE.Mesh(winPaneGeo, windowMat);
      winPane.position.set(0, 1.85, -3.91);
      scene.add(winFrame, winPane);

      // Muted slate, walnut timber, linen, and charcoal materials
      const accentMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 });
      const navyMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.75 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#8A7158', roughness: 0.7 });
      const fabricMat = new THREE.MeshStandardMaterial({ color: '#EAE8E3', roughness: 0.85 });
      const tealMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.9 });
      disposables.push(
        wallMat,
        roomGeo,
        floorMat,
        floorGeo,
        windowMat,
        windowFrameMat,
        winPaneGeo,
        winFrameGeo,
        accentMat,
        navyMat,
        woodMat,
        fabricMat,
        tealMat
      );

      const roomKey = currentRoom.room.toLowerCase();

      if (roomKey.includes('bed')) {
        // Sample Bedroom
        const bedFrameGeo = new THREE.BoxGeometry(2.3, 0.4, 2.6);
        const mattressGeo = new THREE.BoxGeometry(2.1, 0.28, 2.35);
        const headboardGeo = new THREE.BoxGeometry(2.4, 1.25, 0.16);
        const wardrobeGeo = new THREE.BoxGeometry(1.1, 2.5, 2.4);

        const bedFrame = new THREE.Mesh(bedFrameGeo, woodMat);
        bedFrame.position.set(0, 0.2, -2.4);
        const mattress = new THREE.Mesh(mattressGeo, fabricMat);
        mattress.position.set(0, 0.54, -2.35);
        const headboard = new THREE.Mesh(headboardGeo, navyMat);
        headboard.position.set(0, 0.85, -3.72);
        const wardrobe = new THREE.Mesh(wardrobeGeo, fabricMat);
        wardrobe.position.set(-3.35, 1.25, -1.2);
        scene.add(bedFrame, mattress, headboard, wardrobe);
        disposables.push(bedFrameGeo, mattressGeo, headboardGeo, wardrobeGeo);
      } else if (roomKey.includes('kitchen')) {
        // Sample Kitchen
        const islandGeo = new THREE.BoxGeometry(2.8, 0.95, 1.2);
        const topGeo = new THREE.BoxGeometry(2.9, 0.08, 1.3);
        const counterGeo = new THREE.BoxGeometry(4.8, 0.92, 0.85);
        const upperCabGeo = new THREE.BoxGeometry(4.6, 0.85, 0.55);

        const island = new THREE.Mesh(islandGeo, navyMat);
        island.position.set(0, 0.48, -1.4);
        const top = new THREE.Mesh(topGeo, fabricMat);
        top.position.set(0, 0.98, -1.4);
        const counter = new THREE.Mesh(counterGeo, woodMat);
        counter.position.set(0, 0.46, -3.45);
        const upperCab = new THREE.Mesh(upperCabGeo, fabricMat);
        upperCab.position.set(0, 2.45, -3.6);
        scene.add(island, top, counter, upperCab);
        disposables.push(islandGeo, topGeo, counterGeo, upperCabGeo);
      } else {
        // Sample Living room
        const sofaBaseGeo = new THREE.BoxGeometry(2.8, 0.45, 1.0);
        const sofaBackGeo = new THREE.BoxGeometry(2.8, 0.55, 0.25);
        const tableGeo = new THREE.BoxGeometry(1.3, 0.38, 0.75);
        const rugGeo = new THREE.BoxGeometry(3.2, 0.02, 2.2);
        const tvConsoleGeo = new THREE.BoxGeometry(2.2, 0.45, 0.5);
        const tvScreenGeo = new THREE.BoxGeometry(1.6, 0.9, 0.06);

        const sofaBase = new THREE.Mesh(sofaBaseGeo, navyMat);
        sofaBase.position.set(0, 0.25, -2.5);
        const sofaBack = new THREE.Mesh(sofaBackGeo, navyMat);
        sofaBack.position.set(0, 0.65, -2.9);
        const table = new THREE.Mesh(tableGeo, woodMat);
        table.position.set(0, 0.2, -1.1);
        const rug = new THREE.Mesh(rugGeo, tealMat);
        rug.position.set(0, 0.02, -1.3);
        const consoleMesh = new THREE.Mesh(tvConsoleGeo, woodMat);
        consoleMesh.position.set(3.6, 0.23, 0);
        const tv = new THREE.Mesh(tvScreenGeo, windowFrameMat);
        tv.rotation.y = Math.PI / 2;
        tv.position.set(3.88, 1.35, 0);
        scene.add(sofaBase, sofaBack, table, rug, consoleMesh, tv);
        disposables.push(
          sofaBaseGeo,
          sofaBackGeo,
          tableGeo,
          rugGeo,
          tvConsoleGeo,
          tvScreenGeo
        );
      }
    }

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
    const animate = () => {
      if (inView) {
        controls.update();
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
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (mountEl.contains(renderer.domElement)) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported, activeIndex, currentRoom.url, currentRoom.room, hasRealPhoto, resetSeed]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interior 360 degree preview"
      data-hide-floating-wa="true"
      className="rounded-[14px] overflow-hidden border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
    >
      <div className="p-3.5 sm:p-4 bg-[#F7F3EC] dark:bg-[#0B1427] border-b border-[#E6DFD2] dark:border-[#223254] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {safeRooms.map((rm, idx) => (
            <button
              key={rm.room}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`min-h-[44px] px-4 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                idx === activeIndex
                  ? 'bg-[#B8893B] text-[#0E1A33]'
                  : 'bg-white dark:bg-[#111D36] border border-[#E6DFD2] dark:border-[#223254] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
              }`}
            >
              {rm.room}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setResetSeed((s) => s + 1)}
          className="min-h-[44px] px-4 rounded-full border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-xs font-semibold text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B] flex items-center gap-1.5 cursor-pointer transition"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#9E7430] dark:text-[#B8893B]" />
          <span>Reset view</span>
        </button>
      </div>

      <div className="relative h-[300px] sm:h-[380px] touch-pan-y bg-[#F7F3EC] dark:bg-[#0B1427]">
        {webglSupported ? (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <Compass className="w-9 h-9 text-[#9E7430] dark:text-[#B8893B] mb-2" />
            <p className="font-display font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
              {projectName} · {currentRoom.room}
            </p>
            <p className="text-sm text-[#4A5568] dark:text-slate-300 mt-1">
              360° interactive viewer requires WebGL support in your browser.
            </p>
          </div>
        )}

        <div className="absolute bottom-3 left-3 bg-[#0E1A33]/92 text-[#F7F3EC] px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 pointer-events-none">
          <Compass className="w-3.5 h-3.5 text-[#B8893B]" />
          <span>
            {hasRealPhoto
              ? `${currentRoom.room} · Drag to look around 360°`
              : `360° interior model (${currentRoom.room}) · Drag to look around · [REPLACE: 360 photo]`}
          </span>
        </div>
      </div>
    </div>
  );
};
