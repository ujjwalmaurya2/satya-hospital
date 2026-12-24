import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { cn } from '../../lib/cn';

interface DoctorBear3DProps {
  className?: string;
  label?: string;
}

function smoothWindow(phase: number, start: number, end: number, fade = 0.04): number {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const fadeIn = clamp01((phase - start) / fade);
  const fadeOut = clamp01((end - phase) / fade);
  const s = (t: number) => t * t * (3 - 2 * t);
  return s(fadeIn) * s(fadeOut);
}

/**
 * Interactive 3D standing Satya Hospital doctor teddy bear rendered with Three.js.
 * Stands upright on two feet and performs a choreographed baby-dance routine
 * with articulated legs, arms, elbows, torso, head, ears, and stethoscope.
 */
export const DoctorBear3D: React.FC<DoctorBear3DProps> = ({
  className,
  label = 'Satya Hospital dancing doctor teddy bear',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerDanceRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 140);
    const height = Math.max(container.clientHeight, 160);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.22, 5.25);
    camera.lookAt(0, 0.18, 0);

    // Warm sunlit healthcare studio lighting
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xbcd8e6, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.75);
    keyLight.position.set(2.4, 3.8, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8acbee, 0.9);
    rimLight.position.set(-2.8, 2.2, -2.5);
    scene.add(rimLight);

    // Track geometries & materials for clean disposal on unmount
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const matFur = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf7e7c8, roughness: 0.78, metalness: 0.02 })
    );
    const matMuzzle = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfff5e0, roughness: 0.75, metalness: 0.02 })
    );
    const matPeach = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf39252, roughness: 0.65, metalness: 0.04 })
    );
    const matBlush = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf69a82, roughness: 0.8, metalness: 0 })
    );
    const matNose = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd96627, roughness: 0.32, metalness: 0.05 })
    );
    const matEye = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x133447, roughness: 0.14, metalness: 0.1 })
    );
    const matWhite = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.05 })
    );
    const matScrub = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0b6e77, roughness: 0.76, metalness: 0.03 })
    );
    const matScrubTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x07535a, roughness: 0.8, metalness: 0.02 })
    );
    const matPocket = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf2aa0d, roughness: 0.58, metalness: 0.05 })
    );
    const matTube = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x52c4bc, roughness: 0.42, metalness: 0.08 })
    );
    const matTongue = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xef7b68, roughness: 0.55, metalness: 0 })
    );
    const matShadow = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x183e55,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );

    // Ground shadow directly beneath his feet
    const floorY = -1.04;
    const shadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.56, 32)), matShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, floorY, 0);
    scene.add(shadow);

    // Root transform (standing height, jump & spin)
    const bearRoot = new THREE.Group();
    scene.add(bearRoot);

    // Hips / Pelvis
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, -0.34, 0);
    bearRoot.add(pelvisGroup);

    const hipMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.37, 28, 22)), matScrub);
    hipMesh.scale.set(1.06, 0.72, 0.92);
    hipMesh.position.set(0, 0.04, 0);
    pelvisGroup.add(hipMesh);

    const tail = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 14)), matFur);
    tail.position.set(0, 0.04, -0.35);
    pelvisGroup.add(tail);

    // Helper to build an articulated standing leg + foot
    const makeLeg = (side: -1 | 1) => {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.21, -0.06, 0);
      pelvisGroup.add(hipPivot);

      const legLimb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.135, 0.24, 12, 20)), matFur);
      legLimb.position.set(0, -0.22, 0);
      hipPivot.add(legLimb);

      const footPivot = new THREE.Group();
      footPivot.position.set(0, -0.45, 0.04);
      hipPivot.add(footPivot);

      const foot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.175, 22, 16)), matFur);
      foot.scale.set(0.95, 0.62, 1.32);
      foot.position.set(0, -0.05, 0.04);
      footPivot.add(foot);

      // Cute sole pad visible on kicks
      const sole = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 12)), matPeach);
      sole.scale.set(0.9, 0.3, 1.15);
      sole.position.set(0, -0.11, 0.04);
      footPivot.add(sole);

      return { hipPivot, footPivot };
    };

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Upper Torso (doctor scrubs)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.04, 0);
    pelvisGroup.add(torsoGroup);

    const scrubBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.35, 0.42, 0.66, 28)),
      matScrub
    );
    scrubBody.position.set(0, 0.3, 0);
    torsoGroup.add(scrubBody);

    const shoulderCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 28, 18)), matScrub);
    shoulderCap.scale.set(1.06, 0.56, 0.88);
    shoulderCap.position.set(0, 0.58, 0);
    torsoGroup.add(shoulderCap);

    // V-neck collar inset
    const collarLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.04, 0.06)), matScrubTrim);
    collarLeft.position.set(-0.06, 0.56, 0.32);
    collarLeft.rotation.z = -0.58;
    torsoGroup.add(collarLeft);
    const collarRight = collarLeft.clone();
    collarRight.position.x = 0.06;
    collarRight.rotation.z = 0.58;
    torsoGroup.add(collarRight);

    // Golden-yellow scrub pocket on chest
    const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.17, 0.16, 0.05)), matPocket);
    pocket.position.set(0.14, 0.24, 0.38);
    torsoGroup.add(pocket);

    // Stethoscope around neck + front chestpiece
    const stethGroup = new THREE.Group();
    torsoGroup.add(stethGroup);

    const neckArc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.03, 12, 28, Math.PI * 1.15)),
      matTube
    );
    neckArc.position.set(0, 0.62, 0.05);
    neckArc.rotation.x = Math.PI * 0.42;
    neckArc.rotation.z = -Math.PI * 0.08;
    stethGroup.add(neckArc);

    const leftTube = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.025, 0.24, 8, 12)), matTube);
    leftTube.position.set(-0.17, 0.46, 0.32);
    leftTube.rotation.z = -0.14;
    stethGroup.add(leftTube);

    const rightTube = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.025, 0.22, 8, 12)), matTube);
    rightTube.position.set(0.17, 0.47, 0.32);
    rightTube.rotation.z = 0.14;
    stethGroup.add(rightTube);

    const chestPieceRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24)),
      matWhite
    );
    chestPieceRing.rotation.x = Math.PI / 2;
    chestPieceRing.position.set(0.18, 0.33, 0.37);
    stethGroup.add(chestPieceRing);

    const chestPieceCenter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 20)),
      matPocket
    );
    chestPieceCenter.rotation.x = Math.PI / 2;
    chestPieceCenter.position.set(0.18, 0.33, 0.375);
    stethGroup.add(chestPieceCenter);

    // Articulated Arms (Shoulder -> Sleeve -> Upper Arm -> Elbow -> Forearm -> Paw)
    const makeArm = (side: -1 | 1) => {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * 0.41, 0.53, 0.02);
      torsoGroup.add(shoulderPivot);

      const sleeve = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 18, 16)), matScrub);
      sleeve.scale.set(1.05, 1.15, 0.98);
      sleeve.position.set(side * 0.04, -0.05, 0);
      shoulderPivot.add(sleeve);

      const upperArm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.105, 0.18, 10, 16)), matFur);
      upperArm.position.set(side * 0.04, -0.18, 0);
      shoulderPivot.add(upperArm);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(side * 0.04, -0.3, 0);
      shoulderPivot.add(elbowPivot);

      const forearm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.1, 0.16, 10, 16)), matFur);
      forearm.position.set(0, -0.1, 0);
      elbowPivot.add(forearm);

      const paw = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 18, 16)), matFur);
      paw.position.set(0, -0.22, 0.01);
      elbowPivot.add(paw);

      // Cute peach palm pad
      const palm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 14, 12)), matPeach);
      palm.scale.set(1, 0.9, 0.45);
      palm.position.set(0, -0.22, 0.095);
      elbowPivot.add(palm);

      return { shoulderPivot, elbowPivot };
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Head Group
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.72, 0.02);
    torsoGroup.add(headPivot);

    const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.47, 32, 24)), matFur);
    cranium.scale.set(1.08, 0.96, 0.96);
    cranium.position.set(0, 0.35, 0);
    headPivot.add(cranium);

    // Ears
    const makeEar = (side: -1 | 1) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.39, 0.71, -0.02);
      headPivot.add(earPivot);

      const outerEar = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.17, 20, 16)), matFur);
      outerEar.scale.set(1, 1, 0.56);
      earPivot.add(outerEar);

      const innerEar = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 16, 14)), matPeach);
      innerEar.scale.set(1, 1, 0.42);
      innerEar.position.set(0, 0, 0.052);
      earPivot.add(innerEar);

      return earPivot;
    };

    const leftEar = makeEar(-1);
    const rightEar = makeEar(1);

    // Snout / Muzzle
    const muzzle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 24, 18)), matMuzzle);
    muzzle.scale.set(1.18, 0.94, 0.78);
    muzzle.position.set(0, 0.24, 0.37);
    headPivot.add(muzzle);

    const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 18, 14)), matNose);
    nose.scale.set(1.22, 0.85, 0.8);
    nose.position.set(0, 0.32, 0.49);
    headPivot.add(nose);

    // Cheerful open smile + tongue
    const mouthBg = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 16, 12)), matEye);
    mouthBg.scale.set(1.15, 0.78, 0.35);
    mouthBg.position.set(0, 0.19, 0.475);
    headPivot.add(mouthBg);

    const tongue = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 14, 10)), matTongue);
    tongue.scale.set(1.15, 0.65, 0.4);
    tongue.position.set(0, 0.155, 0.49);
    headPivot.add(tongue);

    // Eyes + catchlight sparkles + brows + blush cheeks
    ([-1, 1] as const).forEach(side => {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 18, 16)), matEye);
      eye.scale.set(0.92, 1.15, 0.65);
      eye.position.set(side * 0.19, 0.41, 0.405);
      headPivot.add(eye);

      const glint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.02, 10, 10)), matWhite);
      glint.position.set(side * 0.19 + 0.02, 0.435, 0.44);
      headPivot.add(glint);

      const brow = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.015, 0.06, 6, 10)), matEye);
      brow.rotation.z = Math.PI / 2 - side * 0.25;
      brow.position.set(side * 0.2, 0.54, 0.39);
      headPivot.add(brow);

      const cheek = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 16, 12)), matBlush);
      cheek.scale.set(1.1, 0.85, 0.35);
      cheek.position.set(side * 0.29, 0.27, 0.36);
      headPivot.add(cheek);
    });

    // ResizeObserver for crisp high-DPI scaling
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 100);
      const h = Math.max(container.clientHeight, 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 5-second interactive 3D baby dance + gentle hello wave on page load
    const timer = new THREE.Timer();
    timer.connect(document);

    const DANCE_DURATION = 5.0;
    const HELLO_DURATION = 2.4;
    let danceStartAt: number | null = null;
    let lastElapsed = 0;

    triggerDanceRef.current = () => {
      if (prefersReducedMotion) return;
      danceStartAt = lastElapsed;
    };

    const applyHelloAndIdlePose = (elapsed: number) => {
      // Gentle standing breath
      const breath = Math.sin(elapsed * 2.1);
      // Friendly hello wave during first 2.4s after site opens
      const helloActive = elapsed < HELLO_DURATION ? Math.sin((elapsed / HELLO_DURATION) * Math.PI) : 0;
      const waveMotion = Math.sin(elapsed * 9.5) * 0.32 * helloActive;

      bearRoot.position.set(0, 0, 0);
      bearRoot.rotation.set(0, 0, 0);
      bearRoot.scale.set(1 + breath * 0.012, 1 - breath * 0.012, 1 + breath * 0.012);

      pelvisGroup.rotation.set(0, 0, 0);
      torsoGroup.rotation.set(0, 0, -helloActive * 0.04);

      leftLeg.hipPivot.rotation.set(0, 0, 0);
      leftLeg.footPivot.rotation.set(0, 0, 0);
      rightLeg.hipPivot.rotation.set(0, 0, 0);
      rightLeg.footPivot.rotation.set(0, 0, 0);

      // Right arm waves hello on load, then rests gently at his side
      leftArm.shoulderPivot.rotation.set(0, 0, -0.18 - breath * 0.03);
      leftArm.elbowPivot.rotation.set(-0.25, 0, 0);

      rightArm.shoulderPivot.rotation.set(
        -helloActive * 0.2,
        0,
        0.18 + breath * 0.03 + helloActive * 1.95
      );
      rightArm.elbowPivot.rotation.set(-0.25 - helloActive * 0.35, 0, waveMotion);

      headPivot.rotation.set(0.02 * breath, helloActive * 0.1, -helloActive * 0.1 + breath * 0.03);
      leftEar.rotation.z = breath * 0.03;
      rightEar.rotation.z = -breath * 0.03;
      stethGroup.rotation.set(0, 0, 0);

      shadow.scale.set(1, 1, 1);
      shadow.position.x = 0;
      matShadow.opacity = 0.2;
    };

    const applyDancePose = (danceElapsed: number) => {
      const phase = Math.min(1, danceElapsed / DANCE_DURATION); // 0..1 over 5 seconds
      const beat = danceElapsed * 7.6; // upbeat energetic baby dance tempo
      const doubleBeat = beat * 2;

      // Smooth fade-in (0..0.25s) and fade-out (4.6..5.0s) back to neutral standing pose
      const envIn = Math.min(1, danceElapsed / 0.25);
      const envOut = Math.min(1, (DANCE_DURATION - danceElapsed) / 0.4);
      const smooth = (v: number) => v * v * (3 - 2 * v);
      const envelope = smooth(envIn) * smooth(envOut);

      // 4 choreographed baby dance moves across the 5 seconds
      const wGroove = smoothWindow(phase, 0.0, 0.32, 0.06);
      const wJumpCheer = smoothWindow(phase, 0.26, 0.56, 0.06);
      const wTwist = smoothWindow(phase, 0.50, 0.78, 0.06);
      const wSpin = smoothWindow(phase, 0.72, 1.0, 0.06);
      const weightSum = Math.max(0.001, wGroove + wJumpCheer + wTwist + wSpin);

      const bounce = Math.abs(Math.sin(beat));
      const sideSway = Math.sin(beat);

      // Move 1: Standing Foot-Stomp & Arm Groove
      const gRootY = bounce * 0.08;
      const gRootX = sideSway * 0.09;
      const gPelvisTiltZ = sideSway * 0.15;
      const gTorsoTiltZ = -sideSway * 0.13;
      const gTorsoYaw = Math.sin(beat) * 0.24;
      const gLeftLegX = Math.max(0, Math.sin(beat)) * 0.6;
      const gRightLegX = Math.max(0, -Math.sin(beat)) * 0.6;
      const gLeftArmZ = -0.55 - Math.max(0, Math.sin(beat)) * 1.5;
      const gRightArmZ = 0.55 + Math.max(0, -Math.sin(beat)) * 1.5;
      const gLeftElbowX = -0.95 - Math.sin(doubleBeat) * 0.38;
      const gRightElbowX = -0.95 + Math.sin(doubleBeat) * 0.38;

      // Move 2: Baby Double-Hand Cheer & Jump
      const hopPhase = Math.max(0, Math.sin(doubleBeat * 0.7));
      const jRootY = hopPhase * 0.28 - (1 - hopPhase) * 0.05;
      const jRootX = Math.sin(beat * 0.5) * 0.07;
      const jPelvisTiltZ = Math.sin(beat) * 0.09;
      const jTorsoTiltZ = Math.sin(beat) * 0.11;
      const jTorsoYaw = Math.sin(beat * 0.7) * 0.16;
      const jLegKick = hopPhase * 0.36;
      const jArmRaise = 2.2 + Math.sin(doubleBeat) * 0.34;
      const jElbowFlex = -0.45 + Math.cos(doubleBeat) * 0.32;

      // Move 3: Hip Twist & Wave Shuffle
      const tRootY = Math.abs(Math.sin(doubleBeat * 0.75)) * 0.07;
      const tRootX = Math.sin(beat * 0.85) * 0.12;
      const tPelvisYaw = Math.sin(beat) * 0.45;
      const tTorsoYaw = -Math.sin(beat) * 0.38;
      const tLeftArmZ = -0.45;
      const tRightArmZ = 1.95 + Math.sin(doubleBeat) * 0.5;
      const tRightArmX = -0.35;

      // Move 4: Celebratory 360° Spin & Finale
      const spinLocal = Math.max(0, Math.min(1, (phase - 0.74) / 0.22));
      const smoothSpin = smooth(spinLocal);
      const sYaw = smoothSpin * Math.PI * 2;
      const sRootY = Math.sin(spinLocal * Math.PI) * 0.24;
      const sArmZ = 1.5 + Math.sin(doubleBeat) * 0.38;

      const targetY = (wGroove * gRootY + wJumpCheer * jRootY + wTwist * tRootY + wSpin * sRootY) / weightSum;
      const targetX = (wGroove * gRootX + wJumpCheer * jRootX + wTwist * tRootX) / weightSum;

      bearRoot.position.y = targetY * envelope;
      bearRoot.position.x = targetX * envelope;
      bearRoot.rotation.y = ((wSpin * sYaw) / weightSum) * envelope;

      const stretch = 1 + (bearRoot.position.y - 0.03) * 0.22;
      bearRoot.scale.set(
        1 / Math.sqrt(Math.max(0.86, stretch)),
        Math.max(0.92, stretch),
        1 / Math.sqrt(Math.max(0.86, stretch))
      );

      pelvisGroup.rotation.z = ((wGroove * gPelvisTiltZ + wJumpCheer * jPelvisTiltZ) / weightSum) * envelope;
      pelvisGroup.rotation.y = ((wTwist * tPelvisYaw) / weightSum) * envelope;

      torsoGroup.rotation.z = ((wGroove * gTorsoTiltZ + wJumpCheer * jTorsoTiltZ) / weightSum) * envelope;
      torsoGroup.rotation.y =
        ((wGroove * gTorsoYaw + wJumpCheer * jTorsoYaw + wTwist * tTorsoYaw) / weightSum) * envelope;

      const leftLegAngle =
        ((wGroove * gLeftLegX + wJumpCheer * jLegKick + wTwist * Math.max(0, Math.cos(beat)) * 0.38 + wSpin * 0.38) /
          weightSum) *
        envelope;
      const rightLegAngle =
        ((wGroove * gRightLegX + wJumpCheer * jLegKick + wTwist * Math.max(0, -Math.cos(beat)) * 0.38 + wSpin * 0.22) /
          weightSum) *
        envelope;

      leftLeg.hipPivot.rotation.x = -leftLegAngle;
      leftLeg.hipPivot.rotation.z = -((wJumpCheer * hopPhase * 0.26) / weightSum) * envelope;
      leftLeg.footPivot.rotation.x = leftLegAngle * 0.65;

      rightLeg.hipPivot.rotation.x = -rightLegAngle;
      rightLeg.hipPivot.rotation.z = ((wJumpCheer * hopPhase * 0.26) / weightSum) * envelope;
      rightLeg.footPivot.rotation.x = rightLegAngle * 0.65;

      const targetLeftArmZ =
        (wGroove * gLeftArmZ - wJumpCheer * jArmRaise + wTwist * tLeftArmZ - wSpin * sArmZ) / weightSum;
      const targetRightArmZ =
        (wGroove * gRightArmZ + wJumpCheer * jArmRaise + wTwist * tRightArmZ + wSpin * sArmZ) / weightSum;

      leftArm.shoulderPivot.rotation.z = -0.18 * (1 - envelope) + targetLeftArmZ * envelope;
      leftArm.shoulderPivot.rotation.x = -Math.sin(beat) * 0.38 * envelope;
      leftArm.elbowPivot.rotation.x =
        -0.25 * (1 - envelope) +
        ((wGroove * gLeftElbowX + wJumpCheer * jElbowFlex - wTwist * 0.7 - wSpin * 0.55) / weightSum) * envelope;
      leftArm.elbowPivot.rotation.z = -Math.sin(doubleBeat) * 0.26 * envelope;

      rightArm.shoulderPivot.rotation.z = 0.18 * (1 - envelope) + targetRightArmZ * envelope;
      rightArm.shoulderPivot.rotation.x =
        ((wGroove * Math.sin(beat) * 0.38 + wTwist * tRightArmX) / weightSum) * envelope;
      rightArm.elbowPivot.rotation.x =
        -0.25 * (1 - envelope) +
        ((wGroove * gRightElbowX + wJumpCheer * jElbowFlex - wTwist * 0.6 - wSpin * 0.55) / weightSum) * envelope;
      rightArm.elbowPivot.rotation.z = Math.cos(doubleBeat) * 0.28 * envelope;

      headPivot.rotation.z = Math.sin(beat) * 0.18 * envelope;
      headPivot.rotation.y = Math.sin(beat * 0.5) * 0.22 * envelope;
      headPivot.rotation.x = (Math.sin(doubleBeat) * 0.08 - 0.04) * envelope;

      leftEar.rotation.z = Math.sin(doubleBeat + 0.4) * 0.14 * envelope;
      rightEar.rotation.z = -Math.sin(doubleBeat + 0.4) * 0.14 * envelope;

      stethGroup.rotation.z = (-torsoGroup.rotation.z * 0.6 + Math.sin(beat - 0.5) * 0.07) * envelope;
      stethGroup.rotation.x = Math.max(0, bounce * 0.14) * envelope;

      const shadowScale = Math.max(0.62, 1 - bearRoot.position.y * 0.85);
      shadow.scale.set(shadowScale, shadowScale, 1);
      shadow.position.x = bearRoot.position.x;
      matShadow.opacity = Math.max(0.08, 0.22 - bearRoot.position.y * 0.35);
    };

    if (prefersReducedMotion) {
      // Friendly standing hello pose without continuous motion
      leftArm.shoulderPivot.rotation.z = -0.25;
      rightArm.shoulderPivot.rotation.z = 2.05;
      rightArm.elbowPivot.rotation.x = -0.45;
      headPivot.rotation.z = -0.06;
      renderer.render(scene, camera);
    } else {
      const animate = () => {
        timer.update();
        const elapsed = timer.getElapsed();
        lastElapsed = elapsed;

        if (danceStartAt !== null) {
          const danceElapsed = elapsed - danceStartAt;
          if (danceElapsed < DANCE_DURATION) {
            applyDancePose(danceElapsed);
          } else {
            danceStartAt = null;
            applyHelloAndIdlePose(elapsed);
          }
        } else {
          applyHelloAndIdlePose(elapsed);
        }

        renderer.render(scene, camera);
      };
      renderer.setAnimationLoop(animate);
    }

    return () => {
      triggerDanceRef.current = null;
      renderer.setAnimationLoop(null);
      timer.dispose();
      resizeObserver.disconnect();
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <img
        src="/images/mobile-home/doctor-bear.webp"
        alt=""
        width={256}
        height={256}
        className={cn('desktop-care-mascot', className)}
      />
    );
  }

  const handleTriggerDance = () => {
    triggerDanceRef.current?.();
  };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      title="Click or tap me to dance!"
      aria-label={`${label} — click or tap to watch a 5-second dance`}
      onClick={handleTriggerDance}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTriggerDance();
        }
      }}
      className={cn('desktop-care-mascot-3d cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-brand-500 rounded-2xl', className)}
    />
  );
};

export default DoctorBear3D;
