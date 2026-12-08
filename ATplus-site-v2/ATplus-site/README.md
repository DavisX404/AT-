# AT+ — Site web associatif

Site multipage responsive pour l'Association Toujours Plus + (Toulouse), avec vitrine associative, activités, agenda, AT+ Shop et contact.

## Structure

- `index.html` — Accueil
- `association.html` — Présentation, valeurs et lieux
- `activites.html` — Ateliers, horaires et préinscriptions
- `agenda.html` — Stage et rendez-vous réguliers
- `boutique.html` — Catalogue et panier de demande de réservation
- `contact.html` — Contact et adhésion
- `assets/css/styles.css` — Styles et responsive design
- `assets/js/main.js` — Navigation, animations d'apparition, filtres et modale
- `assets/js/three-scene.js` — Animation WebGL Three.js du hero (chargée depuis jsDelivr)
- `assets/js/forms.js` — Formulaires préparant un e-mail
- `assets/js/shop.js` — Panier local et demande de réservation par e-mail
- `assets/img/logo-atplus.webp` — Logo optimisé fourni pour le site
- `assets/img/logo-atplus-original.webp` — Fichier logo d'origine

## Lancer le site en local

Les modules JavaScript doivent être testés via un petit serveur HTTP (pas en ouvrant directement `index.html` en `file://`).

### Option A — VS Code

1. Ouvrir le dossier `ATplus-site` dans VS Code.
2. Installer l'extension **Live Server** si nécessaire.
3. Clic droit sur `index.html` → **Open with Live Server**.

### Option B — Python

Depuis le dossier `ATplus-site`, exécuter :

```bash
python -m http.server 5500
```

Puis ouvrir `http://localhost:5500`.

## Fonctionnalités incluses

- Navigation responsive avec menu mobile.
- Animations d'apparition au défilement (IntersectionObserver), effets CSS et SVG.
- Scène Three.js légère dans le hero de l'accueil ; si WebGL ou le CDN ne répond pas, le contenu du site reste utilisable.
- Filtres des activités et catégories de boutique.
- Modale de préinscription.
- Panier de sélection conservé dans le navigateur avec `localStorage`.
- Formulaires et panier qui préparent des e-mails vers `toujoursplus1000@gmail.com`.

## À finaliser avant la mise en production

Le document de référence AT+ ne fournit pas les fiches produits réelles, leurs tarifs et stocks, ni de moyen de paiement. La boutique est donc une maquette fonctionnelle de demande de réservation : aucun paiement n'est prélevé. Les formulaires ouvrent le logiciel de messagerie du visiteur ; pour une vraie réception automatisée, connecter ensuite une API/backend ou un service de formulaire.

Les images de démonstration sont hébergées par Unsplash et les polices par Google Fonts. Une connexion Internet est donc nécessaire pour ces ressources distantes. Les coordonnées et activités sont reprises du document de référence fourni ; les dates et disponibilités doivent être confirmées par l'association avant publication.
