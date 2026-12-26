# EventHub — Plateforme de gestion et de réservation des événements

> **Mini-projet Angular 22** — Évaluation pratique  
> **Module** : Développement côté client · Framework côté client  
> **Public** : Étudiants de L2 DSI (ISET Radès)  
> **Année universitaire** : 2026 – 2027  
> **Auteur** : Bayar Mohamed Omar <br>
> **Dépôt** : [[URL de ton dépôt Git]](https://github.com/OmarBay06/eventhub.git)

---

## 1. Commandes de lancement

```bash
cd eventhub
npm install
npm start       # http://localhost:4200/
npm run build   # compilation de production (ET-11)
```

---

## 2. Comptes de démonstration

| Identifiant | Mot de passe | Rôle | Droits |
| --- | --- | --- | --- |
| `etudiant@iset.tn` | `etudiant123` | `etudiant` | Consulter, filtrer, trier, réserver, voir et annuler ses réservations |
| `club@iset.tn` | `club123` | `organisateur` | Tous les droits étudiant + créer un nouvel événement |
| _Visiteur_ | — | — | Consulter, filtrer, trier et voir le détail |

---

## 3. Routes de l'application

| Route | Écran | Accès | Chargement |
| --- | --- | --- | --- |
| `/` | Redirection vers `/evenements` | Tous | — |
| `/evenements` | Liste des événements (filtres, tri) | Tous | Direct |
| `/evenements/:id` | Détail d'un événement | Tous | Lazy (`loadComponent`) |
| `/evenements/:id/reserver` | Formulaire de réservation | Connecté | Lazy + `authGuard` |
| `/mes-reservations` | Liste de mes réservations | Connecté | Lazy + `authGuard` |
| `/organisateur/nouveau` | Création d'un événement | Organisateur | Lazy + `authGuard` + `organisateurGuard` |
| `/connexion` | Formulaire de connexion | Tous | Lazy |
| `**` | `404 – Page introuvable` | Tous | Lazy |

---

## 4. Exigences réalisées

| Code | Exigence | État |
| --- | --- | --- |
| **EF-01** | En-tête (`app-en-tete` avec `routerLinkActive`, état de connexion, lien organisateur conditionnel, compteur réservations), `<router-outlet>`, pied de page chargé en `@defer (on viewport)` | Réalisé |
| **EF-02** | Liste des événements en cartes (`carte-evenement`), `@for`/`track`/`@empty`, `DatePipe` (`fr-FR`), badge catégorie `@switch`, bouton « Ajouter aux favoris » (`output()`), mention « Terminé » et style grisé pour événement passé | Réalisé |
| **EF-03** | Recherche titre/club (`[(ngModel)]`), filtre catégorie (« Toutes » + 4 catégories), tri date croissante/décroissante ou places restantes, pipes purs `filtreEvenements`, `triEvenements` et `etatPlaces` (seuil par défaut 5) | Réalisé |
| **EF-04** | Page détail avec `withComponentInputBinding()`, barre de remplissage (`placesReservees / capacite`), `etatPlaces`, bouton « Réserver » masqué si complet/terminé ou remplacé par « Vous êtes déjà inscrit », message « Événement introuvable » | Réalisé |
| **EF-05** | Service `Session` (signaux `asReadonly()`), formulaire réactif de connexion, `authGuard` avec `?retour=...`, `organisateurGuard` redirigeant un étudiant vers `/evenements` | Réalisé |
| **EF-06** | Formulaire réactif de réservation (nom complet prérempli + `nomCompletValidator`, téléphone 8 chiffres obligatoire, nombre de places 1–4 + `placesDisponiblesValidator(restantes)`, règlement obligatoire), `markAllAsTouched()` à la soumission, confirmation + lien vers « Mes réservations » | Réalisé |
| **EF-07** | Page `/mes-reservations` (titre, date événement, nombre de places, date de réservation), annulation libérant les places, mise à jour immédiate du compteur de l'en-tête | Réalisé |
| **EF-08** | Formulaire réactif de création `/organisateur/nouveau` (titre 5–60, description ≥ 20, catégorie, club, lieu, date/heure future via `dateFutureValidator`, capacité entière ≥ 5, gratuit), bouton « Publier » désactivé tant qu'invalide, redirection vers `/evenements/:id` | Réalisé |
| **EF-09** | Route joker `**` affichant « 404 – Page introuvable » | Réalisé |

### Bonus (EF-10)
Aucun bonus ajouté afin de respecter strictement les exigences obligatoires du cahier des charges.

### Contraintes techniques (ET-01 à ET-11)
- Composants standalone uniquement (aucun `NgModule`), fichiers sans suffixe.
- Nouveau contrôle de flux uniquement (`@if`, `@for`, `@switch`, `@empty`, `@defer`).
- Injection de dépendances via `inject()`, aucun service instancié avec `new`.
- Aucun composant n'importe directement le tableau de données.
- État partagé en signaux exposés avec `asReadonly()` et mises à jour immuables (`spread`, `map`, `filter`).
- `ReactiveFormsModule` pour tous les formulaires de saisie (`ngModel` utilisé uniquement pour les filtres/recherche de la liste).
- Toutes les routes sauf `/evenements` sont en lazy loading (`loadComponent`).
- Aucun appel HTTP ni librairie UI externe (CSS natif uniquement).

## 5. Architecture

```text
src/app/
├── app.ts | app.html | app.css | app.routes.ts | app.config.ts
├── modeles/       evenement.ts, reservation.ts, utilisateur.ts
├── donnees/       evenements.ts (8 événements initiaux)
├── services/      evenements.ts, reservations.ts, session.ts
├── guards/        auth-guard.ts, organisateur-guard.ts
├── validateurs/   nom-complet.ts, places-disponibles.ts, date-future.ts
├── pipes/         filtre-evenements.ts, tri-evenements.ts, etat-places.ts
├── composants/    en-tete/, pied-page/, carte-evenement/, badge-categorie/
└── pages/         liste/, detail/, reservation/, mes-reservations/,
                   nouvel-evenement/, connexion/, introuvable/
```
