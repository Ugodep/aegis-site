# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Site statique existant (HTML / CSS / JS sans build), Three.js et Lenis embarqués dans `assets/vendor/`. Hébergé sur GitHub Pages (`Ugodep/aegis-site`, déploiement par `git push` sur `main`).

## Users
Deux publics, confirmés par l'équipe : (1) des entreprises à risque (sites industriels, Seveso, chantiers) représentées par leurs conseillers en prévention, chefs de chantier et directeurs de site, qui doivent comprendre le produit, croire à l'anonymat et demander une démo ou un pilote ; (2) un jury / l'école (UMONS), devant lequel le site doit faire bonne figure.

## Product Purpose
AEGIS Pro Tech est un boîtier d'IA embarquée (Raspberry Pi 5, YOLO) qui détecte localement l'absence de casque et de gilet haute visibilité, déclenche un signal sur place (sonore ou lumineux) et transmet un rapport statistique anonyme. Projet de neuf étudiants ingénieurs de la Faculté Polytechnique de Mons (UMONS). Le site doit faire comprendre le produit, prouver l'anonymat et mener à une demande de démonstration ou de pilote.

## Positioning
Prévention, pas surveillance : le traitement est fait dans le boîtier, aucune image n'est stockée ni envoyée dans le cloud, aucune reconnaissance faciale, rapports anonymes par zone. Conçu pour la conformité RGPD et CCT n° 68.

## Operating Context
Consulté sur ordinateur par des décideurs et un jury, aussi sur mobile. Bilingue FR / EN. Le formulaire de contact ouvre la messagerie (mailto), sans serveur.

## Capabilities and Constraints
- Le modèle 3D du boîtier (`assets/boitier.glb`, issu de SolidWorks) est **déjà imprimé : il ne doit pas être modifié**. On peut ajouter autour de lui (une caméra dans la scène) mais pas changer sa forme.
- Fonctions existantes à conserver : scène 3D pilotée par le scroll, vue éclatée / assembler / recentrer et rotation 360°, mode Cinéma (parcours automatique), tableau de bord AEGIS Prévention interactif (plan, rapport, plan d'actions, alertes), simulateur de retour sur investissement, formulaire de contact, FR / EN.
- Chiffres : peu de chiffres, uniquement ceux sourcés par le rapport BAB2 et SOURCES-ET-CHIFFRES.md. Les prix (installation 20 000 € pour 10 boîtiers, abonnement 1 500 € / mois, soit 38 000 € la première année) et les +20 rencontres terrain sont autorisés. Ne pas multiplier les statistiques ni les remarques.
- Incohérences connues de l'équipe, non tranchées : coût d'un accident grave (≈ 200 000 € dans le deck, jusqu'à 400 000 € dans le rapport), précision de l'IA mesurée hors terrain seulement.
- Données du tableau de bord du site : démonstration, toujours signalées comme telles.

## Brand Commitments
Nom AEGIS Pro Tech, emblème optique (A blanc sur carré arrondi noir, barre orange #FF5A00), orange AEGIS réservé aux signaux. Ton : sobre, professionnel, sans jargon marketing.

## Evidence on Hand
- Captures du prototype `assets/img/yolo-avec.jpg`, `yolo-sans.jpg` (visages floutés par l'équipe pour la présentation), `dashboard.jpg`, `interieur.jpg`, `montage.jpg`.
- Rapport BAB2 (`~/Downloads/Rapport Projet BAB2.docx`), lettres d'intention (8, non engageantes), +20 rencontres terrain, 6 entreprises appelées.
- Ne pas inventer de témoignages, de clients nommés sans accord, ni de mesures.

## Product Principles
1. Prévention et anonymat avant tout : jamais de visage, jamais de nom.
2. Montrer le produit plutôt que le décrire : le boîtier réel et le tableau de bord font la preuve.
3. Peu de chiffres, tous sourcés.
4. Un site qui ne ressemble à aucun site généré par IA.

## Accessibility & Inclusion
Respect de `prefers-reduced-motion`, navigation clavier du modèle 3D, contraste suffisant, FR / EN.
