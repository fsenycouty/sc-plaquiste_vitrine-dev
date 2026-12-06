# Carnet de bord — SC Plaquiste

## 2026-10-20

### Travail réalisé

- Intégré les sections principales, le Header et le Footer à partir de la
  maquette HTML validée.
- Ajouté les styles responsives dans les CSS Modules pour adapter les sections,
  le menu et le pied de page aux petits et grands écrans.
- Relié le bouton burger à l’ouverture et à la fermeture du menu mobile, et
  configuré les liens d’ancrage vers les sections de la page.
- Placé les sections dans la page d’accueil et le Header et le Footer dans le
  layout racine.
- Ajouté le lien « Aller au contenu » et relié sa cible à l’élément `main`.
- Corrigé le chemin du logo pour son affichage dans le Header et le Footer.

### À poursuivre

- Comparer l’affichage complet à la maquette sur mobile et ordinateur, puis
  corriger les éventuels écarts visuels.

## 2026-10-17

### Travail réalisé

- Initialisé le projet SC Plaquiste avec un front Next.js et une API Express.
- Nettoyé le front des contenus et ressources de démonstration générés par Next.js ;
  remplacé la page d'accueil par une base minimale.
- Vérifié le front avec ESLint, TypeScript et le build statique. Confirmé que la
  page locale affiche SC Plaquiste.
- Préparé une base HTML sémantique et son CSS mobile-first à partir de la maquette
  validée, pour faciliter la création progressive des composants React.
- Retiré la marge intérieure du conteneur principal afin que la section d'accueil
  puisse occuper toute la largeur sur mobile.
- Adapté le CSS du Hero en mobile-first : badges défilants sur petit écran et
  affichage centré sans défilement horizontal à partir de 48rem.

### À poursuivre

- Découper la base HTML en composants React et intégrer les sections dans le front.
