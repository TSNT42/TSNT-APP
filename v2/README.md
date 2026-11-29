# TSNT 2.0 — première version de test

Application web responsive/PWA connectée au projet Supabase dédié `TSNT-2.0`.

## Configuration actuelle
- Projet Supabase : `btitquxwtprlpngzclnx`
- URL : `https://btitquxwtprlpngzclnx.supabase.co`
- Clé publique : `sb_publishable_...` intégrée dans `app.js` (clé publique conçue pour être utilisée côté navigateur ; la sécurité repose sur RLS).
- Aucun secret `service_role` dans le navigateur.

## Authentification
Dans Supabase > Authentication > URL Configuration, ajouter l'URL de l'application publiée dans **Site URL** et **Redirect URLs**. En prévision d'une publication GitHub Pages sous le dépôt :
- `https://tsnt42.github.io/TSNT-APP/v2/`
- `https://tsnt42.github.io/TSNT-APP/v2/**`

L'adresse exacte dépendra du mode de publication choisi. Le lien magique redirige vers l'URL de la page ouverte.

## Test local
Servir le dossier `v2` via un serveur HTTP local. Ne pas ouvrir `index.html` en `file://` pour tester l'authentification/PWA.

## État
Première version fonctionnelle de l'interface : connexion par e-mail, profil, activités, inscriptions et outils de base dirigeants. À compléter avant diffusion : gestion des familles et membres multiples, paiements/cotisations détaillés, contrôle de capacité atomique, documents (Storage), annonces en écriture, notifications e-mail, audit complet et tests RLS par rôle.

L'application historique à la racine du dépôt reste inchangée. Ne pas fusionner dans `main` ni ouvrir aux adhérents avant validation.
