// Module caméra infrarouge d'AEGIS, dessiné en code pour le site 3D.
// Le modèle SolidWorks (boitier.glb, déjà imprimé) n'est pas modifié : ce groupe vient s'ajouter dans son repère (mètres),
// derrière la visière, objectif tourné vers +X, au niveau du point d'optique utilisé par le faisceau (BEAM.pos dans main.js).
// Composition : carte noire + nappe ambre, bloc capteur, barillet fileté, verre traité, deux émetteurs infrarouges.

export const CAM_AXIS = { x: 0.0985, y: 0.0, z: -0.040 };   // face avant du verre, repère du GLB

export function buildCamera(THREE){
  const g = new THREE.Group(); g.name = 'aegis-camera';
  const M = (o) => new THREE.MeshPhysicalMaterial({ envMapIntensity: .8, ...o });
  const pcb    = M({ color: 0x1c2027, roughness: .5, metalness: .2 });
  const black  = M({ color: 0x23272e, roughness: .4, metalness: .6 });
  const matte  = M({ color: 0x14171b, roughness: .7, metalness: .1 });
  const alu    = M({ color: 0x8c93a0, roughness: .28, metalness: .92 });
  const gold   = M({ color: 0xc9a24a, roughness: .3, metalness: 1 });
  const flex   = M({ color: 0xc27a2c, roughness: .55, metalness: .1, side: THREE.DoubleSide });
  const glass  = M({ color: 0x0a1030, roughness: .03, metalness: .0, clearcoat: 1, clearcoatRoughness: .02, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 520], envMapIntensity: 1.6 });
  const glass2 = M({ color: 0x0a1018, roughness: .06, metalness: .2, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 });
  const irLed  = M({ color: 0x1a0507, roughness: .12, metalness: .1, clearcoat: 1, emissive: 0x6a0a10, emissiveIntensity: .9 });

  // repère local : X = axe optique (vers l'avant), Y = haut, Z = largeur. Origine = axe de l'objectif.
  const cyl = (r, len, mat, seg = 56) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); m.rotation.z = -Math.PI / 2; return m; };
  const box = (x, y, z, mat) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat);
  const at = (o, x, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };

  const F = CAM_AXIS.x;                         // face avant du verre
  const lensLen = .0088, holderLen = .0062, sensorLen = .0048, pcbT = .0016;
  const xBarrel = F - lensLen / 2;
  const xHolder = F - lensLen - holderLen / 2;
  const xSensor = F - lensLen - holderLen - sensorLen / 2;
  const xPcb = F - lensLen - holderLen - sensorLen - pcbT / 2;

  // carte
  at(box(pcbT, .0245, .0260, pcb), xPcb);
  // composants discrets au dos de la carte
  [[-.0070, -.0090, .0034, .0016], [.0045, -.0095, .0030, .0012], [.0075, .0060, .0022, .0012], [-.0080, .0085, .0026, .0014], [.0000, -.0042, .0020, .0014]]
    .forEach(([z, y, w, h]) => at(box(.0009, h, w, black), xPcb - pcbT / 2 - .00045, y, z));
  at(box(.0011, .0058, .0125, gold), xPcb - pcbT / 2 - .0006, .0058, 0);   // connecteur nappe
  // nappe ambre qui repart vers le Raspberry Pi
  const ribbon = box(.0235, .0003, .0112, flex); ribbon.position.set(xPcb - .0125, .0058, 0); g.add(ribbon);
  const ribbon2 = box(.0004, .0036, .0112, flex); ribbon2.position.set(xPcb - .0011, .0074, 0); g.add(ribbon2);

  // bloc capteur, porte-objectif, barillet
  at(box(sensorLen, .0102, .0102, matte), xSensor);
  const holder = at(box(holderLen, .0150, .0150, black), xHolder);
  holder.geometry.translate(0, 0, 0);
  [-1, 1].forEach(sy => [-1, 1].forEach(sz => at(cyl(.0009, .0066, alu, 20), xHolder, sy * .0057, sz * .0057)));   // vis de fixation
  at(cyl(.0057, lensLen, black), xBarrel);
  // filetage : fines bagues d'aluminium le long du barillet
  for (let i = 0; i < 4; i++) at(cyl(.00582, .00055, alu, 56), F - .0019 - i * .0017);
  // monture de verre, élément avant et reflet interne
  at(cyl(.00455, .0004, alu, 56), F - .00025);
  at(cyl(.00395, .00055, glass, 56), F - .00040);
  at(cyl(.00255, .00030, glass2, 40), F - .00086);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.0038, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  dome.rotation.z = -Math.PI / 2; dome.scale.set(.28, 1, 1); dome.position.x = F - .0007; g.add(dome);

  // deux émetteurs infrarouges de part et d'autre de l'objectif (nuit)
  [-1, 1].forEach(s => {
    at(cyl(.0034, .0020, black, 32), F - lensLen - holderLen - sensorLen + .0010, .0, s * .0098);
    const e = new THREE.Mesh(new THREE.SphereGeometry(.0026, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), irLed);
    e.rotation.z = -Math.PI / 2; e.scale.set(.5, 1, 1); e.position.set(F - lensLen - holderLen - sensorLen + .0021, 0, s * .0098); g.add(e);
    g.userData['ir' + s] = e;
  });
  g.userData.irMat = irLed;
  g.position.set(0, CAM_AXIS.y, CAM_AXIS.z);
  const root = new THREE.Group(); root.name = 'camera'; root.add(g);   // la racine reçoit le décalage de la vue éclatée
  root.userData.c = new THREE.Vector3(F - .012, CAM_AXIS.y, CAM_AXIS.z);
  root.userData.lens = new THREE.Vector3(F, CAM_AXIS.y, CAM_AXIS.z);
  return root;
}
