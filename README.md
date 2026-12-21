# AEGIS Pro Tech — site web

**Site en ligne :** https://ugodep.github.io/aegis-site/

Site statique (HTML / CSS / JS), sans build, sans dépendance en ligne
(Three.js et Lenis sont embarqués dans assets/vendor/, aucune police externe : pile système, SF Pro sur Apple).

## Lancer en local
    python3 serve.py 8000       # puis http://localhost:8000  (serveur sans cache)
Un serveur est nécessaire : le modèle 3D est chargé par fetch (file:// ne marche pas).

## Mettre en ligne
Le site est hébergé sur GitHub Pages (dépôt `Ugodep/aegis-site`, branche `main`, dossier racine).
Pour publier une modification : `git add -A && git commit -m "…" && git push` ; la mise à jour apparaît en une à deux minutes.
Après un changement de CSS ou de JS, augmenter le numéro `?v=` dans index.html (style.css, main.js) et dans les imports de main.js, pour passer le cache.

## Où modifier quoi
- index.html            contenu FR (chaque texte traduisible a un data-i18n="clé")
- assets/js/i18n.js     traductions EN (dictionnaire EN, une clé par data-i18n)
- assets/css/style.css  design : variables en haut (--or = orange AEGIS, réservé à la LED, au viseur et aux alertes ; --paper / --ink pour le dossier clair)
- assets/js/main.js     scène 3D pilotée par le scroll, vue éclatée, simulateur ROI, mode Cinéma, formulaire (TEAM_EMAIL = destinataire)
- assets/js/camera.js   la caméra infrarouge (dessinée en code, ajoutée dans le repère du modèle)
- assets/js/proof.js    tableau de bord interactif (données de démonstration, signalées comme telles)
- assets/boitier.glb    boîtier SolidWorks converti (.3MF) : déjà imprimé, **ne pas le modifier**

## Direction visuelle
Studio noir pour le produit (hero, caméra, architecture, tableau de bord, inspection 360°), fiche technique claire pour l'offre (#dossier).
Pas de cartes, pastilles, surtitres, numéros de section, halos ni apparitions au scroll. Un seul accent, l'orange AEGIS.
Textes : phrases complètes, peu de chiffres, tous issus du rapport (voir SOURCES-ET-CHIFFRES.md dans ~/Projet/AEGIS).

## La caméra dans le boîtier
`camera.js` construit une caméra infrarouge (carte, nappe ambre, capteur, barillet fileté, verre traité, deux émetteurs infrarouges) à l'avant du boîtier, derrière la visière. Elle suit le châssis dans la vue éclatée.
`CAM_AXIS` (camera.js) donne la position de la face avant de l'objectif dans le repère du GLB ; le viseur orange de l'acte « Caméra » s'y accroche.

## Scène 3D : réglages utiles
- KEYS (main.js) : pose du boîtier par section (px, py, rx, ry, s, xv = éclaté, lz = plongée sur l'objectif, gd = liaison vers le poste, ld = LED).
- Debug pose : `?snap&rig=px,py,rx,ry,s,lf,fw,bm,al,lz,xv` ; `?snap&at=vision:.45` ouvre la page à un point précis d'une section.
- `?perf` expose window.__perf et window.__aegis (renderer, caméra, pièces).
