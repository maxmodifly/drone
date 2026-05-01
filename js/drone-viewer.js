// ===== 3D DRONE VIEWER =====
class DroneViewer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.scene = new THREE.Scene();
    this.camera = null;
    this.renderer = null;
    this.droneParts = {};
    this.selectedPart = null;
    this.partColors = {};
    this.autoRotate = true;
    this.mouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.isDragging = false;
    this.prevMouse = { x: 0, y: 0 };
    this.spherical = { theta: 0.5, phi: 1.2, radius: 5 };
    this.onPartSelect = null;
    this.init();
  }

  init() {
    const w = this.canvas.parentElement.clientWidth;
    const h = 540;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Camera
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.updateCameraPosition();

    // Lighting
    const ambient = new THREE.AmbientLight(0x223355, 0.8);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(5, 8, 5);
    sun.castShadow = true;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x00d4ff, 0.4);
    fill.position.set(-4, 2, -4);
    this.scene.add(fill);

    const rim = new THREE.PointLight(0x00d4ff, 0.8, 12);
    rim.position.set(0, -2, 3);
    this.scene.add(rim);

    // Grid
    const grid = new THREE.GridHelper(10, 20, 0x0a2a4a, 0x0a2a4a);
    grid.position.y = -2.1;
    this.scene.add(grid);

    // Build drone
    this.buildDrone();

    // Events
    this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
    this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: true });
    this.canvas.addEventListener('click', this.onClick.bind(this));

    // Touch events
    this.canvas.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
    this.canvas.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this.onTouchEnd.bind(this));

    window.addEventListener('resize', this.onResize.bind(this));

    this.animate();
  }

  buildDrone() {
    const matDef = (color, roughness = 0.4, metalness = 0.3) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    // --- BODY ---
    const bodyGeo = new THREE.BoxGeometry(1.0, 0.22, 0.6);
    const bodyMesh = new THREE.Mesh(bodyGeo, matDef(0x1a2a3a, 0.3, 0.6));
    bodyMesh.castShadow = true;
    bodyMesh.userData = { partId: 'body', label: 'โครงลำตัว' };

    // Top panel
    const topGeo = new THREE.BoxGeometry(0.85, 0.06, 0.5);
    const topMesh = new THREE.Mesh(topGeo, matDef(0x0f1f2e, 0.5, 0.7));
    topMesh.position.y = 0.14;
    topMesh.userData = { partId: 'body', label: 'โครงลำตัว' };

    // Bottom plate
    const botGeo = new THREE.BoxGeometry(0.9, 0.04, 0.55);
    const botMesh = new THREE.Mesh(botGeo, matDef(0x0d1a2a, 0.6, 0.5));
    botMesh.position.y = -0.13;
    botMesh.userData = { partId: 'body', label: 'โครงลำตัว' };

    const bodyGroup = new THREE.Group();
    bodyGroup.add(bodyMesh, topMesh, botMesh);
    this.droneParts.body = bodyGroup;
    this.scene.add(bodyGroup);

    // --- ARMS & MOTORS ---
    const armPositions = [
      { x: 1.1, z: 1.1, rx: 0, ry: Math.PI * 0.25 },
      { x: -1.1, z: 1.1, rx: 0, ry: Math.PI * 0.75 },
      { x: -1.1, z: -1.1, rx: 0, ry: Math.PI * 1.25 },
      { x: 1.1, z: -1.1, rx: 0, ry: Math.PI * 1.75 }
    ];

    const armGroup = new THREE.Group();
    const propGuardGroup = new THREE.Group();

    armPositions.forEach((pos, i) => {
      // Arm tube
      const armGeo = new THREE.CylinderGeometry(0.045, 0.055, 1.65, 8);
      const armMat = matDef(0x1e3a50, 0.4, 0.5);
      const armMesh = new THREE.Mesh(armGeo, armMat);

      armMesh.position.set(pos.x * 0.5, -0.02, pos.z * 0.5);
      armMesh.rotation.z = Math.PI / 2;
      armMesh.rotation.y = pos.ry;
      armMesh.castShadow = true;
      armMesh.userData = { partId: 'arm', label: 'แขนโดรน' };

      // Motor housing
      const motorGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.12, 16);
      const motorMesh = new THREE.Mesh(motorGeo, matDef(0x2a2a2a, 0.3, 0.8));
      motorMesh.position.set(pos.x, 0.02, pos.z);
      motorMesh.castShadow = true;
      motorMesh.userData = { partId: 'arm', label: 'แขนโดรน' };

      // Motor can
      const canGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.09, 16);
      const canMesh = new THREE.Mesh(canGeo, matDef(0xc0a020, 0.2, 0.9));
      canMesh.position.set(pos.x, 0.1, pos.z);
      canMesh.userData = { partId: 'arm', label: 'แขนโดรน' };

      // Propeller
      const propGroup = new THREE.Group();
      propGroup.position.set(pos.x, 0.19, pos.z);
      for (let p = 0; p < 2; p++) {
        const bladGeo = new THREE.BoxGeometry(0.7, 0.015, 0.08);
        const bladMesh = new THREE.Mesh(bladGeo, matDef(0x222222, 0.6, 0.1));
        bladMesh.rotation.y = (p * Math.PI / 2);
        bladMesh.userData = { partId: 'arm', label: 'แขนโดรน' };
        propGroup.add(bladMesh);
      }
      propGroup.userData = { propIdx: i };

      armGroup.add(armMesh, motorMesh, canMesh);
      armGroup.add(propGroup);

      // Prop guard ring
      const ringGeo = new THREE.TorusGeometry(0.42, 0.025, 8, 32);
      const ringMesh = new THREE.Mesh(ringGeo, matDef(0xff6b35, 0.5, 0.2));
      ringMesh.position.set(pos.x, 0.1, pos.z);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.castShadow = true;
      ringMesh.userData = { partId: 'prop_guard', label: 'กันใบพัด' };
      propGuardGroup.add(ringMesh);

      // Guard struts
      for (let s = 0; s < 4; s++) {
        const strutGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6);
        const strutMesh = new THREE.Mesh(strutGeo, matDef(0xff6b35, 0.5, 0.2));
        const angle = (s / 4) * Math.PI * 2;
        strutMesh.position.set(pos.x + Math.cos(angle) * 0.21, 0.1, pos.z + Math.sin(angle) * 0.21);
        strutMesh.rotation.z = Math.PI / 2;
        strutMesh.rotation.y = angle;
        strutMesh.userData = { partId: 'prop_guard', label: 'กันใบพัด' };
        propGuardGroup.add(strutMesh);
      }
    });

    armGroup.userData = { partId: 'arm', label: 'แขนโดรน' };
    propGuardGroup.userData = { partId: 'prop_guard', label: 'กันใบพัด' };
    this.droneParts.arm = armGroup;
    this.droneParts.prop_guard = propGuardGroup;
    this.scene.add(armGroup);
    this.scene.add(propGuardGroup);

    // --- LANDING GEAR ---
    const landGroup = new THREE.Group();
    const landPositions = [
      { x: 0.45, z: 0.28 }, { x: 0.45, z: -0.28 },
      { x: -0.45, z: 0.28 }, { x: -0.45, z: -0.28 }
    ];
    landPositions.forEach(pos => {
      // Vertical strut
      const strutGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8);
      const strut = new THREE.Mesh(strutGeo, matDef(0x1a3a2a, 0.5, 0.3));
      strut.position.set(pos.x, -0.47, pos.z);
      strut.userData = { partId: 'landing', label: 'ขาตั้ง' };
      landGroup.add(strut);
    });
    // Skids
    [-0.28, 0.28].forEach(z => {
      const skidGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8);
      const skid = new THREE.Mesh(skidGeo, matDef(0x1a3a2a, 0.5, 0.3));
      skid.position.set(0, -0.72, z);
      skid.rotation.z = Math.PI / 2;
      skid.userData = { partId: 'landing', label: 'ขาตั้ง' };
      landGroup.add(skid);

      // Foot bumpers
      [-0.5, 0.5].forEach(bx => {
        const bumpGeo = new THREE.SphereGeometry(0.04, 8, 8);
        const bump = new THREE.Mesh(bumpGeo, matDef(0x111111, 0.8, 0.1));
        bump.position.set(bx, -0.72, z);
        bump.userData = { partId: 'landing', label: 'ขาตั้ง' };
        landGroup.add(bump);
      });
    });
    this.droneParts.landing = landGroup;
    this.scene.add(landGroup);

    // --- TANK ---
    const tankGroup = new THREE.Group();
    const tankGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.7, 16);
    const tankMesh = new THREE.Mesh(tankGeo, matDef(0x1a5a8a, 0.3, 0.4));
    tankMesh.position.set(0, -0.58, 0);
    tankMesh.castShadow = true;
    tankMesh.userData = { partId: 'tank', label: 'ถังน้ำยา' };
    tankGroup.add(tankMesh);

    // Tank cap
    const capGeo = new THREE.CylinderGeometry(0.1, 0.22, 0.1, 16);
    const capMesh = new THREE.Mesh(capGeo, matDef(0x0f3a5a, 0.5, 0.5));
    capMesh.position.set(0, -0.18, 0);
    capMesh.userData = { partId: 'tank', label: 'ถังน้ำยา' };
    tankGroup.add(capMesh);

    // Nozzle
    const nozzleGeo = new THREE.CylinderGeometry(0.02, 0.03, 0.25, 8);
    const nozzle = new THREE.Mesh(nozzleGeo, matDef(0x333333, 0.6, 0.5));
    nozzle.position.set(0, -0.95, 0);
    nozzle.userData = { partId: 'tank', label: 'ถังน้ำยา' };
    tankGroup.add(nozzle);

    this.droneParts.tank = tankGroup;
    this.scene.add(tankGroup);

    // --- CAMERA MOUNT ---
    const camGroup = new THREE.Group();
    const mountGeo = new THREE.BoxGeometry(0.18, 0.18, 0.22);
    const mountMesh = new THREE.Mesh(mountGeo, matDef(0x2a1a3a, 0.4, 0.5));
    mountMesh.position.set(0.58, -0.04, 0);
    mountMesh.userData = { partId: 'camera_mount', label: 'ที่ยึดกล้อง' };
    camGroup.add(mountMesh);

    const lensGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.1, 16);
    const lensMesh = new THREE.Mesh(lensGeo, matDef(0x111111, 0.1, 0.9));
    lensMesh.position.set(0.7, -0.04, 0);
    lensMesh.rotation.z = Math.PI / 2;
    lensMesh.userData = { partId: 'camera_mount', label: 'ที่ยึดกล้อง' };
    camGroup.add(lensMesh);

    this.droneParts.camera_mount = camGroup;
    this.scene.add(camGroup);

    // Store prop groups for animation
    this.propGroups = [];
    armGroup.traverse(obj => {
      if (obj.userData && obj.userData.propIdx !== undefined) {
        this.propGroups.push(obj);
      }
    });

    // Default colors
    Object.keys(this.droneParts).forEach(key => {
      this.partColors[key] = null;
    });
  }

  getMeshesForPart(partId) {
    const group = this.droneParts[partId];
    if (!group) return [];
    const meshes = [];
    group.traverse(obj => {
      if (obj.isMesh && obj.userData.partId === partId) meshes.push(obj);
    });
    return meshes;
  }

  setPartColor(partId, hexColor) {
    const color = new THREE.Color(hexColor);
    const meshes = this.getMeshesForPart(partId);
    meshes.forEach(m => {
      m.material = m.material.clone();
      m.material.color = color;
    });
    this.partColors[partId] = hexColor;
  }

  highlightPart(partId) {
    // Reset all
    Object.keys(this.droneParts).forEach(key => {
      this.getMeshesForPart(key).forEach(m => {
        m.material.emissive = new THREE.Color(0x000000);
      });
    });
    if (partId) {
      this.getMeshesForPart(partId).forEach(m => {
        m.material = m.material.clone();
        m.material.emissive = new THREE.Color(0x004466);
        m.material.emissiveIntensity = 1;
      });
    }
    this.selectedPart = partId;
  }

  onClick(e) {
    if (this.isDragging) return;
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const allMeshes = [];
    Object.values(this.droneParts).forEach(group => {
      group.traverse(obj => { if (obj.isMesh) allMeshes.push(obj); });
    });

    const intersects = this.raycaster.intersectObjects(allMeshes);
    if (intersects.length > 0) {
      const partId = intersects[0].object.userData.partId;
      if (partId) {
        this.highlightPart(partId);
        if (this.onPartSelect) this.onPartSelect(partId, intersects[0].object.userData.label);
      }
    }
  }

  onMouseDown(e) {
    this.isDragging = false;
    this._mouseDownPos = { x: e.clientX, y: e.clientY };
    this.prevMouse = { x: e.clientX, y: e.clientY };
    this._isDown = true;
  }

  onMouseMove(e) {
    if (!this._isDown) return;
    const dx = e.clientX - this._mouseDownPos.x;
    const dy = e.clientY - this._mouseDownPos.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) this.isDragging = true;
    if (this.isDragging) {
      const movX = e.clientX - this.prevMouse.x;
      const movY = e.clientY - this.prevMouse.y;
      this.spherical.theta -= movX * 0.008;
      this.spherical.phi = Math.max(0.2, Math.min(Math.PI - 0.2, this.spherical.phi + movY * 0.008));
      this.prevMouse = { x: e.clientX, y: e.clientY };
      this.updateCameraPosition();
    }
  }

  onMouseUp() { this._isDown = false; }

  onWheel(e) {
    this.spherical.radius = Math.max(2.5, Math.min(10, this.spherical.radius + e.deltaY * 0.008));
    this.updateCameraPosition();
  }

  onTouchStart(e) {
    if (e.touches.length === 1) {
      this._isDown = true;
      this.isDragging = false;
      this._touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }

  onTouchMove(e) {
    if (!this._isDown || e.touches.length !== 1) return;
    e.preventDefault();
    const t = e.touches[0];
    const dx = t.clientX - this._touchStart.x;
    const dy = t.clientY - this._touchStart.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) this.isDragging = true;
    if (this.isDragging) {
      const movX = t.clientX - this.prevMouse.x;
      const movY = t.clientY - this.prevMouse.y;
      this.spherical.theta -= movX * 0.008;
      this.spherical.phi = Math.max(0.2, Math.min(Math.PI - 0.2, this.spherical.phi + movY * 0.008));
      this.prevMouse = { x: t.clientX, y: t.clientY };
      this.updateCameraPosition();
    }
  }

  onTouchEnd() { this._isDown = false; }

  updateCameraPosition() {
    const { theta, phi, radius } = this.spherical;
    this.camera.position.set(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta)
    );
    this.camera.lookAt(0, -0.2, 0);
  }

  resetCamera() {
    this.spherical = { theta: 0.5, phi: 1.2, radius: 5 };
    this.updateCameraPosition();
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
  }

  onResize() {
    const w = this.canvas.parentElement.clientWidth;
    const h = 540;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    const t = performance.now() * 0.001;

    if (this.autoRotate) {
      this.spherical.theta += 0.003;
      this.updateCameraPosition();
    }

    // Spin propellers
    if (this.propGroups) {
      this.propGroups.forEach((pg, i) => {
        pg.rotation.y += (i % 2 === 0 ? 0.25 : -0.25);
      });
    }

    // Gentle body bob
    if (this.droneParts.body) {
      this.droneParts.body.position.y = Math.sin(t * 1.5) * 0.03;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

let droneViewer;
