// Caméra d'AEGIS, dessinée en code pour le site 3D, volontairement simple : une carte noire, un bloc, un objectif noir mat à verre sombre.
// Le modèle SolidWorks (boitier.glb, déjà imprimé) n'est pas modifié : ce groupe vient s'ajouter dans son repère (mètres),
// derrière la visière, objectif tourné vers +X, au niveau du point d'optique utilisé par le viseur (main.js).

export const CAM_AXIS = { x: 0.0985, y: 0.0, z: -0.040 };   // face avant du verre, repère du GLB

export function buildCamera(THREE){
  const g = new THREE.Group(); g.name = 'aegis-camera';
  const M = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: .7, ...o });
  const board = M({ color: 0x1b1e23, roughness: .6, metalness: .2 });
  const body  = M({ color: 0x15171b, roughness: .55, metalness: .35 });
  const glass = M({ color: 0x1b2433, roughness: .1, metalness: .35, envMapIntensity: 2.4 });
  const ring  = M({ color: 0x3b3e45, roughness: .35, metalness: .85 });

  // repère local : X = axe optique (vers l'avant), Y = haut, Z = largeur. Origine = axe de l'objectif.
  const cyl = (r, len, mat, seg = 64) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); m.rotation.z = -Math.PI / 2; return m; };
  const box = (x, y, z, mat) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat);
  const at = (o, x, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };

  const F = CAM_AXIS.x;
  const lensLen = .0090, holderLen = .0062, pcbT = .0016;
  at(cyl(.0056, lensLen - .0002, body), F - .0001 - (lensLen - .0002) / 2);                     // objectif
  at(cyl(.0047, .0005, ring, 64), F - .00005);                        // bague de l'objectif
  at(cyl(.0042, .0004, glass, 64), F + .00020);                       // verre, légèrement en avant du barillet
  at(box(holderLen, .0150, .0150, body), F - lensLen - holderLen / 2); // bloc
  at(box(pcbT, .0245, .0260, board), F - lensLen - holderLen - pcbT / 2); // carte

  g.position.set(0, CAM_AXIS.y, CAM_AXIS.z);
  const root = new THREE.Group(); root.name = 'camera'; root.add(g);   // la racine reçoit le décalage de la vue éclatée
  root.userData.c = new THREE.Vector3(F - .012, CAM_AXIS.y, CAM_AXIS.z);
  root.userData.lens = new THREE.Vector3(F, CAM_AXIS.y, CAM_AXIS.z);
  return root;
}
