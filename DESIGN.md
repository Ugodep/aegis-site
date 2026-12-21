---
name: AEGIS Pro Tech
description: Un instrument de précision présenté en studio noir, vendu sur une fiche technique claire.
colors:
  studio-black: "#000000"
  screen-graphite: "#16171b"
  paper-grey: "#f5f5f7"
  ink: "#1d1d1f"
  ink-soft: "#515154"
  rule-grey: "#d2d2d7"
  mute-grey: "#a1a1a6"
  dim-grey: "#86868b"
  aegis-orange: "#ff5a00"
  signal-amber: "#ff9f0a"
  alert-red: "#ff453a"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Segoe UI Variable Display, Segoe UI, system-ui, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 5.4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 4.4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 1.7vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.38
    letterSpacing: "-0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.47
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  pill: "980px"
  panel: "12px"
  screen: "6px"
  glass: "19px"
spacing:
  gutter: "clamp(22px, 5vw, 76px)"
  nav: "52px"
  section: "clamp(36px, 6vh, 64px)"
  wrap: "1080px"
components:
  button-primary:
    backgroundColor: "#f5f5f7"
    textColor: "#000000"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  button-primary-hover:
    backgroundColor: "#ffffff"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "#f5f5f7"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  input-field:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "13px 15px"
  nav-bar:
    backgroundColor: "#000000"
    textColor: "{colors.paper-grey}"
    height: "52px"
---

# Design System: AEGIS Pro Tech

## Overview

**Creative North Star: "The Instrument Case"**

AEGIS est montré comme un instrument de précision sorti de son étui : le boîtier imprimé, sa caméra infrarouge et son Raspberry Pi sous un éclairage de studio sur fond noir pur, puis une fiche technique claire où l'on lit le prix et la preuve. Deux surfaces, deux usages : le noir pour regarder l'objet, le gris imprimerie pour décider. La pile typographique est celle du système (SF Pro sur Apple), sans police servie.

Le système rejette la page « startup IA » : pas de cartes, pas de pastilles décoratives, pas de surtitres, pas de halos, pas de dégradé de texte, pas de verre sur le contenu. La structure vient de colonnes, de filets de 1 px et de grands blancs. Les légendes de la vue éclatée sont des lignes fines avec un point, comme sur un schéma technique.

Un seul accent existe : l'orange AEGIS, porté par la LED d'état du boîtier, le faisceau de la caméra et les alertes. Tout le reste est neutre.

**Key Characteristics:**
- Noir studio #000 pour les actes produit, gris imprimerie #f5f5f7 pour le dossier.
- Titres en 600, interlettrage serré (-0.035em), échelle fluide en `clamp()`.
- Hiérarchie par filets 1 px et espacement, jamais par cartes.
- Orange réservé à la LED, au faisceau, aux alertes et au focus clavier.
- Récit épinglé à la 3D, défilement lissé (Lenis), mouvement coupé sous `prefers-reduced-motion`.

## Colors

Une palette neutre Apple (noirs, gris, encre) avec un seul accent chaud rationné.

