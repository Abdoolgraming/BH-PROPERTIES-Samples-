import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STATUS_COLORS } from '../../config/siteConfig';
import { Project, Unit } from '../../types/bh';
import { detectSoftwareWebGL, isWebGLAvailable } from '../../utils/threeHelpers';

interface Tower3DPreviewProps {
  project: Project;
  selectedUnitId: string | null;
  onSelectUnit?: (unit: Unit) => void;
}

const _vec2 = new THREE.Vector2();

export const Tower3DPreview: React.FC<Tower3DPreviewProps> = ({
  project,
  selectedUnitId,
  onSelectUnit,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());

  const selectedRef = useRef(selectedUnitId);
  const onSelectRef = useRef(onSelectUnit);
  const unitsRef = useRef(project.units);

  useEffect(() => {
    selectedRef.current = selectedUnitId;
  }, [selectedUnitId]);

  useEffect(() => {
    onSelectRef.current = onSelectUnit;
  }, [onSelectUnit]);

  useEffect(() => {
    unitsRef.current = project.units;
  }, [project.units]);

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
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F4F3EF');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.5,
      90
    );
    camera.position.set(13, 10, 15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 5.2, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;
    controls.minDistance = 8;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0xa8a29e, 0.85);
    const dir = new THREE.DirectionalLight(0xfffbeb, 1.5);
    dir.position.set(10, 18, 12);
    scene.add(hemi, dir);

    const disposables: Array<{ dispose: () => void }> = [];

    // Ground & Podium Lobby
    const baseGeo = new THREE.BoxGeometry(16, 0.25, 14);
    const baseMat = new THREE.MeshStandardMaterial({ color: '#E2E0D8', roughness: 0.9 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.12;
    scene.add(baseMesh);

    const podiumGeo = new THREE.BoxGeometry(8.2, 1.3, 4.4);
    const podiumMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.65 });
    const podium = new THREE.Mesh(podiumGeo, podiumMat);
    podium.position.y = 0.65;
    scene.add(podium);

    const roofGeo = new THREE.BoxGeometry(8.1, 0.35, 4.3);
    const roofMat = new THREE.MeshStandardMaterial({ color: '#16183D', roughness: 0.55 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 1.45 + 8 * 1.15;
    scene.add(roof);

    disposables.push(baseGeo, baseMat, podiumGeo, podiumMat, roofGeo, roofMat);

    // Individual Unit Blocks (8 floors x 4 wings A-D)
    const unitGeo = new THREE.BoxGeometry(1.75, 0.96, 3.6);
    disposables.push(unitGeo);

    const unitMeshes: Array<{ mesh: THREE.Mesh; unitId: string }> = [];
    const letterIndex: Record<string, number> = { A: -2.85, B: -0.95, C: 0.95, D: 2.85 };

    project.units.forEach((unit) => {
      const floor = unit.floor ?? 1;
      const letter = unit.unitLetter ?? 'A';
      const x = letterIndex[letter] ?? 0;
      const y = 1.35 + (floor - 1) * 1.15 + 0.5;

      const mat = new THREE.MeshStandardMaterial({
        color: STATUS_COLORS[unit.status],
        roughness: 0.42,
        metalness: 0.12,
      });
      disposables.push(mat);

      const mesh = new THREE.Mesh(unitGeo, mat);
      mesh.position.set(x, y, 0);
      mesh.userData.unitId = unit.id;
      scene.add(mesh);
      unitMeshes.push({ mesh, unitId: unit.id });
    });

    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 7) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _vec2.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_vec2, camera);
      const hits = raycaster.intersectObjects(
        unitMeshes.map((u) => u.mesh),
        false
      );
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.unitId as string;
        const found = unitsRef.current.find((u) => u.id === hitId);
        if (found) onSelectRef.current?.(found);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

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
        const selId = selectedRef.current;
        unitMeshes.forEach(({ mesh, unitId }) => {
          const unitData = unitsRef.current.find((u) => u.id === unitId);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (unitData) {
            mat.color.set(STATUS_COLORS[unitData.status]);
          }
          if (selId === unitId) {
            mat.emissive.set('#FFFFFF');
            mat.emissiveIntensity = 0.35;
            mesh.scale.set(1.06, 1.06, 1.08);
          } else {
            mat.emissive.set('#000000');
            mat.emissiveIntensity = 0;
            mesh.scale.set(1, 1, 1);
          }
        });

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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (mountEl.contains(renderer.domElement)) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported, project.units]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`${project.name} 3D building preview`}
      className="relative h-[320px] sm:h-[390px] rounded-[14px] overflow-hidden border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] dark:bg-[#111D36] shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
    >
      {webglSupported ? (
        <div ref={mountRef} className="w-full h-full cursor-pointer" />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-[#4A5568] dark:text-slate-300">
          3D building model requires WebGL. Use the floor selector grid beside it to inspect units.
        </div>
      )}
      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0E1A33]/90 border border-[#B8893B]/40 text-white text-xs font-medium pointer-events-none">
        3D Building View · Tap any floor wing
      </div>
    </div>
  );
};
