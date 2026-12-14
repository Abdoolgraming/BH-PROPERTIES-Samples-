import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STATUS_COLORS } from '../../config/siteConfig';
import { Project, Status, Unit } from '../../types/bh';
import {
  createAsphaltTexture,
  createGroundGrassTexture,
  createPlotLabelTexture,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from '../../utils/threeHelpers';
import { buildWhatsAppLink, formatNaira, trackEvent } from '../../utils/whatsapp';

interface Estate3DExplorerProps {
  project: Project;
  compactHero?: boolean;
  preferredTypeId?: string;
  onSelectUnit?: (unit: Unit) => void;
  onBookUnit?: (unit: Unit) => void;
}

const _vec2 = new THREE.Vector2();

export const Estate3DExplorer: React.FC<Estate3DExplorerProps> = ({
  project,
  compactHero = false,
  preferredTypeId,
  onSelectUnit,
  onBookUnit,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(() => {
    if (preferredTypeId) {
      const match =
        project.units.find((u) => u.typeId === preferredTypeId && u.status === 'available') ||
        project.units.find((u) => u.typeId === preferredTypeId);
      if (match) return match;
    }
    return project.units.find((u) => u.status === 'available') || project.units[0] || null;
  });
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [topView, setTopView] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Refs for mutable interaction inside Three.js lifecycle without re-creating canvas
  const filterRef = useRef<'all' | Status>(statusFilter);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const topViewRef = useRef<boolean>(topView);
  const selectedIdRef = useRef<string | null>(selectedUnit?.id || null);
  const onSelectUnitRef = useRef(onSelectUnit);
  const unitsRef = useRef<Unit[]>(project.units);
  const zoomDeltaRef = useRef<number>(0);
  const resetCamRef = useRef<boolean>(false);

  useEffect(() => {
    filterRef.current = statusFilter;
  }, [statusFilter]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    topViewRef.current = topView;
  }, [topView]);

  useEffect(() => {
    selectedIdRef.current = selectedUnit?.id || null;
  }, [selectedUnit]);

  useEffect(() => {
    onSelectUnitRef.current = onSelectUnit;
  }, [onSelectUnit]);

  useEffect(() => {
    if (!preferredTypeId) return;
    const match =
      project.units.find((u) => u.typeId === preferredTypeId && u.status === 'available') ||
      project.units.find((u) => u.typeId === preferredTypeId);
    if (match) {
      setSelectedUnit(match);
    }
  }, [preferredTypeId, project.units]);

  useEffect(() => {
    unitsRef.current = project.units;
    if (selectedUnit) {
      const fresh = project.units.find((u) => u.id === selectedUnit.id);
      if (fresh) setSelectedUnit(fresh);
    }
  }, [project.units, selectedUnit]);

  useEffect(() => {
    if (!webglSupported) return;
    const mountEl = mountRef.current;
    const outerEl = containerRef.current;
    if (!mountEl || !outerEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(mountEl.clientWidth, 300);
    const height = Math.max(mountEl.clientHeight, 320);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xf7f3ec);
    scene.background = skyColor;
    scene.fog = new THREE.Fog(0xf7f3ec, 30, 78);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    camera.position.set(16, 15, 19);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Studio environment map for subtle PBR highlights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced warm/cool lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x94a3b8, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(18, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.5);
    fillLight.position.set(-14, 12, -16);
    scene.add(fillLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const disposables: Array<{ dispose: () => void }> = [envTex];

    // Extended ground terrain
    const grassTex = createGroundGrassTexture(maxAniso);
    disposables.push(grassTex);
    const groundGeo = new THREE.PlaneGeometry(140, 140);
    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.92,
      metalness: 0.02,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);
    disposables.push(groundGeo, groundMat);

    // Paved Central Boulevard & Cross Roads (offset by +0.025 Y to avoid Z-fighting)
    const roadTex = createAsphaltTexture(maxAniso);
    disposables.push(roadTex);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    disposables.push(roadMat);

    const mainRoadGeo = new THREE.BoxGeometry(28, 0.05, 2.4);
    const mainRoad = new THREE.Mesh(mainRoadGeo, roadMat);
    mainRoad.position.set(0.2, 0.025, 0);
    mainRoad.receiveShadow = true;
    scene.add(mainRoad);
    disposables.push(mainRoadGeo);

    const crossRoadGeo = new THREE.BoxGeometry(2.2, 0.05, 22);
    const crossRoad = new THREE.Mesh(crossRoadGeo, roadMat);
    crossRoad.position.set(-7.2, 0.026, 0);
    crossRoad.receiveShadow = true;
    scene.add(crossRoad);
    disposables.push(crossRoadGeo);

    const eastRoad = new THREE.Mesh(crossRoadGeo, roadMat);
    eastRoad.position.set(7.4, 0.026, 0);
    eastRoad.receiveShadow = true;
    scene.add(eastRoad);

    // Composite Gatehouse Assembly at South Entrance
    const gateGroup = new THREE.Group();
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0e1a33, roughness: 0.65, metalness: 0.1 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.25 });
    const pillarGeo = new THREE.BoxGeometry(0.65, 1.9, 0.65);
    const archGeo = new THREE.BoxGeometry(4.2, 0.45, 0.9);
    const boothGeo = new THREE.BoxGeometry(1.1, 1.3, 1.0);

    const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
    leftPillar.position.set(-1.6, 0.95, 0);
    leftPillar.castShadow = true;
    const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
    rightPillar.position.set(1.6, 0.95, 0);
    rightPillar.castShadow = true;
    const arch = new THREE.Mesh(archGeo, roofMat);
    arch.position.set(0, 2.05, 0);
    arch.castShadow = true;
    const booth = new THREE.Mesh(boothGeo, pillarMat);
    booth.position.set(2.4, 0.65, 0.2);
    booth.castShadow = true;

    gateGroup.add(leftPillar, rightPillar, arch, booth);
    gateGroup.position.set(-7.2, 0, 11.4);
    scene.add(gateGroup);
    disposables.push(pillarMat, roofMat, pillarGeo, archGeo, boothGeo);

    // Perimeter low estate wall (4 sides with entrance gap)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.88, metalness: 0.02 });
    const wallNSGeo = new THREE.BoxGeometry(28.4, 0.75, 0.25);
    const wallEWGeo = new THREE.BoxGeometry(0.25, 0.75, 22.4);
    const northWall = new THREE.Mesh(wallNSGeo, wallMat);
    northWall.position.set(0.2, 0.375, -11.2);
    const westWall = new THREE.Mesh(wallEWGeo, wallMat);
    westWall.position.set(-14, 0.375, 0);
    const eastWall = new THREE.Mesh(wallEWGeo, wallMat);
    eastWall.position.set(14.4, 0.375, 0);
    scene.add(northWall, westWall, eastWall);
    disposables.push(wallMat, wallNSGeo, wallEWGeo);

    // Instanced Trees along estate boulevard & perimeter
    const treePositions: Array<[number, number]> = [
      [-12.8, -9.8], [-12.8, -5.0], [-12.8, 0.5], [-12.8, 6.0], [-12.8, 10.2],
      [13.4, -9.8], [13.4, -5.0], [13.4, 0.5], [13.4, 6.0], [13.4, 10.2],
      [-10.8, -1.6], [-3.2, -1.6], [2.4, -1.6], [9.6, -1.6],
      [-10.8, 1.6], [-3.2, 1.6], [2.4, 1.6], [9.6, 1.6],
      [-11.5, -10.3], [-4.5, -10.3], [3.5, -10.3], [10.5, -10.3],
    ];
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.9, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
    const canopyGeo = new THREE.ConeGeometry(0.65, 1.5, 9);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x5c6e60, roughness: 0.85 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    treePositions.forEach(([tx, tz], i) => {
      const s = 0.85 + ((i * 17) % 30) / 100;
      dummy.position.set(tx, 0.45 * s, tz);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 1.45 * s, tz);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);

      tint.setHSL(0.36, 0.16, 0.40 + (i % 3) * 0.04);
      canopies.setColorAt(i, tint);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    trunks.castShadow = !isSoftwareGl;
    canopies.castShadow = !isSoftwareGl;
    scene.add(trunks, canopies);
    disposables.push(trunkGeo, trunkMat, canopyGeo, canopyMat);

    // Shared geometries/materials for composite plot models
    const houseBodyMat = new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.65, metalness: 0.03 });
    const houseRoofMat = new THREE.MeshStandardMaterial({ color: 0x0e1a33, roughness: 0.55, metalness: 0.15 });
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.5 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xb8893b, roughness: 0.78, metalness: 0.08 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x0e1a33, roughness: 0.35, metalness: 0.6 });
    const flagMat = new THREE.MeshStandardMaterial({ color: 0x1f8a5b, roughness: 0.7, side: THREE.DoubleSide });
    disposables.push(houseBodyMat, houseRoofMat, windowMat, frameMat, poleMat, flagMat);

    interface PlotVisual {
      unit: Unit;
      group: THREE.Group;
      padMat: THREE.MeshStandardMaterial;
      hitMesh: THREE.Mesh;
      flagMesh?: THREE.Mesh;
      baseY: number;
    }

    const plotVisuals: PlotVisual[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    project.units.forEach((unit) => {
      const w = unit.width || 3.2;
      const d = unit.depth || 3.2;
      const px = unit.x ?? 0;
      const pz = unit.z ?? 0;

      const plotGroup = new THREE.Group();
      plotGroup.position.set(px, 0, pz);

      const statusHex = STATUS_COLORS[unit.status];
      const padMat = new THREE.MeshStandardMaterial({
        color: statusHex,
        roughness: 0.6,
        metalness: 0.08,
        transparent: true,
        opacity: 0.94,
      });
      const padGeo = new THREE.BoxGeometry(w, 0.18, d);
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.position.y = 0.09;
      padMesh.receiveShadow = true;
      padMesh.castShadow = !isSoftwareGl;
      padMesh.userData.unitId = unit.id;
      plotGroup.add(padMesh);
      disposables.push(padGeo, padMat);

      const labelTex = createPlotLabelTexture(unit.id, statusHex, maxAniso);
      const labelGeo = new THREE.PlaneGeometry(1.5, 0.75);
      const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.rotation.x = -Math.PI / 2;
      labelMesh.position.set(0, 0.195, d * 0.28);
      plotGroup.add(labelMesh);
      disposables.push(labelTex, labelGeo, labelMat);

      let flagMesh: THREE.Mesh | undefined;

      if (unit.status === 'sold') {
        const plinthGeo = new THREE.BoxGeometry(w * 0.62, 0.15, d * 0.48);
        const plinth = new THREE.Mesh(plinthGeo, wallMat);
        plinth.position.set(0, 0.25, -d * 0.1);

        const bodyGeo = new THREE.BoxGeometry(w * 0.56, 0.85, d * 0.42);
        const body = new THREE.Mesh(bodyGeo, houseBodyMat);
        body.position.set(0, 0.72, -d * 0.1);
        body.castShadow = !isSoftwareGl;

        const roofGeo = new THREE.ConeGeometry(w * 0.44, 0.48, 4);
        const roof = new THREE.Mesh(roofGeo, houseRoofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, 1.38, -d * 0.1);
        roof.castShadow = !isSoftwareGl;

        const winGeo = new THREE.BoxGeometry(w * 0.36, 0.28, d * 0.44);
        const win = new THREE.Mesh(winGeo, windowMat);
        win.position.set(0, 0.78, -d * 0.1);

        plotGroup.add(plinth, body, roof, win);
        disposables.push(plinthGeo, bodyGeo, roofGeo, winGeo);
      } else if (unit.status === 'reserved') {
        const slabGeo = new THREE.BoxGeometry(w * 0.58, 0.12, d * 0.44);
        const slab = new THREE.Mesh(slabGeo, wallMat);
        slab.position.set(0, 0.24, -d * 0.1);

        const colGeo = new THREE.BoxGeometry(0.14, 0.75, 0.14);
        const offsets = [
          [-w * 0.22, -d * 0.26],
          [w * 0.22, -d * 0.26],
          [-w * 0.22, d * 0.06],
          [w * 0.22, d * 0.06],
        ];
        offsets.forEach(([ox, oz]) => {
          const col = new THREE.Mesh(colGeo, frameMat);
          col.position.set(ox, 0.65, oz);
          plotGroup.add(col);
        });

        const lintelGeo = new THREE.BoxGeometry(w * 0.54, 0.1, d * 0.4);
        const lintel = new THREE.Mesh(lintelGeo, frameMat);
        lintel.position.set(0, 1.02, -d * 0.1);

        plotGroup.add(slab, lintel);
        disposables.push(slabGeo, colGeo, lintelGeo);
      } else {
        const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6);
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(0, 0.8, -d * 0.12);

        const flagGeo = new THREE.PlaneGeometry(0.62, 0.36, 4, 1);
        flagMesh = new THREE.Mesh(flagGeo, flagMat);
        flagMesh.position.set(0.32, 1.24, -d * 0.12);

        plotGroup.add(pole, flagMesh);
        disposables.push(poleGeo, flagGeo);
      }

      scene.add(plotGroup);
      clickableMeshes.push(padMesh);
      plotVisuals.push({
        unit,
        group: plotGroup,
        padMat,
        hitMesh: padMesh,
        flagMesh,
        baseY: 0,
      });
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minPolarAngle = 0.15;
    controls.minDistance = 8;
    controls.maxDistance = 42;
    controls.enablePan = !compactHero;
    controls.autoRotate = true;
    controls.autoRotateSpeed = compactHero ? 0.85 : 0.45;
    controls.target.set(0, 0.5, 0);

    const raycaster = new THREE.Raycaster();
    let hoveredId: string | null = null;
    let isVisible = true;
    let frameId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(outerEl);

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    let lastMove = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (compactHero) return;
      const now = performance.now();
      if (now - lastMove < 40) return;
      lastMove = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_vec2, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      hoveredId = hits.length > 0 ? (hits[0].object.userData.unitId as string) : null;
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
    };

    let downPos = { x: 0, y: 0 };
    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_vec2, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const unitId = hits[0].object.userData.unitId as string;
        const found = unitsRef.current.find((u) => u.id === unitId);
        if (found) {
          setSelectedUnit(found);
          trackEvent('SelectUnit', { unitId: found.id, price: found.price });
          onSelectUnitRef.current?.(found);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      const w = Math.max(mountEl.clientWidth, 280);
      const h = Math.max(mountEl.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (isVisible) {
        if (resetCamRef.current) {
          camera.position.set(16, 15, 19);
          controls.target.set(0, 0.5, 0);
          resetCamRef.current = false;
        }
        if (zoomDeltaRef.current !== 0) {
          const factor = zoomDeltaRef.current > 0 ? 0.85 : 1.18;
          camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
          zoomDeltaRef.current = 0;
        }
        if (topViewRef.current) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, 0.01, 5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 29, 5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, 0.5, 5, delta);
        }

        controls.autoRotate = autoRotateRef.current && !isSoftwareGl;
        controls.update();

        const activeFilter = filterRef.current;
        const currentSelected = selectedIdRef.current;

        plotVisuals.forEach((pv, idx) => {
          const freshUnit = unitsRef.current.find((u) => u.id === pv.unit.id) || pv.unit;
          pv.padMat.color.set(STATUS_COLORS[freshUnit.status]);

          const matchesFilter = activeFilter === 'all' || freshUnit.status === activeFilter;
          const targetOpacity = matchesFilter ? 0.94 : 0.22;
          pv.padMat.opacity = THREE.MathUtils.damp(pv.padMat.opacity, targetOpacity, 8, delta);

          const isFocused = pv.unit.id === hoveredId || pv.unit.id === currentSelected;
          const targetY = isFocused && matchesFilter ? 0.35 : 0;
          pv.group.position.y = THREE.MathUtils.damp(pv.group.position.y, targetY, 10, delta);

          if (pv.flagMesh && !isSoftwareGl) {
            pv.flagMesh.rotation.y = Math.sin(elapsed * 3.2 + idx) * 0.25;
          }
        });

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [webglSupported, project.slug, compactHero, project.units]);

  const counts = useMemo(() => {
    const avail = project.units.filter((u) => u.status === 'available').length;
    const res = project.units.filter((u) => u.status === 'reserved').length;
    const sold = project.units.filter((u) => u.status === 'sold').length;
    return { avail, res, sold };
  }, [project.units]);

  const selectedType = selectedUnit
    ? project.types.find((t) => t.id === selectedUnit.typeId)
    : undefined;

  if (!webglSupported) {
    return (
      <div
        role="region"
        aria-label="Hutu Crest Estate plot availability list"
        className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-6"
      >
        <p className="text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
          3D map unavailable on this device — showing plot availability list
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {project.units.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelectedUnit(u)}
              className="rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] p-4 text-left cursor-pointer"
            >
              <p className="text-sm font-bold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                {u.id}
              </p>
              <p className="text-xs capitalize text-[#4A5568] dark:text-slate-300">{u.status}</p>
              <p className="mt-1 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                {formatNaira(u.price)}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (compactHero) {
    return (
      <div
        ref={containerRef}
        role="region"
        aria-label={`${project.name} 3D estate view`}
        data-hide-floating-wa="true"
        className="relative h-full min-h-[340px] w-full overflow-hidden rounded-[14px] border border-[#E6DFD2]/30 bg-[#F7F3EC]"
      >
        <div ref={mountRef} className="h-full min-h-[340px] w-full" />
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-[14px] bg-[#0E1A33]/92 px-3.5 py-2 text-xs font-medium text-[#F7F3EC]">
          <span>{project.name} · Drag to rotate 3D estate</span>
          <span className="tabular-nums text-emerald-300 font-semibold">
            {counts.avail} Available
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="space-y-6"
      role="region"
      aria-label="Hutu Crest Estate Interactive 3D Plot Map"
      data-hide-floating-wa="true"
    >
      {/* Status Filter Pills & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter plots by status">
          {(
            [
              { id: 'all', label: `All (${project.units.length})` },
              { id: 'available', label: `Available (${counts.avail})`, color: STATUS_COLORS.available },
              { id: 'reserved', label: `Reserved (${counts.res})`, color: STATUS_COLORS.reserved },
              { id: 'sold', label: `Sold (${counts.sold})`, color: STATUS_COLORS.sold },
            ] as const
          ).map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893B] ${
                  active
                    ? 'border-[#B8893B] bg-[#B8893B] text-[#0E1A33]'
                    : 'border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] text-[#0E1A33] dark:text-[#F7F3EC] hover:border-[#B8893B]'
                }`}
              >
                {'color' in chip && (
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: chip.color }}
                  />
                )}
                <span className="tabular-nums">{chip.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#4A5568] dark:text-slate-300">
          Tap or click any plot on the 3D map to inspect size, price, and availability.
        </p>
      </div>

      {/* Main 3D Viewport + Side Details Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          ref={containerRef}
          className="relative min-h-[420px] overflow-hidden rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] lg:col-span-8 shadow-[0_8px_30px_rgba(14,26,51,0.08)]"
        >
          <div ref={mountRef} className="h-[430px] w-full sm:h-[500px]" />

          {/* Clean Top-Left Spec Label */}
          <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/95 dark:bg-[#0E1A33]/95 px-3.5 py-1.5 text-xs font-semibold text-[#0E1A33] dark:text-[#F7F3EC] border border-[#E6DFD2] dark:border-[#223254]">
            <span>{project.name}</span>
            <span aria-hidden="true" className="mx-1.5 opacity-50">
              ·
            </span>
            <span className="text-[#4A5568] dark:text-slate-300 font-medium">3D Plot Layout</span>
          </div>

          {/* Unified Collapsible Bottom Control Dock */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[94%]">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="mb-1 rounded-t-[14px] border border-b-0 border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#0E1A33] px-3.5 py-1 text-xs font-semibold text-[#0E1A33] dark:text-[#F7F3EC] cursor-pointer"
            >
              {dockCollapsed ? 'Show 3D Controls' : 'Hide Controls'}
            </button>

            {!dockCollapsed && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#0E1A33] p-1.5 shadow-[0_8px_30px_rgba(14,26,51,0.12)]">
                <button
                  type="button"
                  onClick={() => {
                    zoomDeltaRef.current = 1;
                  }}
                  aria-label="Zoom in"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-[#F7F3EC] dark:hover:bg-[#16284D] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    zoomDeltaRef.current = -1;
                  }}
                  aria-label="Zoom out"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-[#F7F3EC] dark:hover:bg-[#16284D] cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTopView((prev) => !prev)}
                  className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    topView
                      ? 'bg-[#0E1A33] text-[#F7F3EC] dark:bg-[#B8893B] dark:text-[#0E1A33]'
                      : 'text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-[#F7F3EC] dark:hover:bg-[#16284D]'
                  }`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Top View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    autoRotate
                      ? 'bg-[#1F8A5B] text-white'
                      : 'text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-[#F7F3EC] dark:hover:bg-[#16284D]'
                  }`}
                >
                  {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>Rotate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTopView(false);
                    resetCamRef.current = true;
                  }}
                  aria-label="Reset camera"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[#0E1A33] dark:text-[#F7F3EC] hover:bg-[#F7F3EC] dark:hover:bg-[#16284D] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Plot Details Panel */}
        <div className="flex flex-col justify-between rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-white dark:bg-[#111D36] p-6 lg:col-span-4 shadow-[0_8px_30px_rgba(14,26,51,0.08)]">
          {selectedUnit ? (
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#9E7430] dark:text-[#B8893B] tabular-nums">
                  Plot {selectedUnit.id}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0E1A33] dark:text-[#F7F3EC] capitalize">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[selectedUnit.status] }}
                  />
                  <span>{selectedUnit.status}</span>
                </span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC]">
                {selectedType?.name || 'Residential Plot'}
              </h3>

              <p className="mt-2 font-display text-2xl font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                {formatNaira(selectedUnit.price)}
              </p>

              <dl className="mt-5 divide-y divide-[#E6DFD2] dark:divide-[#223254] border-y border-[#E6DFD2] dark:border-[#223254] text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4A5568] dark:text-slate-300">Plot Size</dt>
                  <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                    {selectedType?.sizeSqm || 300} sqm
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4A5568] dark:text-slate-300">Dimensions</dt>
                  <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                    {selectedUnit.dimensions || '15m × 20m'}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5 gap-3">
                  <dt className="text-[#4A5568] dark:text-slate-300 shrink-0">Road Access</dt>
                  <dd className="text-right font-medium text-[#0E1A33] dark:text-[#F7F3EC]">
                    {selectedUnit.roadAccess || 'Central Estate Boulevard'}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4A5568] dark:text-slate-300">Initial Deposit (50%)</dt>
                  <dd className="font-semibold text-[#0E1A33] dark:text-[#F7F3EC] tabular-nums">
                    {formatNaira(Math.round(selectedUnit.price * 0.5))}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-[#4A5568] dark:text-slate-300">
              <Eye className="h-8 w-8 mb-2 opacity-60" />
              <p>Select any plot on the 3D map to inspect its price and details.</p>
            </div>
          )}

          {selectedUnit && (
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => onBookUnit?.(selectedUnit)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-[14px] bg-[#B8893B] hover:bg-[#9E7430] px-4 py-3 text-sm font-bold text-[#0E1A33] transition-colors cursor-pointer"
              >
                Book a visit for {selectedUnit.id}
              </button>

              <a
                href={buildWhatsAppLink(
                  `Hello BH Properties Ltd, I would like to ask about Plot ${selectedUnit.id} (${
                    selectedType?.name || ''
                  }, ${selectedType?.sizeSqm || ''} sqm) at ${project.name} priced at ${formatNaira(
                    selectedUnit.price
                  )}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('WhatsAppClick', { unit: selectedUnit.id })}
                className="flex min-h-[48px] w-full items-center justify-center rounded-[14px] border border-[#E6DFD2] dark:border-[#223254] bg-[#F7F3EC] dark:bg-[#0B1427] px-4 py-3 text-sm font-semibold text-[#0E1A33] dark:text-[#F7F3EC] transition hover:border-[#B8893B]"
              >
                Ask on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