### Primary
- **AEGIS Orange** (#ff5a00): LED d'état (émissif du modèle), faisceau, bordure du toast et du paquet en alerte, anneau d'impact sur la carte, sélection de texte, anneau de focus. Jamais en aplat décoratif, jamais sur un bouton.

### Neutral
- **Studio Black** (#000000): fond de page, chargeur, barre de navigation au défilement (72 % d'opacité).
- **Screen Graphite** (#16171b): fond de l'application dans le Studio Display, avec #1c1d22 et #202228 pour les niveaux internes.
- **Paper Grey** (#f5f5f7): texte sur noir, fond du dossier et du pied de page, bouton plein.
- **Ink** (#1d1d1f): texte et filets d'accent sur le dossier, bouton plein sur clair.
- **Ink Soft** (#515154): texte secondaire sur le dossier.
- **Rule Grey** (#d2d2d7): filets 1 px du dossier.
- **Mute Grey** (#a1a1a6) et **Dim Grey** (#86868b): texte secondaire et tertiaire sur noir.

### Status (dans l'écran de démonstration uniquement)
- **Signal Amber** (#ff9f0a): caméra en avertissement et barres de la carte d'inspection, dans l'application simulée.
- **Alert Red** (#ff453a): jeton d'erreur; l'erreur de formulaire utilise #d70015.

### Named Rules
**The Single Beam Rule.** L'orange est de la lumière, pas de la décoration : LED, faisceau, alerte. S'il n'éclaire ni ne prévient, il est gris.

**The Two Grounds Rule.** Le noir sert l'objet, le gris imprimerie sert la décision. Une surface ne mélange pas les deux fonds.

## Typography

**Display / Body / Label Font:** pile système (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI Variable Display", "Segoe UI", system-ui, "Helvetica Neue", Arial, sans-serif`). Une seule famille, la hiérarchie vient de la taille et de deux graisses (400, 600; 500 pour boutons et légendes).

### Hierarchy
- **Display** (600, clamp(2.6rem, 6vw, 5.4rem), 1.05, -0.035em): titre du hero, centré.
- **Headline** (600, clamp(2.4rem, 5vw, 4.4rem), 1.05, -0.035em): titres d'actes et du dossier; variantes de 2.1rem à 3.5rem pour le poste et l'inspection.
- **Title** (600, 1.3rem, 1.25, -0.015em): titres de section du dossier, collants en colonne gauche.
- **Lead** (400, clamp(1.15rem, 1.7vw, 1.5rem), 1.38, -0.01em): phrase d'ouverture de chaque section, mesure 36rem.
- **Body** (400, 17px, 1.47): texte courant; paragraphes d'actes en clamp(1.05rem, 1.45vw, 1.3rem), mesure 30rem.
- **Label** (600, 13px): intitulés de fiche (`dt`, roster), jamais en capitales ni espacés.
- **Figures** (600, clamp(2.6rem, 5.4vw, 4.4rem), -0.04em, chiffres tabulaires): prix du dossier.

## Layout

Gouttière unique `clamp(22px, 5vw, 76px)`, barre de navigation de 52 px. Les actes produit sont des plans plein écran de 100svh (minimum 600 px) avec le texte ancré en bas à gauche (max 560 px) ou centré en haut pour le hero; le poste de prévention est épinglé en sticky sur 240vh. Le dossier est contenu à 1080 px et suit une grille de fiche : colonne titre (1fr) et colonne contenu (2.2fr), séparées par un filet de 1 px, le titre restant collant. Rythme vertical par `clamp()` (sections 36 à 64 px de padding, tête de dossier 80 à 160 px). Point de rupture unique à 900 px : navigation en menu plein écran, grille en une colonne, liaison boîtier-poste masquée, écran du poste recomposé en portrait.

## Elevation & Depth

Le système est plat. La profondeur vient de la scène 3D et des matières du Studio Display, jamais de l'interface de contenu.

**Shadow Vocabulary**
- Cadre du Studio Display : `0 38px 70px -12px rgba(0,0,0,.8)` avec liseré aluminium en dégradé, seul objet « physique » en CSS.
- Toast et paquet de l'application simulée : `0 1em 2.2em rgba(0,0,0,.5)` et flou d'arrière-plan 14 px, confinés à l'écran de démonstration.
- Curseur du réglage du dossier : `0 2px 6px rgba(0,0,0,.28)`.
- Barre de navigation : flou 20 px et saturation 180 % uniquement une fois la page défilée.

### Named Rules
**The Flat Page Rule.** Aucun ombrage ni verre sur le contenu éditorial. Les filets de 1 px séparent; l'ombre n'appartient qu'aux objets représentés (écran, curseur).

## Shapes

Deux familles : pilule complète (980px) pour boutons et contrôles de l'écran, et angles doux de 12 px pour champs, captures et paquets. Le cadre d'écran est à 19 px, la dalle à 6 px. Les séparations sont des filets 1 px (`--rule` sur clair, blanc à 8-14 % sur noir), pas des boîtes.

## Components

### Buttons
Pilule pleine, sobre et haute. **Primaire** : fond #f5f5f7, texte noir, 15 px graisse 500, padding 11x22, survol #fff, appui `scale(.98)`; variantes `-sm` (12.5 px) et `-lg` (17 px, 14x28). **Fantôme** : transparent, contour intérieur blanc à 32 %, survol blanc à 10 %. **Lien** : texte 17 px, filet inférieur qui apparaît au survol. Sur le dossier et la barre claire, le bouton plein passe en encre (#1d1d1f, texte blanc).

### Navigation
Barre fixe de 52 px, transparente en haut, noir à 72 % et flou une fois défilée, claire (gris à 82 %) au-dessus du dossier. Liens de 13 px à 72 % d'opacité, 100 % au survol ou actif. Sélecteur de langue FR/EN en texte, bouton « cinéma », burger en deux traits sous 900 px.

### Inputs / Form
Champs blancs, bord #c7c7cc, rayon 12px, 17 px; focus : bord encre et anneau `0 0 0 3px rgba(29,29,31,.14)`; erreur : bord #d70015. Le focus clavier global est un anneau orange de 2 px décalé de 3 px.

### Légendes techniques (Signature)
Texte 14 px à 500 aligné à droite, relié par une polyligne blanche de 1 px à 55 % et un point plein sur la pièce, avec un cercle de survol. Sans cadre, sans fond.

### Poste de prévention (Signature)
Studio Display en CSS (liseré aluminium, dalle graphite, pied dégradé) contenant l'application de démonstration : rail d'icônes, onglets segmentés, carte des zones, indicateurs, barres, tableau, toast d'alerte. Typographie en `cqw`, donc proportionnelle à l'écran. C'est un artefact représenté, pas le langage d'interface du site.

### Fiche du dossier
Rangées séparées par filets (`.sec`, `.plain`, `.uses`, `.qa`), questions en accordéon `details` avec signe plus à deux traits, prix en grands chiffres tabulaires, curseur de simulation fin (4 px) avec poignée blanche de 26 px.

## Do's and Don'ts

### Do:
- **Do** réserver #ff5a00 à la LED, au faisceau, aux alertes et au focus.
- **Do** séparer par des filets de 1 px et de l'espace, en colonnes (grille 1fr / 2.2fr du dossier).
- **Do** composer les titres en 600 avec -0.035em et `text-wrap: balance`.
- **Do** utiliser des boutons en pilule (980px) : plein #f5f5f7 sur noir, plein #1d1d1f sur clair.
- **Do** garder le modèle `boitier.glb` intact et ajouter la caméra dans le repère du modèle, en code.
- **Do** respecter `prefers-reduced-motion` : transitions et animations coupées, pas de défilement lissé.
- **Do** utiliser la courbe `cubic-bezier(.22, 1, .36, 1)` pour les transitions d'interface.

### Don't:
- **Don't** utiliser de cartes, de pastilles décoratives, de surtitres, de halos, de dégradés de texte ni de verre sur le contenu.
- **Don't** mettre de l'orange sur un bouton, un titre ou un fond décoratif.
- **Don't** introduire une police servie : la pile système est la voix du site.
- **Don't** empiler les chiffres : le prix et la preuve de terrain suffisent.
- **Don't** mélanger les deux fonds dans une même surface.
