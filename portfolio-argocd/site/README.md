# Portfolio — Administrateur Réseau & Systèmes

Site web de portfolio moderne, responsive et professionnel pour un profil
**Administrateur Réseau & Systèmes**. Design « cyber / IT / réseau » avec un thème
sombre (bleu nuit, noir, cyan) inspiré des dashboards réseau.

## Aperçu

- **Hero** avec effet machine à écrire, terminal animé et fond réseau interactif (canvas).
- **À propos** : profil, expertise et objectifs professionnels.
- **Compétences** : barres de progression animées (Réseaux, Systèmes, Sécurité) + badges d'outils.
- **Projets** : 4 cartes (VLAN/Inter-VLAN, DHCP/DNS Linux, GNS3 OSPF/NAT, Suricata).
- **Parcours** : timeline formation & expérience.
- **Contact** : formulaire validé côté client + liens GitHub / LinkedIn.
- **CV** : page imprimable (`cv.html`) exportable en PDF via le navigateur.

## Stack technique

HTML5, CSS3 (variables, grid, flexbox), JavaScript vanilla (aucune dépendance de build).
Icônes via Font Awesome, polices via Google Fonts.

## Structure

```
portfolio/
├── index.html        # Page principale
├── cv.html           # CV imprimable (-> PDF)
├── css/
│   └── style.css     # Styles & responsive
├── js/
│   └── script.js     # Interactions, animations, fond réseau
└── README.md
```

## Lancer le site

Ouvrir simplement `index.html` dans un navigateur, ou servir le dossier :

```bash
# Python 3
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Personnalisation

- **Nom / titre / textes** : modifier directement `index.html`.
- **Couleurs** : variables CSS en haut de `css/style.css` (`:root`).
- **Compétences** : ajuster l'attribut `data-level` et le pourcentage affiché.
- **Liens sociaux** : remplacer les `href` GitHub / LinkedIn (placeholders).
- **CV** : éditer `cv.html`, puis « Imprimer / PDF » pour générer le PDF.

> Les coordonnées (email, liens, lieu) sont des placeholders à remplacer.
