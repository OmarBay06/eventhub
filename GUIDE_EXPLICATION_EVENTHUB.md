# EventHub — Vérification avec le cahier des charges + explication ligne par ligne (niveau débutant)

Ce document contient deux parties :
1. **L'audit** : est-ce que les fichiers du dossier `eventhub` respectent le cahier des charges « Mini-projet EventHub » (Angular 22) ?
2. **L'explication ligne par ligne** de chaque fichier du projet, écrite pour quelqu'un qui découvre Angular.

> Méthode utilisée : lecture du PDF (9 pages), lecture de tous les fichiers source, exécution de `npm run build`, puis test réel de l'application dans un navigateur (liste, filtres, favoris, gardes, connexion, réservation, annulation, création d'événement, page 404).

---

# PARTIE 1 — Audit par rapport au cahier des charges

## 1.1 Verdict court

**Le code est conforme à toutes les exigences fonctionnelles obligatoires (EF-01 à EF-09) et à toutes les contraintes techniques (ET-01 à ET-11).** La compilation réussit sans erreur et la console du navigateur est vide.

Il reste toutefois **des livrables à compléter** (dépôt Git, tag `v1.0`, dossier `docs/` avec captures, README à finaliser) et **quelques petits points à corriger** (test par défaut qui échoue, `lang="en"`, bonus non faits). Détails en 1.5.

## 1.2 Exigences fonctionnelles (EF)

| Code | Demandé | Constat | État |
|---|---|---|---|
| **EF-01** | En-tête + `<router-outlet>` + pied de page (3 composants standalone) ; `routerLinkActive`, état de connexion, lien « Nouvel événement » réservé à l'organisateur, compteur de réservations ; pied de page en `@defer (on viewport)` | `app.html` + `en-tete.ts` + `pied-page.ts` : tout est présent. Le compteur s'appuie sur `reservations.parEmail(email).length`. | ✅ Conforme |
| **EF-02** | Cartes `carte-evenement` avec `input()`, `@for`/`track`/`@empty`, `DatePipe`, « Gratuit »/« Payant », badge catégorie en `@switch`, `output()` favoris + compteur parent, événement passé grisé + « Terminé » | `liste.ts` et `carte-evenement.ts`, `badge-categorie.ts`. Format de date `EEE d MMM y, HH:mm` en `fr-FR` → « lun. 18 janv. 2027, 14:00 ». `stopPropagation()` évite de naviguer quand on clicque sur « Favoris ». | ✅ Conforme |
| **EF-03** | Recherche texte titre/club insensible à la casse en two-way binding, filtre catégorie avec « Toutes », tri date ou places restantes, **au moins 2 pipes personnalisés purs** + pipe `etatPlaces` avec seuil paramétrable (5 par défaut) | `filtre-evenements.ts`, `tri-evenements.ts` (copie `[...liste]` avant `sort`, donc pas de mutation), `etat-places.ts` (messages exacts : « Complet », « Dernière place ! », « Plus que N places », « N places disponibles »). | ✅ Conforme |
| **EF-04** | `/evenements/:id` avec `withComponentInputBinding()`, toutes les infos, barre de remplissage, `etatPlaces`, bouton « Réserver » masqué si complet/terminé ou « Vous êtes déjà inscrit », « Événement introuvable » | `detail.ts` : `id = input.required<string>()`, `@if (evenement(); as e) { … } @else { … }`, `[style.width.%]="tauxRemplissage(e)"`. | ✅ Conforme |
| **EF-05** | Service `Session` avec `signal`, `connecter()`, `deconnecter()`, `connecte`, `role` ; 2 comptes de démo ; formulaire réactif ; `authGuard` (`CanActivateFn`) avec retour après connexion ; `organisateurGuard` | `session.ts` (comptes exacts : `etudiant@iset.tn`/`etudiant123`, `club@iset.tn`/`club123`), `auth-guard.ts` (`?retour=state.url`), `organisateur-guard.ts`. Testé en navigateur : l'URL protégée redirige vers `/connexion?retour=...` puis revient au formulaire. | ✅ Conforme |
| **EF-06** | Formulaire réactif de réservation : nom complet prérempli + ≥ 2 mots, téléphone 8 chiffres (`pattern`), places 1–4 et ≤ places restantes via **validateur personnalisé `ValidatorFn`**, `requiredTrue`, erreurs seulement si `invalid && touched`, `markAllAsTouched()`, mise à jour + confirmation + lien « Mes réservations » | `reservation.ts` + `nom-complet.ts` + `places-disponibles.ts`. Testé en navigateur : nom prérempli « Amine Ben Ali », confirmation et compteur qui passe à 1. | ✅ Conforme |
| **EF-07** | `/mes-reservations` : réservations de l'utilisateur uniquement, titre/date/nb places/date de réservation, bouton « Annuler » qui libère les places, compteur en-tête mis à jour sans communication directe, message si vide | `mes-reservations.ts` + `reservations.ts.annuler()` qui appelle `evenements.reserver(id, -nbPlaces)`. Testé : annulation → compteur retombe à 0, message « Vous n'avez aucune réservation… ». | ✅ Conforme |
| **EF-08** | `/organisateur/nouveau` : formulaire réactif (titre 5–60, description ≥ 20, catégorie, club, lieu, date/heure, capacité entière ≥ 5, gratuit), validateur `dateFuture`, bouton « Publier » désactivé si invalide, redirection vers le détail, apparition immédiate dans la liste | `nouvel-evenement.ts` + `date-future.ts`. Testé en navigateur : bouton désactivé au départ, publication → `/evenements/9` avec les bonnes données. | ✅ Conforme |
| **EF-09** | Route joker `**` en dernier affichant « 404 – Page introuvable » | `app.routes.ts` dernière route + `introuvable.ts`. Testé sur `/url-inexistante`. | ✅ Conforme |
| **EF-10** | Bonus (persistance `localStorage`, édition/suppression, dashboard `computed()`, `@defer` recommandés, responsive) | **Aucun bonus implémenté** (choix assumé dans le README). Optional : 0 point bonus sur 2 possibles → note maximale 18/20 au lieu de 20/20. | ⚠️ Optionnel |

## 1.3 Jeu de données initial (section 3)

`src/app/donnees/evenements.ts` contient **8 événements**, **2 par catégorie** (atelier, conference, competition, sortie), avec :
- un événement **complet** : id 3 (`placesReservees: 40`, `capacite: 40`) ✅
- un événement avec **une seule place restante** : id 1 (`24 / 25`) ✅
- un événement **déjà passé** : id 8 (`2026-11-15`, avant la date du projet) ✅

## 1.4 Contraintes techniques (ET)

| Code | Contrainte | Constat | État |
|---|---|---|---|
| ET-01 | Angular CLI 22, composants standalone uniquement, aucun NgModule | `@angular/*` `^22.3.0`, CLI `22.3.2`, `standalone: true` partout, aucun `NgModule` | ✅ |
| ET-02 | Nommage sans suffixe (`carte-evenement.ts`, …) | Tous les fichiers sont sans `.component.` ; les templates sont intégrés (`template: \`…\``) dans les `.ts` — pratique valable en Angular 22 | ✅ |
| ET-03 | Uniquement `@if`, `@for`, `@switch`, `@defer` ; `*ngIf`/`*ngFor`/`ngSwitch` interdits | Aucune directive `*ngIf`, `*ngFor`, `ngSwitch` trouvée | ✅ |
| ET-04 | `inject()` partout, aucun `new Service()` | `inject(...)` dans tous les composants/guards/services ; seuls `new FormControl`, `new Date` etc. sont utilisés | ✅ |
| ET-05 | Aucun composant n'importe directement le tableau de données | `EVENEMENTS_INITIAUX` importé uniquement par `services/evenements.ts` | ✅ |
| ET-06 | État partagé dans des `signal` exposés en lecture seule (`asReadonly()`) | `Evenements`, `Reservations`, `Session` : tous ont `private _xxx = signal(...)` + `readonly xxx = this._xxx.asReadonly()` | ✅ |
| ET-07 | Mises à jour immuables (pas de `push`/`splice` sur l'état partagé) | `map` + spread `{ ...e }`, spread `[...liste, nouvelEvenement]`, `filter`, `[...liste]` avant `sort` | ✅ |
| ET-08 | Formulaires réactifs ; `ngModel` interdit sauf barre de recherche | `ReactiveFormsModule` dans tous les formulaires ; `[(ngModel)]` uniquement dans les 3 contrôles de filtre de `liste.ts` (voir remarque 1.5.4) | ✅ |
| ET-09 | Routes dans `app.routes.ts`, lazy loading sauf la liste | `loadComponent` sur les 7 autres routes ; `Liste` est chargée directement | ✅ |
| ET-10 | Pas d'HTTP ni de librairie UI externe, CSS à la main | Aucun `HttpClient`, aucune librairie UI ; `src/styles.css` écrit à la main | ✅ |
| ET-11 | `ng build` sans erreur, console navigateur vide | `npm run build` réussi (344 kB initial + 7 chunks lazy) ; 0 erreur console lors des tests navigateur | ✅ |

## 1.5 Points à corriger ou compléter avant la remise

1. **Dépôt Git manquant** (section 5.3 et 6.2) : le dossier n'est actuellement **pas un dépôt Git**. Il faut `git init`, faire des commits réguliers citant les identifiants (`EF-01 : …`, etc.) et poser un **tag `v1.0`** sur le commit final avant le 28/12/2026.
2. **Dossier `docs/` manquant** (section 6.2) : ajouter les captures d'écran des 4 écrans demandés : liste, détail, réservation, création.
3. **README à finaliser** (section 6.2) : remplacer `[Ton prénom et nom]` et `[URL de ton dépôt Git]`, et ajouter la rubrique **« difficultés rencontrées »** demandée par le cahier (elle manque actuellement). Le README liste déjà très bien les commandes, comptes, routes, EF-xx et contraintes ET.
4. **`[(ngModel)]` sur les deux `<select>` de filtre** (`liste.ts` lignes 22 et 29) : l'ET-08 dit « autorisé pour la barre de recherche ». Ce ne sont pas des formulaires de saisie mais des filtres, donc c'est défendable en soutenance ; pour être irréprochable, on peut les remplacer par un `signal` + `(change)="categorie.set($any($event.target).value)"`.
5. **`src/app/app.spec.ts` est le test généré par défaut** : il cherche un `<h1>` contenant « Hello, eventhub », qui n'existe plus dans `app.html`. Si vous lancez `npm test`, ce test **échouera**. À corriger (tester plutôt la présence de `app-en-tete`) ou à supprimer. Le cahier n'impose pas `ng test`, mais la rubrique « Qualité » apprécie un projet sans test cassé.
6. **`src/index.html`** : `<html lang="en">` et `<title>Eventhub</title>` → préférer `lang="fr"` et `<title>EventHub</title>` car toute l'application est en français.
7. **Bonus EF-10 = 0** (facultatif) : la grille donne 18/20 sans bonus, 20/20 avec 2 bonus. Si vous visez 20, les plus faciles à ajouter sont : (a) persistance `localStorage` dans `Evenements`/`Reservations`, (b) bloc « Événements recommandés » sur le détail avec `@defer` + `@placeholder`/`@loading`, (c) statistiques avec `computed()`.
8. **Petits points de vigilance techniques** (à connaître pour la soutenance) :
   - `Detail.evenement()` et `ReservationPage.evenement()` appellent `.find()` à chaque lecture du template ; un `computed()` serait plus élégant (et montre la maîtrise des signals).
   - `placesDisponiblesValidator(restantes)` est ajouté une seule fois dans `ngOnInit` de `ReservationPage` : si l'on changeait d'événement **sans détruire le composant** (navigation directe d'un `/evenements/1/reserver` vers `/evenements/2/reserver`), l'ancien seuil resterait. Dans l'usage normal de l'application, on passe par le détail, donc le composant est recréé.
   - `authGuard` transmet `?retour=state.url` sans valider que l'URL reste sur le site : en vraie application il faudrait vérifier que `retour` commence par `/` et non `//`. C'est un bon point à citer quand on demande « votre guard protège-t-il réellement les données ? ».
   - L'authentification est **simulée côté client** (mots de passe en clair dans `session.ts`, état en mémoire perdu au rechargement de la page, aucun serveur) : c'est **explicitement demandé** par le cahier (section 2.1), mais il faut savoir l'expliquer à l'oral (section 8).

## 1.6 Réponses aux questions probables de soutenance (section 8)

- **Pourquoi `track` dans `@for` ?** Il donne une identité stable (`e.id`) à chaque élément pour qu'Angular réutilise le bon DOM lors d'un filtrage/tri au lieu de tout recréer. Un mauvais `track` (par exemple l'index ou un objet recréé) provoque des pertes d'état (ex. champ de saisie qui saute) et de mauvaises performances.
- **Qu'est-ce qu'un pipe pur ?** Par défaut `pure: true` : Angular ne recalcule le pipe que si ses entrées changent (référence ou valeur primitive). Il ne doit **jamais modifier** le tableau reçu, sinon le résultat serait imprévisible et le changement de référence ne serait pas détecté. Ici `filtreEvenements` utilise `filter()` (nouveau tableau) et `triEvenements` fait `[...liste]` avant `sort()`.
- **Comment l'`id` de l'URL arrive-t-il dans le détail ?** `withComponentInputBinding()` dans `app.config.ts` demande au Router de recopier le paramètre `:id` dans l'input `id = input.required<string>()` du composant `Detail`.
- **Le guard protège-t-il vraiment les données ?** Non : tout le code (comptes, événements, réservations) est dans le navigateur. En vraie application, l'authentification, les mots de passe hachés, les rôles et les autorisations doivent être vérifiés **côté serveur** (JWT/session serveur, API sécurisée).
- **Comment le validateur personnalisé connaît-il les places restantes ?** `placesDisponiblesValidator(restantes)` est une **fabrique** : elle reçoit `restantes` (calculé dans `ngOnInit` depuis `e.capacite - e.placesReservees`) et retourne une fonction `ValidatorFn` qui captura cette valeur.
- **Pourquoi le compteur de l'en-tête se met-il à jour quand on annule ailleurs ?** `EnTete` et `MesReservations` injectent le **même singleton** `Reservations` (`providedIn: 'root'`). Quand `annuler()` met à jour le signal `_liste`, tous les lecteurs du signal (`parEmail()` appelé dans le template de l'en-tête) sont notifiés automatiquement — aucun `EventEmitter` entre composants.
- **Que se passerait-il si `Reservations` était dans les `providers` d'un composant ?** Chaque instance du composant aurait sa **propre copie** du service : l'en-tête et la page « Mes réservations » ne partageraient plus l'état, et le compteur ne se mettrait pas à jour. C'est pourquoi il faut `providedIn: 'root'`.

---

# PARTIE 2 — Petit glossaire pour débutant

| Mot | Signification simple |
|---|---|
| **Angular** | Un « framework » JavaScript/TypeScript pour construire une application web monopage (SPA) : une seule page HTML qui change de contenu sans rechargement complet. |
| **Composant** | Une brique d'interface : un morceau de HTML + la logique TypeScript qui le pilote + éventuellement du CSS. Ex. `CarteEvenement`. |
| **Standalone** | Un composant autonome qui déclare lui-même ses dépendances dans `imports: [...]`, sans avoir besoin d'un module (`NgModule`). |
| **Selector** | Le nom de balise HTML personnalisée du composant, ex. `<app-carte-evenement>`. |
| **Template** | Le HTML du composant (ici intégré dans le `.ts` entre backticks `` ` ``), avec la syntaxe Angular (`{{ … }}`, `[propriété]`, `(événement)`). |
| **Interpolation `{{ … }}`** | Affiche la valeur d'une expression dans le texte. Ex. `{{ evenement().titre }}`. |
| **Property binding `[…]`** | Envoie une valeur du TypeScript vers une propriété HTML/du composant enfant. Ex. `[disabled]="form.invalid"`. |
| **Event binding `(…)`** | Écoute un événement utilisateur et appelle une méthode. Ex. `(click)="annuler(r.id)"`. |
| **Two-way binding `[(…)]`** | Va dans les deux sens : la variable alimente le champ et le champ met à jour la variable. Ex. `[(ngModel)]="recherche"`. |
| **`input()` / `output()`** | Communication parent → enfant (`input()` : le parent fournit une donnée) et enfant → parent (`output().emit()` : l'enfant prévient le parent). |
| **Signal** | Une variable « réactive » : quand on la modifie avec `.set()` ou `.update()`, Angular redessine automatiquement tout ce qui l'utilise. `asReadonly()` en interdit la modification de l'extérieur. |
| **`@if`, `@for`, `@switch`, `@defer`** | La nouvelle syntaxe de contrôle de flux (remplace `*ngIf`, `*ngFor`, `ngSwitch`) : conditions, boucles, choix multiples, chargement différé. |
| **Pipe** | Une fonction de transformation utilisée directement dans le HTML avec `|`. Ex. `{{ date | date:'EEE d MMM y' }}`. Un pipe « pur » ne modifie pas ses entrées. |
| **Service** | Une classe qui contient la logique métier et les données, partagée par toute l'application via `inject()`. `@Injectable({ providedIn: 'root' })` = une seule instance pour toute l'app. |
| **Injection de dépendances / `inject()`** | Au lieu de créer soi-même un objet avec `new`, on demande à Angular de fournir l'instance du service. |
| **Router / route** | Le « chef d'orchestre » des URL : associe une adresse (`/evenements/1`) à un composant. `loadComponent` = chargement à la demande (lazy loading). |
| **Guard** | Un « vigile » qui vérifie une condition avant d'autoriser l'accès à une route (ex. « l'utilisateur est-il connecté ? »). |
| **Formulaire réactif** | Un formulaire dont la structure et les règles sont définies en TypeScript avec `FormGroup` / `FormControl` / `Validators`, puis reliées au HTML avec `formGroup` / `formControlName`. |
| **Validateur** | Une fonction qui vérifie la valeur d'un champ et renvoie `null` si c'est valide, ou un objet d'erreur si c'est invalide. |
| **`touched`** | Un champ devient `touched` dès que l'utilisateur y a cliqué puis en est sorti ; sert à n'afficher les erreurs qu'après interaction. |
| **Immuable** | On ne modifie jamais un tableau ou un objet existant : on en crée un nouveau (`[...liste]`, `filter()`, `{ ...e }`) pour que les signals et pipes détectent le changement. |

---

# PARTIE 3 — Explication ligne par ligne de chaque fichier

> Notation : `L1`, `L2`, … = numéro de ligne du fichier **après le nettoyage** des lignes vides et des espaces superflus (`if(...){` équivaut à `if (...) {` ; les extraits cités gardent parfois l'espacement d'origine pour la lisibilité). Les fichiers sont présentés dans l'ordre logique de lecture (configuration → racine → modèles → données → services → guards → pipes → validateurs → composants → pages → CSS).

## 3.1 Fichiers de configuration

### `package.json`
| Ligne | Explication |
|---|---|
| L1 | Ouverture de l'objet JSON principal du projet. |
| L2 | Nom du projet : `eventhub`. |
| L3 | Version `0.0.0` (pas encore publiée). |
| L4 | Section des commandes (`scripts`) que l'on lance avec `npm run <nom>`. |
| L5 | Alias `ng` pour appeler directement le CLI Angular. |
| L6 | `npm start` lance `ng serve` : le serveur de développement sur `http://localhost:4200`. |
| L7 | `npm run build` compile l'application pour la production (dans `dist/`). |
| L8 | `npm run watch` recompile automatiquement à chaque modification (mode développement). |
| L9 | `npm test` lance les tests unitaires (`ng test`, ici avec Vitest). |
| L10 | Fermeture de `scripts`. |
| L11 | `"private": true` : le projet n'est pas destiné à être publié sur npm. |
| L12 | Version attendue de npm : `11.21.3` (gestionnaire de paquets de Node.js). |
| L13 | `dependencies` : bibliothèques nécessaires **au fonctionnement de l'application**. |
| L14–L19 | Les paquets Angular 22 (`common`, `compiler`, `core`, `forms`, `platform-browser`, `router`) en version `^22.3.0` : c'est bien la version exigée par le cahier. |
| L20 | `rxjs` : bibliothèque de programmation réactive utilisée en interne par Angular (observables). |
| L21 | `tslib` : petites fonctions d'aide générées par le compilateur TypeScript. |
| L22 | Fin de `dependencies`. |
| L23 | `devDependencies` : outils utilisés **uniquement pendant le développement** (pas embarqués dans l'application finale). |
| L24 | `@angular/build` : le moteur de compilation/bundling d'Angular 22. |
| L25 | `@angular/cli` : l'outil en ligne de commande (`ng …`). |
| L26 | `@angular/compiler-cli` : le compilateur des templates Angular. |
| L27 | `jsdom` : simule un navigateur en Node pour les tests unitaires. |
| L28 | `prettier` : formate automatiquement le code. |
| L29 | `typescript ~6.0.2` : le langage utilisé (JavaScript + types). |
| L30 | `vitest` : le lanceur de tests unitaires. |
| L31–L32 | Fermeture de `devDependencies` et du fichier. |

### `angular.json`
| Ligne | Explication |
|---|---|
| L1 | Schéma JSON devalidation du CLI Angular (pour l'autocomplétion). |
| L2 | Version du format de configuration : `1`. |
| L3–L6 | Section `cli` : précise que le gestionnaire de paquets est `npm`. |
| L7 | `newProjectRoot` : dossier par défaut si on crée un autre projet plus tard. |
| L8 | `projects` : liste des projets dans ce workspace (un seul ici). |
| L9–L14 | Nom `eventhub`, type `application`, racine `""`, dossier source `src`, préfixe `app` pour les sélecteurs. |
| L15–L16 | `architect` : les « tâches » disponibles, dont `build`. |
| L17 | Builder utilisé pour compiler : `@angular/build:application` (Angular 22). |
| L18–L20 | Options : point d'entrée `src/main.ts`, configuration TypeScript `tsconfig.app.json`. |
| L21–L26 | `assets` : tout ce qui est dans `public/` (ex. `favicon.ico`) est copié tel quel dans le résultat. |
| L27–L29 | Feuille de style globale : `src/styles.css`. |
| L30–L31 | Fin des options, début des `configurations` (profils de compilation). |
| L32–L46 | Profil `production` : limites de taille (`budgets`) pour alerter si le bundle dépasse 500 kB / 1 Mo, et hachage des fichiers (`outputHashing: all`) pour le cache du navigateur. |
| L47–L51 | Profil `development` : pas d'optimisation ni d'extraction de licences, avec `sourceMap: true` pour déboguer facilement. |
| L53 | Par défaut, `ng build` utilise le profil `production`. |
| L55–L66 | Tâche `serve` (serveur de développement) avec ses deux profils ; par défaut `development`. |
| L67–L69 | Tâche `test` confiée au builder `@angular/build:unit-test`. |
| L70–L73 | Fermetures des objets. |

### `tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json`
| Fichier / Ligne | Explication |
|---|---|
| `tsconfig.json` L1–L2 | Commentaires avec liens vers la documentation TypeScript/Angular. |
| L3 | Début de la configuration TypeScript commune. |
| L4 | `compileOnSave: false` : on ne compile pas automatiquement à chaque sauvegarde dans l'éditeur. |
| L5–L16 | Options strictes du compilateur : `noImplicitOverride` (mot-clé `override` obligatoire), `noPropertyAccessFromIndexSignature`, `noImplicitReturns` (toutes les branches doivent retourner une valeur), `noFallthroughCasesInSwitch`, `skipLibCheck` (ne pas vérifier les `.d.ts` des librairies), `isolatedModules`, `experimentalDecorators` (pour `@Component`, `@Injectable`, `@Pipe`), `importHelpers`, cible `ES2022`, module `preserve`. |
| L17–L21 | Options propres au compilateur Angular : messages i18n, contrôle strict des paramètres injectés et des modificateurs d'inputs. |
| L22–L30 | Ce fichier ne compile rien seul (`files: []`) : il référence `tsconfig.app.json` (application) et `tsconfig.spec.json` (tests). |
| `tsconfig.app.json` L1–L4 | Commentaires + hérite (`extends`) de `tsconfig.json`. |
| L5–L7 | `types: []` : aucun type global supplémentaire pour l'application. |
| L8–L13 | Inclut tous les `.ts` de `src/`, sauf les `*.spec.ts` (les tests). |
| `tsconfig.spec.json` L5–L9 | Ajoute les types globaux de Vitest pour les fichiers de test. |
| L10–L13 | Inclut les `.d.ts` et les `*.spec.ts`. |

### `.editorconfig`, `.prettierrc`, `.gitignore`
| Fichier | Explication |
|---|---|
| `.editorconfig` | Règles d'édition pour tous les éditeurs : UTF-8, indentation de 2 espaces, newline final, suppression des espaces en fin de ligne, guillemets simples en `.ts`. |
| `.prettierrc` | Configuration du formateur Prettier : largeur max 100 caractères, guillemets simples, parsing « angular » pour les fichiers `.html`. |
| `.gitignore` | Liste des dossiers/fichiers à ne **pas** mettre dans Git : `node_modules`, `dist`, `.angular`, fichiers temporaires, etc. |
| `.vscode/*` | Paramètres recommandés pour VS Code (extensions, tâches `ng serve`, configuration de lancement du débogueur). |

### `src/index.html`
| Ligne | Explication |
|---|---|
| L1 | `<!doctype html>` : déclare une page HTML5. |
| L2 | `<html lang="en">` : langue déclarée anglaise (à passer en `fr` puisque l'app est française). |
| L3–L4 | En-tête de la page + encodage UTF-8 (accents français). |
| L5 | Titre de l'onglet du navigateur : « Eventhub » (à harmoniser en « EventHub »). |
| L6 | `<base href="/">` : indique la racine pour résoudre les liens et les lazy chunks (indispensable au Router). |
| L7 | `viewport` : permet l'affichage adapté aux téléphones (responsive). |
| L8 | Icône de l'onglet (`favicon.ico` dans `public/`). |
| L9–L11 | Corps de la page : la balise `<app-root></app-root>` est le point d'accroche où Angular insère toute l'application. |
| L12–L13 | Fermetures. |

### `src/main.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `bootstrapApplication`, la fonction qui démarre une application Angular standalone. |
| L2 | Importe `appConfig` (la configuration : routes, locale, listeners d'erreurs). |
| L3 | Importe le composant racine `App`. |
| L5 | **Démarrage** : Angular crée `App` et lui applique `appConfig`. |
| L6 | Si le démarrage échoue, affiche l'erreur dans la console du navigateur (`.catch`). |

## 3.2 Racine de l'application (`src/app/`)

### `app.config.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `ApplicationConfig` (type de la configuration), `LOCALE_ID` (jeton pour choisir la langue des dates) et `provideBrowserGlobalErrorListeners()` (écoute les erreurs globales du navigateur). |
| L2 | Importe `registerLocaleData`, fonction qui enregistre les règles de formatage d'une langue. |
| L3 | Importe les données de locale françaises depuis Angular. |
| L4 | Importe `provideRouter` (déclare les routes) et `withComponentInputBinding()` (recopie les paramètres d'URL dans les `input()` des composants). |
| L5 | Importe le tableau `routes` défini dans `app.routes.ts`. |
| L6 | **Enregistre le français** : sans cette ligne, `DatePipe` afficherait les dates en anglais (`Mon, 18 Jan 2027`). |
| L7 | Crée et exporte la configuration `appConfig` de type `ApplicationConfig`. |
| L8 | `providers` : la liste des « services système » mis à disposition de toute l'application. |
| L9 | Active les écouteurs d'erreurs globaux du navigateur (bonne pratique Angular 22). |
| L10 | Installe le Router avec `routes` **et** l'option `withComponentInputBinding()` : c'est grâce à elle que `Detail` et `ReservationPage` reçoivent `:id` dans leur `input.required<string>()`. |
| L11 | Force la langue `fr-FR` pour tous les pipes de date/nombre (`LOCALE_ID`). |
| L12–L13 | Fermeture du tableau `providers` et de l'objet. |

### `app.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe le décorateur `@Component` qui transforme la classe en composant Angular. |
| L2 | Importe `RouterOutlet` : la « prise » où le Router affiche la page correspondant à l'URL. |
| L3 | Importe le composant `EnTete`. |
| L4 | Importe le composant `PiedPage`. |
| L5 | Décorateur `@Component({ … })` : décrit le composant racine. |
| L6 | `selector: 'app-root'` : correspond à `<app-root>` dans `index.html`. |
| L7 | `standalone: true` : composant autonome (aucun `NgModule`), conforme à ET-01. |
| L8 | `imports: [RouterOutlet, EnTete, PiedPage]` : les briques utilisées dans son template. |
| L9 | `templateUrl: './app.html'` : le HTML est dans `app.html`. |
| L10 | `styleUrl: './app.css'` : le CSS est dans `app.css`. |
| L11 | Fin du décorateur. |
| L12 | `export class App {}` : classe vide ; tout le travail est dans le template. C'est le squelette de l'application (en-tête / zone centrale / pied de page, EF-01). |

### `app.html`
| Ligne | Explication |
|---|---|
| L1 | `<app-en-tete />` : affiche l'en-tête (nom, navigation, état de connexion). |
| L2 | `<main>` : balise HTML5 qui délimite le contenu principal. |
| L3 | `<router-outlet />` : l'emplacement où Angular insère le composant de la route active (liste, détail, connexion…). |
| L4 | Fermeture de `<main>`. |
| L5 | `@defer (on viewport)` : **ne charge** le bloc qu'au moment où il approche de la zone visible du navigateur (EF-01). |
| L6 | `<app-pied-page />` : le pied de page, donc chargé en différé. |
| L7 | `@placeholder` : texte affiché **avant** que le chargement ne commence. |
| L8 | Petit message « Chargement du pied de page… ». |
| L9 | `@loading (after 100ms; minimum 300ms)` : message affiché si le chargement prend du temps (après 100 ms, au moins 300 ms). |
| L10 | Petit message « Chargement… ». |
| L11 | Fermeture du bloc `@defer`. |

### `app.css`
| Ligne | Explication |
|---|---|
| L1–L7 | `main` : `display: block` (bloc normal), largeur max 960 px (confort de lecture), `margin: 1.5rem auto` (1,5 rem en haut/bas et centré horizontalement), `padding: 0 1rem` (marge intérieure sur les côtés pour les petits écrans), `min-height: 70vh` (au moins 70 % de la hauteur de l'écran pour que le pied de page reste en bas). |
| L8–L13 | `.defer-info` : texte des messages de chargement, centré, gris (`#64748b`), avec un peu d'espacement. |

### `app.routes.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe le type `Routes` (tableau de définitions de routes). |
| L2 | Importe `Liste` **directement** (seule page chargée immédiatement, comme exigé par ET-09). |
| L3 | Importe le garde `authGuard`. |
| L4 | Importe le garde `organisateurGuard`. |
| L5 | Exporte le tableau `routes` : l'ordre est important (Angular prend la première route qui correspond). |
| L6–L10 | Route `''` (accueil `/`) : `redirectTo: 'evenements'` redirige vers `/evenements` ; `pathMatch: 'full'` signifie « seulement si l'URL est exactement vide ». |
| L11–L14 | Route `/evenements` : affiche directement `Liste` (pas de `loadComponent`). |
| L15–L19 | Route `/evenements/:id` : `:id` est un **paramètre dynamique** (ex. `1`). `loadComponent` importe le fichier `detail.ts` **à la demande** puis prend la classe `Detail` (lazy loading, ET-09). |
| L20–L25 | Route `/evenements/:id/reserver` : lazy + `canActivate: [authGuard]` (il faut être connecté, EF-06/EF-05). |
| L26–L31 | Route `/mes-reservations` : lazy + `authGuard`. |
| L32–L37 | Route `/organisateur/nouveau` : lazy + **deux** gardes : d'abord `authGuard`, puis `organisateurGuard` (vérifie le rôle, EF-08). |
| L38–L42 | Route `/connexion` : lazy, accessible à tous. |
| L43–L47 | Route `**` (joker : n'importe quelle URL inconnue) : lazy, affiche `Introuvable`. Placée **en dernier** (EF-09). |
| L48 | Fermeture du tableau. |

### `app.spec.ts` (fichier de test généré par le CLI)
| Ligne | Explication |
|---|---|
| L1 | Importe `TestBed`, l'outil qui crée un mini-environnement Angular pour les tests. |
| L2 | Importe le composant `App`. |
| L3 | `describe('App', …)` : regroupe les tests du composant `App`. |
| L4–L9 | `beforeEach` : avant **chaque** test, configure `TestBed` avec `App` et compile son template. |
| L12–L17 | Premier test « should create the app » : crée le composant et vérifie qu'il existe (`toBeTruthy()`). ✅ Celui-ci passerait. |
| L15–L20 | Deuxième test « should render title » : cherche un `<h1>` contenant « Hello, eventhub ». ⚠️ **Échoue** car `app.html` n'a pas de `<h1>` (voir remarque 1.5.5). `whenStable()` attend la fin du rendu, `nativeElement as HTMLElement` dit à TypeScript que c'est un élément DOM. |

## 3.3 Modèles de données (`src/app/modeles/`)

> Un **modèle** ne contient aucun code qui « fait » quelque chose : il décrit **la forme** des données (comme un plan ou un formulaire vide). `interface` = contrat pour un objet ; `type` = alias pour une liste de valeurs autorisées.

### `modeles/evenement.ts`
| Ligne | Explication |
|---|---|
| L1 | `export type Categorie = 'atelier' \| 'conference' \| 'competition' \| 'sortie'` : un type qui n'autorise **que ces 4 chaînes** (union littérale). Toute autre valeur = erreur de compilation. |
| L2 | Déclare l'interface `Evenement` (exportée pour être utilisée partout). |
| L3 | `id: number` : identifiant numérique unique (ex. 1, 2, 3…). |
| L4 | `titre: string` : titre de l'événement. |
| L5 | `description: string` : texte de présentation. |
| L6 | `categorie: Categorie` : une des 4 catégories définies en L1. |
| L7 | `club: string` : nom du club organisateur. |
| L8 | `date: Date` : objet Date JavaScript (date **et** heure de début). |
| L9 | `lieu: string` : salle ou endroit. |
| L10 | `capacite: number` : nombre total de places. |
| L11 | `placesReservees: number` : nombre de places déjà prises. |
| L12 | `gratuit: boolean` : `true` = gratuit, `false` = payant. |
| L13 | Fermeture de l'interface. |
> Ce modèle correspond **exactement** à celui du cahier des charges (section 3).

### `modeles/reservation.ts`
| Ligne | Explication |
|---|---|
| L1 | Déclare l'interface `Reservation`. |
| L2 | `id: number` : identifiant unique de la réservation. |
| L3 | `evenementId: number` : à quel événement elle se rapporte (clé vers `Evenement.id`). |
| L4 | `email: string` : email de l'utilisateur connecté qui a réservé (permet de filtrer « mes » réservations). |
| L5 | `nbPlaces: number` : nombre de places réservées (1 à 4 selon EF-06). |
| L6 | `telephone: string` : numéro saisi dans le formulaire (8 chiffres). |
| L7 | `dateReservation: Date` : date/heure à laquelle la réservation a été enregistrée. |
| L8 | Fermeture. |

### `modeles/utilisateur.ts`
| Ligne | Explication |
|---|---|
| L1 | Déclare l'interface `Utilisateur`. |
| L2 | `email: string` : identifiant de connexion. |
| L3 | `nom: string` : nom affiché dans l'en-tête et prérempli dans le formulaire de réservation. |
| L4 | `role: 'etudiant' \| 'organisateur'` : le rôle, limité à ces deux valeurs (utilisé par `organisateurGuard` et l'en-tête). |
| L5 | Fermeture. |

## 3.4 Jeu de données initial (`src/app/donnees/evenements.ts`)

Ce fichier contient **un tableau de 8 événements « en dur »** (en mémoire, sans base de données). `new Date('2027-01-18T14:00:00')` crée une date locale à 14 h.

| Lignes | Contenu | Explication |
|---|---|---|
| L1 | `import { Evenement } from '../modeles/evenement';` | Importe le modèle pour garantir que chaque objet respecte bien la forme attendue. |
| L2 | `export const EVENEMENTS_INITIAUX: Evenement[] = [` | Exporte le tableau constant ; **seul le service `Evenements` l'importe** (ET-05). |
| L3–L15 | **Événement 1** — id `1`, « Atelier Initiation Angular 22 », catégorie `atelier`, club « Club Informatique », le `2027-01-18T14:00:00`, salle B12, `capacite: 25`, `placesReservees: 24` (commentaire `// Dernière place !` → teste le message « Dernière place ! »), `gratuit: true`. | Un atelier presque complet. |
| L16–L28 | **Événement 2** — id `2`, « Conférence IA & Éthique », `conference`, « Club Entrepreneuriat », `2027-01-25T10:30:00`, Amphithéâtre A, 120 places, 64 réservées, gratuit. | Conférence avec beaucoup de places. |
| L29–L41 | **Événement 3** — id `3`, « Compétition Robotique Inter-Clubs », `competition`, « Club Robotique », `2027-02-06T09:00:00`, Hall principal, `capacite: 40`, `placesReservees: 40` (`// Complet`), `gratuit: false` (payant). | **L'événement complet** exigé par le cahier. |
| L42–L54 | **Événement 4** — id `4`, « Sortie Découverte Parc Ennahli », `sortie`, « Club Sport », `2027-02-14T08:30:00`, « Départ devant l'ISET », 35 places, 12 réservées, payant. | Une sortie. |
| L55–L67 | **Événement 5** — id `5`, « Atelier Design UI en CSS pur », `atelier`, « Club Informatique », `2027-02-22T14:00:00`, Salle C04, 20 places, 17 réservées (`// Plus que 3 places`), gratuit. | Déclenche « Plus que 3 places » du pipe `etatPlaces`. |
| L68–L80 | **Événement 6** — id `6`, « Conférence Pitch & Startup », `conference`, « Club Entrepreneuriat », `2027-03-04T15:00:00`, Amphithéâtre B, 80 places, 30 réservées, gratuit. | Deuxième conférence. |
| L81–L93 | **Événement 7** — id `7`, « Hackathon Web 24h », `competition`, « Club Informatique », `2027-03-19T18:00:00`, Espace Coworking, 50 places, 46 réservées (`// Plus que 4 places`), payant. | Déclenche « Plus que 4 places ». |
| L94–L106 | **Événement 8** — id `8`, « Sortie Visite Technopole », `sortie`, « Club Robotique », **`2026-11-15T09:00:00`** (`// Événement déjà passé`), Technopole El Ghazala, 30 places, 22 réservées, gratuit. | **L'événement terminé** exigé : il sera grisé avec la mention « Terminé ». |
| L107 | `];` | Fermeture du tableau. |

## 3.5 Services (`src/app/services/`)

> Un service est une classe qui détient la **logique et l'état partagé**. `@Injectable({ providedIn: 'root' })` signifie : « une seule instance pour toute l'application ». Les composants la reçoivent avec `inject(...)`, jamais avec `new`.

### `services/evenements.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Injectable` (décorateur de service) et `signal` (variable réactive). |
| L2 | Importe les types `Categorie` et `Evenement`. |
| L3 | Importe les 8 événements de départ. |
| L4 | Marque la classe comme injectable au niveau racine (singleton). |
| L5 | Déclaration de la classe `Evenements`. |
| L6 | `_evenements` : **signal privé** qui contient le tableau d'événements. Le `_` indique « ne pas toucher de l'extérieur ». |
| L7 | `readonly evenements = this._evenements.asReadonly()` : version **en lecture seule** exposée aux composants (ET-06) : ils peuvent lire `evenements.evenements()` mais pas `.set(...)`. |
| L8–L10 | `lister()` : renvoie le tableau actuel (méthode simple, peu utilisée car le template lit directement le signal). |
| L11–L13 | `trouver(id)` : `.find(e => e.id === id)` cherche l'événement dont l'id correspond ; renvoie `undefined` si absent (utilisé par `Detail`, `ReservationPage`, `MesReservations`). |
| L14 | `reserver(id, nbPlaces)` : met à jour le nombre de places réservées. `nbPlaces` peut être **négatif** lors d'une annulation. |
| L15–L24 | `_evenements.update(liste => liste.map(...))` : mise à jour **immuable** (ET-07). Pour chaque événement, si `e.id === id`, on crée une **copie** `{ ...e, placesReservees: ... }` avec le nouveau total ; sinon on garde `e` tel quel. `Math.max(0, ...)` empêche un nombre négatif de places réservées. |
| L26–L35 | `ajouter(donnees)` : méthode qui crée un événement ; le type de `donnees` liste tous les champs sauf `id` et `placesReservees` (gérés par le service). |
| L36 | Lit le tableau actuel. |
| L37–L40 | Calcule le nouvel identifiant : `Math.max(...ids) + 1`, ou `1` si la liste est vide. Cela garantit un id unique (ex. 9 après les 8 événements initiaux). |
| L41–L52 | Fabrique l'objet `nouvelEvenement` complet avec `placesReservees: 0`. |
| L53 | `_evenements.update(liste => [...liste, nouvelEvenement])` : ajout **immuable** (spread : nouveau tableau = ancien + nouvel élément). Comme c'est un signal, la liste s'affiche immédiatement (EF-08). |
| L54 | Renvoie `nouvelId` pour que le formulaire puisse rediriger vers `/evenements/9`. |
| L55–L56 | Fermetures. |

### `services/reservations.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Injectable`, `inject`, `signal`. |
| L2 | Importe le modèle `Reservation`. |
| L3 | Importe le service `Evenements` (pour mettre à jour les places). |
| L4 | Service singleton à la racine. |
| L5 | Classe `Reservations`. |
| L6 | `inject(Evenements)` : demande à Angular l'instance unique du service des événements. |
| L7 | Signal privé `_liste` contenant toutes les réservations (vide au départ). |
| L8 | Version en lecture seule `liste` (ET-06). |
| L9–L14 | Signature de `ajouter(evenementId, email, telephone, nbPlaces)`. |
| L15–L28 | `_liste.update(...)` : calcule un nouvel id (`max + 1`) puis renvoie un **nouveau tableau** `[...l, { … }]` contenant la réservation avec `dateReservation: new Date()` (date du jour). Aucun `push` (ET-07). |
| L29 | **Effet de bord important** : appelle `this.evenements.reserver(evenementId, nbPlaces)` pour augmenter `placesReservees` de l'événement. Ainsi les deux états restent synchronisés. |
| L30 | Fin de `ajouter`. |
| L31 | `annuler(id)` : supprime une réservation. |
| L32 | Cherche la réservation cible par id. |
| L33 | Si elle n'existe pas, ne fait rien (`return`). |
| L34 | Mise à jour **immuable** : `l.filter(r => r.id !== id)` garde toutes les réservations sauf celle-ci. |
| L35 | Libère les places : `evenements.reserver(cible.evenementId, -cible.nbPlaces)` (nombre négatif → `placesReservees` diminue). Le compteur de l'en-tête se recalcule tout seul grâce au signal (EF-07). |
| L37–L41 | `estReserve(evenementId, email)` : `.some(...)` renvoie `true` si **au moins une** réservation correspond à cet événement **et** cet email (sert au message « Vous êtes déjà inscrit »). |
| L42–L44 | `parEmail(email)` : `.filter(...)` renvoie uniquement les réservations de l'utilisateur connecté (utilisé par `MesReservations` **et** par le compteur de `EnTete`). |
| L45 | Fermeture. |

### `services/session.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Injectable` et `signal`. |
| L2 | Importe le modèle `Utilisateur`. |
| L3–L6 | Interface interne `CompteDemo` : associe un `Utilisateur` et son `motDePasse`. |
| L7–L24 | `COMPTES_DEMO` : les **deux comptes imposés par le cahier** : `etudiant@iset.tn` / `etudiant123` (nom « Amine Ben Ali », rôle `etudiant`) et `club@iset.tn` / `club123` (nom « Salma Trabelsi », rôle `organisateur`). Les mots de passe sont en clair car l'authentification est **simulée côté client** (aucun serveur, EF-05). |
| L25 | Service singleton à la racine. |
| L26 | Classe `Session`. |
| L27 | Signal privé `_utilisateur` : l'utilisateur connecté, ou `null` si déconnecté. |
| L28 | Exposition en lecture seule `utilisateur`. |
| L29 | Signal privé `_connecte` : booléen « suis-je connecté ? ». |
| L30 | Exposition en lecture seule `connecte`. |
| L31 | Signal privé `_role` : `'etudiant'`, `'organisateur'` ou `null`. |
| L32 | Exposition en lecture seule `role`. |
| L33 | `connecter(email, motDePasse)` renvoie un booléen (succès / échec). |
| L34–L36 | `.find(...)` cherche un compte dont l'email (après `trim()` pour enlever les espaces) **et** le mot de passe correspondent. |
| L37–L39 | Si aucun compte ne correspond → `false` (le formulaire affiche « Identifiants incorrects »). |
| L40–L42 | Sinon, on remplit les **trois signaux** (`_utilisateur`, `_connecte`, `_role`) : tous les composants qui les lisent (en-tête, guards) réagissent immédiatement. |
| L43 | Renvoie `true`. |
| L45–L49 | `deconnecter()` : remet les trois signaux à `null` / `false` / `null`. L'en-tête repasse automatiquement au lien « Connexion ». |
| L50 | Fermeture. |

## 3.6 Guards (`src/app/guards/`)

> Un guard est une fonction appelée par le Router **avant** d'afficher une page. `CanActivateFn` = « puis-je activer cette route ? ». Elle peut retourner `true` (accès autorisé) ou un `UrlTree` (adresse vers laquelle rediriger).

### `guards/auth-guard.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `inject` pour récupérer les services. |
| L2 | Importe le type `CanActivateFn` et la classe `Router`. |
| L3 | Importe `Session`. |
| L4 | Exporte `authGuard`, une fonction conforme à `CanActivateFn` ; `route` = la route demandée, `state` = l'état de navigation (contient `state.url`, l'URL complète demandée). |
| L5 | Récupère le service `Session` (l'état de connexion). |
| L6 | Récupère le service `Router` (pour construire une redirection). |
| L7–L9 | Si `session.connecte()` est `true`, on renvoie `true` : la navigation continue vers la page demandée. |
| L10–L12 | Sinon, `router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } })` fabrique l'adresse `/connexion?retour=%2Fevenements%2F1%2Freserver`. Le paramètre `retour` mémorise la page voulue pour qu'après connexion on y revienne (EF-05). |
| L13 | Fermeture. |

### `guards/organisateur-guard.ts`
| Ligne | Explication |
|---|---|
| L1–L3 | Mêmes imports que `auth-guard`. |
| L4 | Exporte `organisateurGuard` (`CanActivateFn`). |
| L5–L6 | Injecte `Session` et `Router`. |
| L7–L9 | Si `session.role() === 'organisateur'` → `true` : l'accès à `/organisateur/nouveau` est autorisé. |
| L10–L12 | Si l'utilisateur est connecté mais **étudiant** → redirection vers `/evenements` (EF-05 : « refuse l'accès à un étudiant et le renvoie vers la liste »). |
| L13–L15 | Sinon (visiteur non connecté) → redirection vers `/connexion?retour=/organisateur/nouveau`. Sur la route, `authGuard` s'exécute déjà avant, donc ce cas est une sécurité redondante si le guard était utilisé seul. |
| L16 | Fermeture. |

## 3.7 Pipes (`src/app/pipes/`)

> Un pipe transforme une valeur **dans le template** avec le symbole `|`. `@Pipe({ name: ..., standalone: true })` déclare son nom utilisable dans le HTML. Par défaut un pipe est **pur** : Angular ne le relance que quand ses entrées changent, et il ne doit pas modifier ses entrées (ET/EF-03).

### `pipes/etat-places.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Pipe` et l'interface `PipeTransform`. |
| L2 | Importe le modèle `Evenement`. |
| L3 | Déclare le pipe standalone nommé `etatPlaces` (utilisé comme `{{ evenement() | etatPlaces }}`). |
| L4 | La classe implémente `PipeTransform` (contrat avec une méthode `transform`). |
| L5 | `transform(e: Evenement, seuil: number = 5)` : reçoit un événement **et** un seuil optionnel qui vaut 5 par défaut (seuil paramétrable demandé par EF-03 ; on pourrait écrire `| etatPlaces:10`). |
| L6 | `restantes = capacite - placesReservees` : calcul du nombre de places libres. |
| L7 | Si `restantes <= 0` → `'Complet'`. |
| L8 | Si `restantes === 1` → `'Dernière place !'`. |
| L9 | Si `restantes <= seuil` (donc 2 à 5 par défaut) → `` `Plus que ${restantes} places` `` (ex. « Plus que 3 places »). |
| L10 | Sinon → `` `${restantes} places disponibles` ``. |
| L11–L12 | Fermetures. |

### `pipes/filtre-evenements.ts`
| Ligne | Explication |
|---|---|
| L1–L2 | Imports du pipe et du modèle. |
| L3 | Pipe standalone `filtreEvenements`. |
| L4 | Classe qui implémente `PipeTransform`. |
| L5–L9 | `transform(liste, recherche, categorie = 'toutes')` : prend le tableau, le texte cherché et la catégorie ; renvoie un `Evenement[]`. |
| L10 | `q = recherche.trim().toLowerCase()` : enlève les espaces autour et passe en minuscules → recherche **insensible à la casse** (EF-03). |
| L11 | `liste.filter(e => { … })` : crée un **nouveau tableau** contenant seulement les événements pour lesquels la condition est vraie (pipe pur, aucune modification de `liste`). |
| L12–L15 | `matchTexte` : vrai si la recherche est vide **ou** si `titre` **ou** `club` (en minuscules) contient `q`. |
| L16–L19 | `matchCategorie` : vrai si la catégorie est vide, `'toutes'`, ou égale à `e.categorie`. |
| L20 | Un événement est gardé seulement si **les deux** conditions sont vraies (`&&`) : on peut combiner recherche + filtre. |
| L21–L23 | Fermetures. |

### `pipes/tri-evenements.ts`
| Ligne | Explication |
|---|---|
| L1–L2 | Imports du pipe et du modèle. |
| L3 | `export type CritereTri = 'date-asc' \| 'date-desc' \| 'places'` : les 3 modes de tri autorisés (également utilisés par `liste.ts`). |
| L4 | Pipe standalone `triEvenements`. |
| L5 | Classe `PipeTransform`. |
| L6 | `transform(liste, critere = 'date-asc')`. |
| L7 | **`const copie = [...liste]`** : copie du tableau avant `sort()` car `sort()` modifie son tableau sur place ; sans cette copie, on violerait ET-07 et la pureté du pipe. |
| L8 | `copie.sort((a, b) => { … })` : le comparateur renvoie un nombre négatif si `a` avant `b`, positif si `b` avant `a`, 0 si égalité. |
| L9–L11 | `'date-asc'` : `a.date.getTime() - b.date.getTime()` → dates chronologiques (plus ancien d'abord). `getTime()` donne les millisecondes depuis 1970, donc on peut soustraire. |
| L12–L14 | `'date-desc'` : inverse la soustraction → plus récent d'abord. |
| L15–L17 | `'places'` : calcule les places restantes de `a` et `b`, puis `restantesB - restantesA` → **plus grand nombre de places disponibles en premier**. |
| L18–L21 | Fermetures. |

## 3.8 Validateurs (`src/app/validateurs/`)

> Un validateur est une fonction qui reçoit un `AbstractControl` (un champ de formulaire) et renvoie `null` si tout va bien, ou un objet d'erreur (ex. `{ nomComplet: true }`) si le champ est invalide. Les validateurs intégrés (`required`, `email`, `min`, `pattern`…) sont dans `Validators`.

### `validateurs/date-future.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `AbstractControl` (le champ) et `ValidationErrors` (type du résultat d'erreur). |
| L2–L4 | `dateFutureValidator(control)` : validateur **personnalisé** exigé par EF-08. Renvoie `ValidationErrors \| null`. |
| L5 | Si le champ est vide (`!control.value`), renvoie `null` : ne pas doubler l'erreur `required`, c'est `Validators.required` qui s'en charge. |
| L6 | Convertit la valeur (chaîne `datetime-local`) en objet `Date`. |
| L7 | Si la date n'est pas parsable (`isNaN(date.getTime())`), renvoie `null` (laisse les autres validateurs gérer). |
| L8 | Compare avec `Date.now()` (maintenant, en millisecondes) : date **strictement future** → `null` (valide), sinon → `{ dateFuture: true }` (erreur affichée « La date doit être dans le futur »). |

### `validateurs/nom-complet.ts`
| Ligne | Explication |
|---|---|
| L1 | Imports habituels. |
| L2–L4 | `nomCompletValidator(control)` : exige **au moins deux mots** (EF-06). |
| L5 | `String(control.value ?? '').trim()` : convertit en texte (ou chaîne vide si `null`/`undefined`) et retire les espaces de début/fin. |
| L6 | Si chaîne vide → `null` (laisse `Validators.required` afficher « obligatoire »). |
| L7 | `valeur.split(/\s+/)` découpe sur **un ou plusieurs espaces** ; `.filter(m => m.length > 0)` élimine les morceaux vides. |
| L8 | Au moins 2 mots → `null` (valide) ; sinon `{ nomComplet: true }`. Ex. « Salma Trabelsi » ✅, « Salma » ❌. |

### `validateurs/places-disponibles.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe aussi `ValidatorFn` (type d'une **fonction qui retourne un validateur**). |
| L2 | `placesDisponiblesValidator(placesRestantes: number): ValidatorFn` : c'est une **fabrique de validateur** : elle reçoit le nombre de places restantes et retourne le validateur qui « connaît » ce nombre (EF-06). |
| L3 | Le validateur retourné prend `control`. |
| L4 | Si le champ est vide → `null` (pas de doublon avec `required`). |
| L5 | Convertit la valeur en nombre (`Number(...)`). |
| L6 | Si ce n'est pas un nombre (`isNaN`) → `null`. |
| L7–L9 | Si `valeur <= placesRestantes` → `null` (valide) ; sinon `{ placesDisponibles: { max: placesRestantes } }`. Le champ `max` permet au template d'afficher « Seulement N place(s) restante(s) ». |

## 3.9 Composants réutilisables (`src/app/composants/`)

### `composants/badge-categorie/badge-categorie.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component` et `input` (API moderne des entrées). |
| L2 | Importe `UpperCasePipe` pour écrire la catégorie en MAJUSCULES. |
| L3 | Importe le type `Categorie`. |
| L4–L7 | Décorateur : sélecteur `<app-badge-categorie>`, standalone, importe `UpperCasePipe`. |
| L8 | Début du template intégré (backtick). |
| L9 | `@switch (categorie())` : choisit une branche selon la valeur de l'input (`categorie()` est une fonction car `input()` retourne un signal en lecture seule). Remplace `ngSwitch` (ET-03). |
| L10–L12 | `@case ('atelier')` : affiche un `<span>` avec les classes `badge atelier` (vert dans le CSS) et le texte en majuscules. |
| L13–L15 | `@case ('conference')` : classe `conference` (bleu). |
| L16–L18 | `@case ('competition')` : classe `competition` (rouge). |
| L19–L21 | `@case ('sortie')` : classe `sortie` (orange). |
| L22–L24 | `@default` : couleur neutre si valeur inattendue. |
| L25–L27 | Fermetures du `@switch`, du template et du décorateur. |
| L28–L29 | `export class BadgeCategorie` avec `categorie = input.required<Categorie>()` : **entrée obligatoire** fournie par le parent (EF-02 : couleur propre à chaque catégorie). |

### `composants/carte-evenement/carte-evenement.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `input`, `output`. |
| L2 | Importe `DatePipe` pour formater la date. |
| L3 | Importe `RouterLink` pour créer des liens vers les routes. |
| L4 | Importe `Evenement`. |
| L5 | Importe notre pipe `etatPlaces`. |
| L6 | Importe `BadgeCategorie`. |
| L7–L10 | Composant standalone `<app-carte-evenement>` qui importe tout ce qu'il utilise. |
| L11–L12 | Début du template ; `<article class="carte"` = carte cliquable. |
| L14 | `[class.passe]="estPasse()"` : **property binding de classe** : ajoute la classe CSS `passe` (grisé) si la date est passée (EF-02). |
| L15 | `[routerLink]="['/evenements', evenement().id]"` : un clic sur la carte mène à `/evenements/<id>` (ex. `/evenements/1`). |
| L17–L22 | En-tête de la carte : `<app-badge-categorie [categorie]="evenement().categorie" />` (parent → enfant), puis `@if (estPasse())` affiche `<span class="badge-termine">Terminé</span>`. |
| L23 | `{{ evenement().titre }}` : affiche le titre. |
| L24 | Club en gras. |
| L25 | `{{ evenement().date \| date:'EEE d MMM y, HH:mm' }}` : date formatée en français abrégé (« lun. 18 janv. 2027, 14:00 ») + `—` + lieu. |
| L26 | `evenement().gratuit ? 'Gratuit' : 'Payant'` : opérateur ternaire (si… sinon…). |
| L27 | `{{ evenement() \| etatPlaces }}` : disponibilité via notre pipe. |
| L28–L37 | Zone d'actions : lien « Voir le détail » + bouton « Ajouter aux favoris » / « Retirer des favoris » selon `estFavori()`. `(click)="onFavori($event)"` écoute le clic. |
| L38–L40 | Fermetures. |
| L41 | Classe `CarteEvenement`. |
| L42 | `evenement = input.required<Evenement>()` : l'événement à afficher, fourni par `Liste` (EF-02). |
| L43 | `estFavori = input<boolean>(false)` : entrée optionnelle qui dit si cet événement est déjà dans les favoris (pour le texte du bouton). |
| L44 | `favoriToggle = output<number>()` : **sortie** qui émet l'id de l'événement vers le parent (`Liste`) quand on clique (EF-02). |
| L45–L47 | `estPasse()` : `date.getTime() < Date.now()` → `true` si l'événement a déjà eu lieu. |
| L48–L51 | `onFavori(event)` : `event.stopPropagation()` **empêche le clic de remonter** jusqu'au `<article>` (sinon on serait redirigé vers le détail), puis `this.favoriToggle.emit(this.evenement().id)` prévient le parent. |

### `composants/en-tete/en-tete.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component` et `inject`. |
| L2 | Importe `RouterLink` et `RouterLinkActive` (met une classe CSS sur le lien de la page active). |
| L3–L4 | Importe les services `Session` et `Reservations`. |
| L5–L8 | Composant standalone `<app-en-tete>` qui importe les deux directives de lien. |
| L9–L11 | `<header class="en-tete">` + `<a class="marque" routerLink="/evenements">EventHub</a>` : le logo / nom de l'application (EF-01). |
| L12–L13 | `<nav>` + lien « Événements » avec `routerLinkActive="actif"` (classe `actif` ajoutée quand on est sur `/evenements`). |
| L14 | `@if (session.connecte())` : n'affiche les liens réservés aux connectés que si l'utilisateur est connecté. |
| L15–L17 | Lien « Mes réservations ({{ nbReservations() }}) » : le compteur se recalcule automatiquement quand le signal des réservations change (EF-01, EF-07). |
| L18–L22 | `@if (session.role() === 'organisateur')` : le lien « Nouvel événement » **n'apparaît que pour un organisateur** (EF-01). |
| L23–L24 | Fermetures du `@if` et de `<nav>`. |
| L25–L34 | Bloc « état de connexion » : si connecté, affiche `session.utilisateur()?.nom` (nom) + bouton « Déconnexion » qui appelle `session.deconnecter()` ; `@else` affiche le lien « Connexion ». `?.` = accès sécurisé si `utilisateur()` est `null`. |
| L35–L37 | Fermetures. |
| L38 | Classe `EnTete`. |
| L39 | `session = inject(Session)` : récupère le singleton de session. |
| L40 | `private reservations = inject(Reservations)` : idem pour les réservations (privé car utilisé seulement dans la classe). |
| L41–L45 | `nbReservations()` : prend l'email de l'utilisateur (`?? ''` = « ou chaîne vide »), renvoie 0 si personne n'est connecté, sinon `this.reservations.parEmail(email).length` (nombre de ses réservations). Comme `parEmail()` lit un signal, l'en-tête se met à jour **sans aucune communication directe** avec la page qui annule (EF-07). |

### `composants/pied-page/pied-page.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`. |
| L2–L6 | Composant standalone `<app-pied-page>` dont le template est une seule ligne : `<footer>© 2026 EventHub — Mini-projet Angular 22</footer>`. Chargé en `@defer (on viewport)` par `app.html` (EF-01). |

## 3.10 Pages (`src/app/pages/`)

### `pages/connexion/connexion.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component` et `inject`. |
| L2 | Importe `FormControl`, `FormGroup`, `ReactiveFormsModule` et `Validators` : les briques des **formulaires réactifs** (ET-08). |
| L3 | Importe `ActivatedRoute` (informations sur l'URL en cours) et `Router` (naviguer ailleurs). |
| L4 | Importe `Session`. |
| L5–L8 | Composant standalone `<app-connexion>` qui importe `ReactiveFormsModule`. |
| L10 | Titre « Connexion ». |
| L11 | `<form [formGroup]="form" (ngSubmit)="connecter()">` : relie le formulaire HTML au `FormGroup` TypeScript ; `(ngSubmit)` appelle `connecter()` à la soumission (entrée ou bouton). |
| L12–L15 | Label + `<input formControlName="email" type="email" />` : ce champ est piloté par le contrôle nommé `email` du `FormGroup`. |
| L16–L18 | `@if (form.controls.email.invalid && form.controls.email.touched)` : message d'erreur **uniquement si le champ est invalide ET a été touché** (EF-05). |
| L19–L25 | Idem pour `motDePasse` avec `type="password"` (points masqués) et son message d'erreur. |
| L26 | Bouton `type="submit"` « Se connecter ». |
| L27–L29 | `@if (erreur)` : affiche « Identifiants incorrects » si `session.connecter()` a échoué. |
| L30–L32 | Fermetures du formulaire, du template et du décorateur. |
| L33 | Classe `Connexion`. |
| L34–L36 | Injecte `Session`, `Router` et `ActivatedRoute`. |
| L37 | `erreur = false` : drapeau d'affichage du message « Identifiants incorrects ». |
| L38–L47 | Définition du `FormGroup` : deux `FormControl` avec `nonNullable: true` (leur valeur est toujours une chaîne, jamais `null`) et leurs validateurs : `email` → `required` + `email` ; `motDePasse` → `required`. |
| L48 | `connecter()` : méthode appelée à la soumission. |
| L49–L52 | Si le formulaire est invalide, `markAllAsTouched()` marque tous les champs comme « touchés » pour **afficher toutes les erreurs d'un coup**, puis on s'arrête (`return`). |
| L53 | `getRawValue()` récupère les valeurs des deux champs dans un objet `{ email, motDePasse }`. |
| L54 | Appelle `session.connecter(email, motDePasse)` et stocke le booléen `succes`. |
| L55–L58 | Si échec → `erreur = true` et on reste sur la page. |
| L59 | Succès → on efface l'erreur. |
| L60–L62 | Lit le paramètre d'URL `retour` (`this.route.snapshot.queryParamMap.get('retour')`) ; s'il n'existe pas (`??`), va à `/evenements`. `navigateByUrl(retour)` ramène sur la page initialement demandée (EF-05). |
| L63–L64 | Fermetures. |

### `pages/detail/detail.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `inject`, `input`. |
| L2 | Importe `DatePipe`. |
| L3 | Importe `RouterLink`. |
| L4–L9 | Importe `Evenement`, les services `Evenements`, `Reservations`, `Session`, le pipe `etatPlaces` et `BadgeCategorie`. |
| L10–L13 | Composant standalone `<app-detail>` qui importe tout ce dont son template a besoin. |
| L15 | `@if (evenement(); as e) { … } @else { … }` : si l'événement existe, on le stocke dans la variable locale `e` pour le reste du bloc ; sinon on affiche le message « introuvable ». |
| L16–L22 | Carte de détail : badge de catégorie `[categorie]="e.categorie"` + mention « Terminé » si `estPasse(e)`. |
| L23–L25 | Titre, club et description. |
| L26–L31 | Liste d'informations : date formatée en français, lieu, tarif (Gratuit/Payant), disponibilité via `etatPlaces`. |
| L32–L44 | **Barre de remplissage** (EF-04) : L34–L35 affichent « places réservées / capacité » ; L37–L42 le fond de barre et la barre colorée dont la largeur est `[style.width.%]="tauxRemplissage(e)"` (ex. 80 %) et qui passe en rouge (`[class.complete]`) si complet. |
| L45–L58 | Zone d'actions avec **3 cas** (EF-04) : |
| L46–L47 | 1) `@if (dejaInscrit(e.id))` → « Vous êtes déjà inscrit » (prioritaire). |
| L48–L51 | 2) `@else if (estPasse(e) \|\| e.placesReservees >= e.capacite)` → message « Événement terminé. » ou « Événement complet. » ; le bouton « Réserver » est donc masqué. |
| L52–L56 | 3) `@else` → lien « Réserver » vers `['/evenements', e.id, 'reserver']`. |
| L57 | Lien « Retour à la liste » toujours présent. |
| L60–L65 | `@else` (id inexistant) : « Événement introuvable » + lien de retour (EF-04). |
| L66–L67 | Fermetures. |
| L68 | Classe `Detail`. |
| L69 | `id = input.required<string>()` : **l'id vient de l'URL** `/evenements/:id` grâce à `withComponentInputBinding()` (EF-04). C'est une chaîne car les paramètres d'URL sont toujours des chaînes. |
| L70–L72 | Injecte `Evenements`, `Reservations`, `Session`. |
| L73–L75 | `evenement()` : convertit `id` en nombre (`Number(this.id())`) et cherche l'événement via `evenements.trouver(...)`. |
| L76–L78 | `estPasse(e)` : compare la date de l'événement à `Date.now()`. |
| L79–L83 | `dejaInscrit(evenementId)` : récupère l'email connecté (ou `''`), renvoie `false` si visiteur, sinon `reservations.estReserve(evenementId, email)`. |
| L84–L87 | `tauxRemplissage(e)` : évite la division par zéro (`capacite <= 0` → 0), calcule `placesReservees / capacite * 100`, arrondit et plafonne à 100 %. |
| L88 | Fermeture. |

### `pages/introuvable/introuvable.ts`
| Ligne | Explication |
|---|---|
| L1–L2 | Importe `@Component` et `RouterLink`. |
| L3–L6 | Composant standalone `<app-introuvable>` qui importe `RouterLink`. |
| L7–L12 | Template : `<h2>404 – Page introuvable</h2>` + lien « Retour à la liste » vers `/evenements` (EF-09). |
| L13–L14 | Fermetures, classe vide `Introuvable {}`. |

### `pages/liste/liste.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `inject`, `signal`. |
| L2 | Importe `FormsModule` : nécessaire pour `[(ngModel)]` sur la barre de recherche et les filtres (autorisé par ET-08). |
| L3–L6 | Importe `Evenements`, les pipes `FiltreEvenementsPipe`, `TriEvenementsPipe` + type `CritereTri`, et `CarteEvenement`. |
| L7–L10 | Composant standalone `<app-liste>` avec ses imports. |
| L12–L15 | En-tête de la page : titre « Liste des événements » + compteur « Favoris : {{ favoris().length }} » (EF-02). |
| L16–L34 | Barre de filtres : |
| L17–L21 | `<input>` de recherche avec **`[(ngModel)]="recherche"`** (two-way binding : taper met à jour la variable, qui relance le pipe). |
| L22–L28 | `<select [(ngModel)]="categorie">` avec « Toutes » + les 4 catégories. |
| L29–L33 | `<select [(ngModel)]="tri">` avec « Date croissante », « Date décroissante », « Places restantes ». |
| L35–L50 | **La liste des cartes** : |
| L36–L41 | `@for (e of evenements.evenements() \| filtreEvenements:recherche:categorie \| triEvenements:tri; track e.id)` : on lit le signal du service, on applique le pipe de filtre (avec `recherche` et `categorie`), puis le pipe de tri (avec `tri`) ; `track e.id` donne une clé stable à chaque carte (question de soutenance !). |
| L42–L46 | Pour chaque `e`, on affiche `<app-carte-evenement>` en lui passant `[evenement]="e"`, `[estFavori]="estFavori(e.id)"` et en écoutant `(favoriToggle)="basculerFavori($event)"`. |
| L47–L49 | `@empty` : message exact demandé « Aucun événement ne correspond à votre recherche » si le résultat filtré est vide (EF-02). |
| L51–L52 | Fermetures. |
| L53 | Classe `Liste`. |
| L54 | `evenements = inject(Evenements)` : le composant passe **par le service**, jamais par le tableau brut (ET-05). |
| L55–L57 | Variables simples pour les contrôles : `recherche = ''`, `categorie = 'toutes'`, `tri: CritereTri = 'date-asc'` (valeurs initiales des `<select>`). |
| L58 | `favoris = signal<number[]>([])` : signal local contenant les **ids** des événements favoris (état local à cette page, pas partagé). |
| L59–L61 | `estFavori(id)` : `.includes(id)` vérifie si l'id est dans le tableau. |
| L62–L66 | `basculerFavori(id)` : `this.favoris.update(liste => …)` met à jour le signal de façon **immuable** : si l'id est déjà présent, on le retire avec `filter` ; sinon on crée un nouveau tableau `[...liste, id]`. |
| L67 | Fermeture. |

### `pages/mes-reservations/mes-reservations.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `inject`. |
| L2 | Importe `DatePipe`. |
| L3 | Importe `RouterLink`. |
| L4–L7 | Importe `Evenement`, `Reservations`, `Evenements`, `Session`. |
| L8–L11 | Composant standalone `<app-mes-reservations>` qui importe `RouterLink` et `DatePipe`. |
| L13 | Titre « Mes réservations ». |
| L14 | `@for (r of mesReservations(); track r.id)` : parcourt les réservations de l'utilisateur avec un `track` sur l'id unique. |
| L15–L25 | Pour chaque réservation : titre de l'événement (L16), date de l'événement si trouvé (L17–L19), nombre de places (L20), date de réservation (L21), bouton « Annuler » qui appelle `annuler(r.id)` (L22–L24). |
| L26–L29 | `@empty` : message « Vous n'avez aucune réservation pour le moment. » + lien « Découvrir les événements ». |
| L30–L32 | Fermetures. |
| L32 | Classe `MesReservations`. |
| L33–L35 | Injecte `Reservations`, `Evenements`, `Session`. |
| L36–L39 | `mesReservations()` : récupère l'email connecté et renvoie `reservations.parEmail(email)` → **uniquement les réservations de l'utilisateur** (EF-07). |
| L40–L42 | `evenement(id)` : retrouve l'événement associé à une réservation (pour afficher sa date). |
| L43–L45 | `titreEvenement(id)` : renvoie son titre, ou `'Événement introuvable'` avec `??` si absent. |
| L46–L48 | `annuler(id)` : délègue au service `reservations.annuler(id)`, qui supprime la réservation **et** libère les places ; le compteur de l'en-tête réagit via le signal partagé. |
| L49 | Fermeture. |

### `pages/nouvel-evenement/nouvel-evenement.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `inject`. |
| L2 | Importe les briques des formulaires réactifs. |
| L3 | Importe `Router` pour la navigation programmatique après publication. |
| L4–L6 | Importe `Categorie`, `Evenements`, `dateFutureValidator`. |
| L7–L10 | Composant standalone `<app-nouvel-evenement>` avec `ReactiveFormsModule`. |
| L12 | Titre « Créer un nouvel événement ». |
| L13 | `<form [formGroup]="form" (ngSubmit)="soumettre()">`. |
| L14–L26 | Champ **Titre** + erreurs conditionnelles : `invalid && touched` puis `@if hasError('required')`, `@else if hasError('minlength')`, `@else if hasError('maxlength')`. On n'affiche que l'erreur correspondante. |
| L27–L37 | Champ **Description** (`<textarea rows="4">`) + erreurs `required` / `minlength` (20 caractères). |
| L38–L46 | Champ **Catégorie** (`<select>` avec les 4 options) ; pas d'erreur car une valeur par défaut est sélectionnée. |
| L47–L53 | Champ **Club** + message si `required`. |
| L54–L60 | Champ **Lieu** + message si `required`. |
| L61–L71 | Champ **Date et heure** (`type="datetime-local"`, sélecteur natif) + erreurs `required` / `dateFuture` (notre validateur personnalisé). |
| L72–L84 | Champ **Capacité** (`type="number" step="1"`, donc entiers) + erreurs `required` / `min` (< 5) / `pattern` (pas un entier). |
| L85–L88 | Case à cocher **Événement gratuit** (`formControlName="gratuit"`). |
| L89 | `<button type="submit" [disabled]="form.invalid">Publier</button>` : **désactivé tant que le formulaire est invalide** (EF-08). |
| L90–L92 | Fermetures. |
| L93 | Classe `NouvelEvenement`. |
| L94–L95 | Injecte `Evenements` et `Router`. |
| L96–L134 | Le `FormGroup` complet avec un `FormControl` par champ, tous `nonNullable: true` : |
| L97–L104 | `titre` : `''` + `required`, `minLength(5)`, `maxLength(60)`. |
| L105–L108 | `description` : `''` + `required`, `minLength(20)`. |
| L109–L112 | `categorie` : `'atelier'` par défaut, typé `Categorie`, + `required`. |
| L113–L116 | `club` : `''` + `required`. |
| L117–L120 | `lieu` : `''` + `required`. |
| L121–L124 | `date` : `''` + `required` + `dateFutureValidator` (EF-08). |
| L125–L132 | `capacite` : `10` par défaut + `required`, `min(5)`, `pattern(/^[0-9]+$/)` (chiffres uniquement → entier). |
| L133 | `gratuit` : `true` par défaut, pas de validateur. |
| L134 | Fermeture du `FormGroup`. |
| L135 | `soumettre()` : appelé au clic sur « Publier » (le bouton étant désactivé si invalide, le garde-fou ci-dessous est une double sécurité). |
| L136–L139 | Si invalide → `markAllAsTouched()` et `return`. |
| L140 | `getRawValue()` récupère toutes les valeurs. |
| L141–L150 | Appelle `evenements.ajouter({ … })` avec les valeurs **nettoyées** : `.trim()` retire les espaces autour du texte, `new Date(v.date)` convertit la chaîne `datetime-local` en objet `Date`, `Number(v.capacite)` convertit en nombre. Récupère le nouvel id dans `nouvelId`. |
| L151 | `this.router.navigate(['/evenements', nouvelId])` : **navigation programmatique** vers le détail du nouvel événement (EF-08). |
| L152–L153 | Fermetures. |

### `pages/reservation/reservation.ts`
| Ligne | Explication |
|---|---|
| L1 | Importe `@Component`, `OnInit`, `inject`, `input`. `OnInit` = « méthode exécutée à l'initialisation du composant ». |
| L2 | Importe les briques des formulaires réactifs. |
| L3 | Importe `RouterLink`. |
| L4–L9 | Importe `Evenement`, les 3 services et les 2 validateurs personnalisés. |
| L10–L13 | Composant standalone `<app-reservation>` avec `ReactiveFormsModule` et `RouterLink`. |
| L15 | `@if (evenement(); as e)` : si l'événement existe, on le nomme `e` ; sinon bloc « Événement introuvable ». |
| L16 | Titre « Réserver — <titre> ». |
| L17–L21 | `@if (confirme)` : après une réservation valide, affiche la confirmation et le lien « Mes réservations » (EF-06). |
| L22–L24 | `@else if (dejaInscrit(e.id))` : message « Vous êtes déjà inscrit » + lien vers « Mes réservations ». |
| L25–L29 | `@else if (estPasse(e) \|\| e.placesReservees >= e.capacite)` : message « terminé » ou « complet » + lien de retour. |
| L31–L33 | `@else` : affiche « Places restantes : capacité - placesReservees ». |
| L34 | `<form [formGroup]="form" (ngSubmit)="soumettre(e)">` : passe l'événement `e` à la méthode de soumission. |
| L35–L45 | Champ **Nom complet** + erreurs `required` / `nomComplet` (≥ 2 mots). |
| L46–L56 | Champ **Téléphone** (`type="tel"`) + erreurs `required` / `pattern` (8 chiffres). |
| L57–L74 | Champ **Nombre de places** + erreurs `required` / `min(1)` / `max(4)` / **`placesDisponibles`** : dans ce dernier cas, L70 affiche `getError('placesDisponibles')?.max`, c'est-à-dire le nombre de places restantes renvoyé par notre validateur. |
| L75–L81 | Case à cocher **Règlement du club** (`requiredTrue`) + message d'erreur. |
| L82 | Bouton « Confirmer la réservation ». |
| L85–L90 | Bloc `@else` : « Événement introuvable » + retour à la liste. |
| L91–L92 | Fermetures. |
| L93 | `export class ReservationPage implements OnInit` : la classe promet d'implémenter la méthode `ngOnInit`. |
| L94 | `id = input.required<string>()` : reçoit `:id` de l'URL via `withComponentInputBinding()`. |
| L95–L97 | Injecte `Evenements`, `Reservations`, `Session`. |
| L98 | `confirme = false` : permet de basculer l'affichage vers l'écran de confirmation. |
| L99–L116 | Le `FormGroup` de réservation (tous `nonNullable: true`) : |
| L100–L103 | `nomComplet` : **prérempli** avec `this.session.utilisateur()?.nom ?? ''` (EF-06) + `required` + `nomCompletValidator`. |
| L104–L107 | `telephone` : `''` + `required` + `pattern(/^[0-9]{8}$/)` = exactement 8 chiffres. |
| L108–L111 | `nbPlaces` : `1` par défaut + `required`, `min(1)`, `max(4)`. |
| L112–L115 | `reglement` : `false` + `requiredTrue` (doit être coché). |
| L116 | Fermeture du `FormGroup`. |
| L117–L126 | `ngOnInit()` : exécuté une fois au démarrage du composant. L118 récupère l'événement ; L120 calcule `restantes = Math.max(0, capacite - placesReservees)` ; L121–L123 **ajoute dynamiquement** le validateur personnalisé `placesDisponiblesValidator(restantes)` au champ `nbPlaces` ; L124 `updateValueAndValidity()` recalcule la validité du champ avec ce nouveau validateur. |
| L127–L129 | `evenement()` : `evenements.trouver(Number(this.id()))`. |
| L130–L132 | `estPasse(e)` : date < maintenant. |
| L133–L137 | `dejaInscrit(evenementId)` : vérifie via `reservations.estReserve(id, email)` si l'utilisateur a déjà réservé cet événement. |
| L138–L148 | `soumettre(e)` : L139–L142 si invalide → `markAllAsTouched()` et arrêt ; L143–L144 récupère l'email connecté (sécurité) ; L145 extrait `telephone` et `nbPlaces` ; L146 `reservations.ajouter(e.id, email, telephone, Number(nbPlaces))` enregistre la réservation **et** incrémente `placesReservees` ; L147 `confirme = true` affiche la confirmation. |
| L149 | Fermeture. |

## 3.11 Feuille de style globale (`src/styles.css`)

> Le CSS (Cascading Style Sheets) décrit **l'apparence** : couleurs, espacements, taille des textes, disposition des blocs. `rem` = unité relative à la taille de police de base (1 rem ≈ 16 px) ; `vh` = pourcentage de la hauteur de l'écran ; `#2563eb` = code couleur hexadécimal (bleu). Les règles sont **globales** : elles s'appliquent à toute l'application (ET-10 : pas de librairie UI externe).

### Lignes 1 à 101 — Styles de base
| Ligne | Explication |
|---|---|
| L1 | `*` : sélecteur universel, s'applique à **tous** les éléments. |
| L2 | `box-sizing: border-box` : la largeur déclarée inclut la bordure et le rembourrage (évite les éléments qui débordent). |
| L3 | Fin de la règle. |
| L5 | `body` : tout le contenu de la page. |
| L6 | `margin: 0` : supprime la marge par défaut du navigateur autour de la page. |
| L7 | `font-family` : police système (celles de l'OS, rapide et lisible). |
| L8 | `background-color: #f5f6fa` : fond gris très clair. |
| L9 | `color: #1e293b` : texte bleu-gris foncé. |
| L10 | `line-height: 1.5` : interligne aéré (1,5× la taille du texte). |
| L11 | Fin de `body`. |
| L13 | `a` : tous les liens. |
| L14 | `color: #2563eb` : bleu. |
| L15 | `text-decoration: none` : pas de soulignement par défaut. |
| L16 | Fin de `a`. |
| L18 | `a:hover` : état d'un lien quand la souris passe dessus. |
| L19 | `text-decoration: underline` : souligne au survol. |
| L20 | Fin. |
| L22–L23 | `button, .btn-lien` : les boutons et les liens habillés comme des boutons (classe `.btn-lien`). |
| L24 | `display: inline-block` : se place dans le flux du texte mais accepte une largeur/hauteur. |
| L25 | `cursor: pointer` : le curseur devient une main (signale que c'est cliquable). |
| L26 | `font-family: inherit` : hérite de la police de la page. |
| L27 | `font-size: 0.95rem` : texte légèrement plus petit que la base. |
| L28 | `padding: 0.5rem 1rem` : espace intérieur (0,5 rem haut/bas, 1 rem gauche/droite). |
| L29 | `border: 1px solid #2563eb` : bordure bleue de 1 pixel. |
| L30 | `background-color: #2563eb` : fond bleu. |
| L31 | `color: white` : texte blanc. |
| L32 | `border-radius: 4px` : coins légèrement arrondis. |
| L33 | `text-decoration: none` : pas de soulignement sur les liens-boutons. |
| L34 | Fin. |
| L36–L37 | `button:hover:not(:disabled), .btn-lien:hover` : survol d'un bouton **activé** (`:not(:disabled)` exclut les boutons désactivés). |
| L38 | `background-color: #1d4ed8` : bleu plus foncé pour montrer le survol. |
| L39 | `text-decoration: none` : pas de soulignement. |
| L40 | Fin. |
| L42 | `button:disabled` : bouton désactivé (ex. « Publier » quand le formulaire est invalide). |
| L43 | `opacity: 0.5` : semi-transparent, paraît « grisé ». |
| L44 | `cursor: not-allowed` : curseur « interdit ». |
| L45 | Fin. |
| L47 | `.btn-danger` : bouton de suppression/annulation. |
| L48 | `background-color: #dc2626` : rouge. |
| L49 | `border-color: #dc2626` : bordure rouge. |
| L50 | Fin. |
| L52 | `.btn-danger:hover:not(:disabled)` : survol du bouton rouge. |
| L53 | `background-color: #b91c1c` : rouge plus foncé. |
| L54 | Fin. |
| L56–L58 | `input, select, textarea` : tous les champs de saisie. |
| L59 | `font-family: inherit` : même police que la page. |
| L60 | `font-size: 0.95rem` : taille cohérente avec les boutons. |
| L61 | `padding: 0.45rem 0.65rem` : espace intérieur pour que le texte ne colle pas au bord. |
| L62 | `border: 1px solid #cbd5e1` : bordure gris clair. |
| L63 | `border-radius: 4px` : coins arrondis. |
| L64 | `width: 100%` : prend toute la largeur disponible. |
| L65 | `max-width: 420px` : mais jamais plus de 420 px (lisibilité). |
| L66 | `display: block` : un champ par ligne. |
| L67 | `margin-top: 0.25rem` : petit espace au-dessus (sous le label). |
| L68 | Fin. |
| L70 | `input[type='checkbox']` : uniquement les cases à cocher. |
| L71 | `width: auto` : taille naturelle de la case (pas 100 %). |
| L72 | `display: inline-block` : sur la même ligne que son texte. |
| L73 | `margin-top: 0` : pas de marge supérieure. |
| L74 | Fin. |
| L76–L78 | `input:focus, select:focus, textarea:focus` : champ actif (en cours de saisie). |
| L79 | `outline: 2px solid #2563eb` : contour bleu de 2 px (indique le focus, utile au clavier). |
| L80 | `outline-offset: 1px` : 1 px d'écart entre le champ et le contour. |
| L81 | Fin. |
| L83 | `label` : les libellés des champs. |
| L84 | `display: block` : au-dessus du champ. |
| L85 | `margin-top: 0.85rem` : espace entre deux champs. |
| L86 | `font-weight: 600` : un peu gras. |
| L87 | Fin. |
| L89 | `label.checkbox-label` : les labels qui contiennent une case à cocher. |
| L90 | `display: flex` : dispose la case et le texte côte à côte. |
| L91 | `align-items: center` : centrés verticalement. |
| L92 | `gap: 0.5rem` : espace entre la case et le texte. |
| L93 | `font-weight: 400` : texte normal (pas gras). |
| L94 | `margin-top: 1rem` : espace au-dessus. |
| L95 | Fin. |
| L97 | `.err` : les messages d'erreur des formulaires. |
| L98 | `color: #dc2626` : rouge. |
| L99 | `font-size: 0.875rem` : plus petit que le texte normal. |
| L100 | `margin: 0.25rem 0 0` : petit espace au-dessus, aucun en dessous. |
| L101 | Fin. |

### Lignes 103 à 210 — En-tête, pied de page et liste
| Ligne | Explication |
|---|---|
| L103 | Commentaire de section : « En-tête (EF-01) ». |
| L104 | `.en-tete` : la barre du haut. |
| L105 | `display: flex` : dispose les éléments sur une ligne. |
| L106 | `flex-wrap: wrap` : passe à la ligne sur petit écran au lieu de déborder. |
| L107 | `align-items: center` : centre verticalement. |
| L108 | `gap: 1rem` : espacement entre les blocs. |
| L109 | `padding: 0.85rem 1.5rem` : marges intérieures. |
| L110 | `background-color: #1e293b` : fond bleu-nuit. |
| L111 | `color: white` : texte blanc. |
| L112 | Fin. |
| L114 | `.en-tete .marque` : le nom « EventHub ». |
| L115 | `font-size: 1.25rem` : plus grand. |
| L116 | `font-weight: 700` : gras. |
| L117 | `color: white` : blanc. |
| L118 | `margin-right: 0.5rem` : espace à droite. |
| L119 | Fin. |
| L121 | `.en-tete .marque:hover` : survol du logo. |
| L122 | `text-decoration: none` : pas de soulignement. |
| L123 | Fin. |
| L125 | `.en-tete .nav` : le groupe de liens de navigation. |
| L126 | `display: flex` : en ligne. |
| L127 | `flex-wrap: wrap` : retour à la ligne si nécessaire. |
| L128 | `gap: 0.5rem` : petit espacement. |
| L129 | `align-items: center` : centré verticalement. |
| L130 | Fin. |
| L132 | `.en-tete a` : tous les liens de l'en-tête. |
| L133 | `color: #e2e8f0` : blanc-gris. |
| L134 | `padding: 0.4rem 0.75rem` : zone cliquable confortable. |
| L135 | `border-radius: 4px` : coins arrondis. |
| L136 | Fin. |
| L138 | `.en-tete a:hover` : survol d'un lien de l'en-tête. |
| L139 | `background-color: #334155` : léger surlignage gris-bleu. |
| L140 | `text-decoration: none` : pas de soulignement. |
| L141 | Fin. |
| L143 | `.en-tete a.actif` : lien de la page active (`routerLinkActive="actif"`). |
| L144 | `background-color: #2563eb` : fond bleu pour montrer où l'on est. |
| L145 | `color: white` : texte blanc. |
| L146 | Fin. |
| L148 | `.etat-session` : bloc « nom + Déconnexion » ou « Connexion ». |
| L149 | `margin-left: auto` : poussé tout à droite de la barre. |
| L150 | `display: flex` : éléments en ligne. |
| L151 | `align-items: center` : centrés verticalement. |
| L152 | `gap: 0.75rem` : espace entre nom et bouton. |
| L153 | Fin. |
| L155 | `.utilisateur-nom` : nom de l'utilisateur connecté. |
| L156 | `font-weight: 600` : en gras. |
| L157 | `color: #f8fafc` : blanc très clair. |
| L158 | Fin. |
| L160 | Commentaire « Pied de page (EF-01) ». |
| L161 | `app-pied-page footer` : le `<footer>` à l'intérieur du composant chargé en `@defer`. |
| L162 | `padding: 1rem 1.5rem` : marges intérieures. |
| L163 | `margin-top: 2rem` : espace au-dessus du pied de page. |
| L164 | `background-color: #1e293b` : même fond que l'en-tête. |
| L165 | `color: #cbd5e1` : texte gris clair. |
| L166 | `font-size: 0.875rem` : petit texte. |
| L167 | `text-align: center` : centré. |
| L168 | Fin. |
| L170 | Commentaire « Liste et filtres (EF-02, EF-03) ». |
| L171 | `.entete-liste` : titre + compteur de favoris. |
| L172 | `display: flex` : côte à côte. |
| L173 | `flex-wrap: wrap` : passe à la ligne sur mobile. |
| L174 | `justify-content: space-between` : titre à gauche, compteur à droite. |
| L175 | `align-items: center` : centrés verticalement. |
| L176 | `gap: 0.75rem` : espace minimal. |
| L177 | Fin. |
| L179 | `.entete-liste h2` : titre « Liste des événements ». |
| L180 | `margin: 0` : annule la marge par défaut des titres. |
| L181 | Fin. |
| L183 | `.compteur-favoris` : pastille « Favoris : N ». |
| L184 | `margin: 0` : pas de marge. |
| L185 | `font-weight: 600` : gras. |
| L186 | `background-color: #fef3c7` : fond jaune clair. |
| L187 | `color: #92400e` : texte brun/orangé foncé. |
| L188 | `padding: 0.35rem 0.75rem` : marges intérieures. |
| L189 | `border-radius: 4px` : coins arrondis. |
| L190 | Fin. |
| L192 | `.filtres` : la barre de recherche + les deux listes déroulantes. |
| L193 | `display: flex` : en ligne. |
| L194 | `flex-wrap: wrap` : retour à la ligne sur petit écran. |
| L195 | `gap: 0.75rem` : espacement. |
| L196 | `margin: 1rem 0 1.25rem` : espace au-dessus et en dessous. |
| L197 | Fin. |
| L199–L200 | `.filtres input, .filtres select` : les contrôles de filtre. |
| L201 | `width: auto` : largeur naturelle au lieu de 100 %. |
| L202 | `min-width: 200px` : au moins 200 px pour être facile à utiliser. |
| L203 | `margin-top: 0` : pas de marge au-dessus. |
| L204 | Fin. |
| L206 | `.grille-cartes` : conteneur de toutes les cartes. |
| L207 | `display: flex` : disposition souple. |
| L208 | `flex-direction: column` : les cartes **empilées verticalement**. |
| L209 | `gap: 1rem` : espace entre deux cartes. |
| L210 | Fin. |

### Lignes 212 à 314 — Cartes et badges
| Ligne | Explication |
|---|---|
| L212 | Commentaire « Carte événement (EF-02) ». |
| L213 | `.carte` : l'apparence d'une carte. |
| L214 | `background-color: white` : fond blanc qui ressort sur le gris de la page. |
| L215 | `border: 1px solid #e2e8f0` : bordure gris très clair. |
| L216 | `border-radius: 8px` : coins arrondis. |
| L217 | `padding: 1rem 1.25rem` : marges intérieures. |
| L218 | `cursor: pointer` : la carte entière est cliquable (main à la souris). |
| L219 | `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05)` : ombre très légère pour donner de la profondeur. |
| L220 | Fin. |
| L222 | `.carte:hover` : survol d'une carte. |
| L223 | `border-color: #94a3b8` : bordure qui fonce. |
| L224 | Fin. |
| L226 | `.carte.passe` : classe ajoutée par `[class.passe]="estPasse()"` pour un événement terminé. |
| L227 | `background-color: #e2e8f0` : fond grisé. |
| L228 | `color: #64748b` : texte gris atténué. |
| L229 | `opacity: 0.75` : légère transparence (« grisé » demandé par EF-02). |
| L230 | Fin. |
| L232 | `.carte-haut` : ligne contenant le badge de catégorie et « Terminé ». |
| L233 | `display: flex` : côte à côte. |
| L234 | `align-items: center` : centrés verticalement. |
| L235 | `gap: 0.5rem` : petit espace. |
| L236 | `margin-bottom: 0.5rem` : espace sous cette ligne. |
| L237 | Fin. |
| L239 | `.carte h3` : titre de l'événement dans la carte. |
| L240 | `margin: 0 0 0.25rem` : pas de marge au-dessus, 0,25 rem en dessous. |
| L241 | `font-size: 1.15rem` : un peu plus grand que le texte courant. |
| L242 | Fin. |
| L244 | `.carte p` : paragraphes de la carte. |
| L245 | `margin: 0.25rem 0` : petits espaces verticalement. |
| L246 | `font-size: 0.92rem` : texte légèrement réduit. |
| L247 | Fin. |
| L249 | `.carte .club` : nom du club. |
| L250 | `font-weight: 600` : en gras. |
| L251 | `color: #334155` : gris foncé. |
| L252 | Fin. |
| L254 | `.carte .tarif` : « Gratuit » / « Payant ». |
| L255 | `font-weight: 600` : en gras pour être repérable. |
| L256 | Fin. |
| L258 | `.carte-actions` : bas de carte (lien détail + bouton favori). |
| L259 | `display: flex` : côte à côte. |
| L260 | `flex-wrap: wrap` : passe à la ligne si besoin. |
| L261 | `justify-content: space-between` : éléments séparés aux deux extrémités. |
| L262 | `align-items: center` : centrés verticalement. |
| L263 | `gap: 0.75rem` : espace entre eux. |
| L264 | `margin-top: 0.75rem` : espace au-dessus. |
| L265 | Fin. |
| L267 | `.btn-favori` : bouton « Ajouter aux favoris », en style « contour bleu ». |
| L268 | `background-color: white` : fond blanc. |
| L269 | `color: #2563eb` : texte bleu. |
| L270 | `border-color: #2563eb` : bordure bleue. |
| L271 | `padding: 0.35rem 0.75rem` : bouton plus compact. |
| L272 | `font-size: 0.875rem` : texte plus petit. |
| L273 | Fin. |
| L275 | `.btn-favori:hover:not(:disabled)` : survol du bouton favori. |
| L276 | `background-color: #eff6ff` : bleu très pâle. |
| L277 | Fin. |
| L279 | Commentaire « Badges ». |
| L280 | `.badge` : base commune des pastilles de catégorie. |
| L281 | `display: inline-block` : s'insère dans le texte. |
| L282 | `padding: 0.15rem 0.55rem` : marges intérieures. |
| L283 | `border-radius: 4px` : coins arrondis. |
| L284 | `font-size: 0.75rem` : petit texte. |
| L285 | `font-weight: 700` : gras. |
| L286 | `letter-spacing: 0.05em` : lettres légèrement espacées. |
| L287 | `color: white` : texte blanc. |
| L288 | Fin. |
| L290 | `.badge.atelier` : couleur **verte** `#16a34a` pour les ateliers. |
| L291 | `background-color: #16a34a` : vert. |
| L292 | Fin. |
| L294 | `.badge.conference` : couleur **bleue** `#2563eb` pour les conférences. |
| L295 | `background-color: #2563eb` : bleu. |
| L296 | Fin. |
| L298 | `.badge.competition` : couleur **rouge** `#dc2626` pour les compétitions. |
| L299 | `background-color: #dc2626` : rouge. |
| L300 | Fin. |
| L302 | `.badge.sortie` : couleur **orange** `#d97706` pour les sorties. |
| L303 | `background-color: #d97706` : orange. |
| L304 | Fin. |
| L306 | `.badge-termine` : pastille « Terminé » sur les événements passés. |
| L307 | `display: inline-block` : en ligne. |
| L308 | `padding: 0.15rem 0.55rem` : marges intérieures. |
| L309 | `border-radius: 4px` : coins arrondis. |
| L310 | `font-size: 0.75rem` : petit texte. |
| L311 | `font-weight: 700` : gras. |
| L312 | `background-color: #475569` : gris foncé. |
| L313 | `color: white` : texte blanc. |
| L314 | Fin. |

### Lignes 316 à 416 — Page détail et formulaires
| Ligne | Explication |
|---|---|
| L316 | Commentaire « Page détail (EF-04) ». |
| L317 | `.detail` : la carte de détail. |
| L318 | `background-color: white` : fond blanc. |
| L319 | `border: 1px solid #e2e8f0` : bordure claire. |
| L320 | `border-radius: 8px` : coins arrondis. |
| L321 | `padding: 1.5rem` : marges intérieures plus généreuses. |
| L322 | Fin. |
| L324 | `.detail h2` : titre du détail. |
| L325 | `margin: 0.25rem 0` : petit espace autour. |
| L326 | Fin. |
| L328 | `.detail .club` : club sur la page détail. |
| L329 | `font-weight: 600` : gras. |
| L330 | `color: #475569` : gris. |
| L331 | `margin: 0 0 0.75rem` : espace en dessous. |
| L332 | Fin. |
| L334 | `.infos-detail` : la `<ul>` des informations. |
| L335 | `list-style: none` : retire les puces. |
| L336 | `padding: 0` : retire le retrait par défaut. |
| L337 | `margin: 1rem 0` : espace au-dessus et en dessous. |
| L338 | Fin. |
| L340 | `.infos-detail li` : chaque ligne d'information. |
| L341 | `margin: 0.35rem 0` : espace entre les lignes. |
| L342 | Fin. |
| L344 | `.remplissage` : zone de la barre de remplissage. |
| L345 | `margin: 1.25rem 0` : espace autour. |
| L346 | Fin. |
| L348 | `.remplissage-label` : « Places réservées » + « 24 / 25 ». |
| L349 | `display: flex` : côte à côte. |
| L350 | `justify-content: space-between` : un à gauche, l'autre à droite. |
| L351 | `font-size: 0.9rem` : texte légèrement réduit. |
| L352 | `font-weight: 600` : gras. |
| L353 | `margin-bottom: 0.35rem` : espace avant la barre. |
| L354 | Fin. |
| L356 | `.barre-fond` : le fond gris de la barre. |
| L357 | `width: 100%` : pleine largeur. |
| L358 | `height: 12px` : hauteur de 12 pixels. |
| L359 | `background-color: #e2e8f0` : gris clair (partie « vide »). |
| L360 | `border-radius: 6px` : extrémités arrondies. |
| L361 | `overflow: hidden` : coupe ce qui dépasse les coins arrondis. |
| L362 | Fin. |
| L364 | `.barre-valeur` : la portion colorée qui représente `tauxRemplissage(e)` %. |
| L365 | `height: 100%` : occupe toute la hauteur du fond. |
| L366 | `background-color: #2563eb` : bleu. |
| L367 | Fin. |
| L369 | `.barre-valeur.complete` : classe ajoutée quand la barre est à 100 %. |
| L370 | `background-color: #dc2626` : passe en rouge (événement complet). |
| L371 | Fin. |
| L373 | `.detail-actions` : bouton « Réserver » + lien retour. |
| L374 | `display: flex` : côte à côte. |
| L375 | `flex-wrap: wrap` : retour à la ligne sur mobile. |
| L376 | `align-items: center` : centrés verticalement. |
| L377 | `gap: 1rem` : espace. |
| L378 | `margin-top: 1.25rem` : espace au-dessus. |
| L379 | Fin. |
| L381 | `.deja-inscrit` : message vert « Vous êtes déjà inscrit ». |
| L382 | `color: #16a34a` : vert. |
| L383 | `font-weight: 700` : gras. |
| L384 | `margin: 0` : pas de marge. |
| L385 | Fin. |
| L387 | `.indisponible` : message rouge « Événement complet/terminé ». |
| L388 | `color: #dc2626` : rouge. |
| L389 | `font-weight: 700` : gras. |
| L390 | `margin: 0` : pas de marge. |
| L391 | Fin. |
| L393 | Commentaire « Formulaires (EF-05, EF-06, EF-08) ». |
| L394 | `form` : tous les formulaires (connexion, réservation, création). |
| L395 | `background-color: white` : fond blanc. |
| L396 | `padding: 1.5rem` : marges intérieures. |
| L397 | `border-radius: 8px` : coins arrondis. |
| L398 | `border: 1px solid #e2e8f0` : bordure claire. |
| L399 | `max-width: 520px` : largeur confortable pour lire un formulaire. |
| L400 | Fin. |
| L402 | `form button` : bouton de soumission dans un formulaire. |
| L403 | `margin-top: 1.25rem` : espace au-dessus du bouton. |
| L404 | Fin. |
| L406 | `.confirmation` : encadré vert après une réservation. |
| L407 | `background-color: #dcfce7` : vert très clair. |
| L408 | `border: 1px solid #86efac` : bordure verte. |
| L409 | `border-radius: 8px` : coins arrondis. |
| L410 | `padding: 1rem 1.25rem` : marges intérieures. |
| L411 | `max-width: 520px` : même largeur que les formulaires. |
| L412 | Fin. |
| L414 | `.info-restantes` : « Places restantes : N ». |
| L415 | `font-weight: 600` : gras pour attirer l'attention. |
| L416 | Fin. |

### Lignes 418 à 454 — Mes réservations et pages introuvables
| Ligne | Explication |
|---|---|
| L418 | Commentaire « Mes réservations (EF-07) ». |
| L419 | `.reservation-carte` : une carte par réservation. |
| L420 | `background-color: white` : fond blanc. |
| L421 | `border: 1px solid #e2e8f0` : bordure claire. |
| L422 | `border-radius: 8px` : coins arrondis. |
| L423 | `padding: 1rem 1.25rem` : marges intérieures. |
| L424 | `margin-bottom: 1rem` : espace entre deux réservations. |
| L425 | Fin. |
| L427 | `.reservation-carte h3` : titre de l'événement réservé. |
| L428 | `margin: 0 0 0.5rem` : espace en dessous. |
| L429 | Fin. |
| L431 | `.reservation-carte p` : lignes de détails (date, places, date de réservation). |
| L432 | `margin: 0.25rem 0` : petits espaces. |
| L433 | `color: #475569` : gris. |
| L434 | Fin. |
| L436 | `.reservation-carte button` : bouton « Annuler ». |
| L437 | `margin-top: 0.75rem` : espace au-dessus. |
| L438 | Fin. |
| L440 | `.vide` : message quand une liste est vide. |
| L441 | `color: #475569` : gris. |
| L442 | `font-style: italic` : italique. |
| L443 | Fin. |
| L445 | Commentaire « Pages introuvables (EF-04, EF-09) ». |
| L446 | `.introuvable` : bloc « 404 » ou « Événement introuvable ». |
| L447 | `text-align: center` : texte centré. |
| L448 | `padding: 3rem 1rem` : grand espace autour pour un rendu « page vide » propre. |
| L449 | Fin. |
| L451 | `.introuvable h2` : titre d'erreur. |
| L452 | `color: #dc2626` : rouge. |
| L453 | `margin-bottom: 1rem` : espace sous le titre. |
| L454 | Fin. |

## 3.12 `README.md` (documentation du livrable)

| Lignes | Explication |
|---|---|
| L1–L8 | Titre du projet + encart descriptif (mini-projet Angular 22, ISET Radès, année 2026–2027) avec **deux champs à remplacer** : `[Ton prénom et nom]` (L7) et `[URL de ton dépôt Git]` (L8). |
| L10–L19 | Section 1 : commandes de lancement (`cd eventhub`, `npm install`, `npm start` sur le port 4200, `npm run build`). |
| L21–L29 | Section 2 : tableau des **comptes de démonstration** et de leurs droits (plus le visiteur). |
| L31–L44 | Section 3 : tableau des **8 routes**, leur accès et leur mode de chargement (direct / lazy + guard). |
| L46–L60 | Section 4 : tableau de conformité **EF-01 à EF-09**, chacun détaillé et marqué « Réalisé » — exactement ce que demande le cahier (section 6.2). |
| L62–L63 | Section « Bonus (EF-10) » : indique qu'aucun bonus n'a été ajouté (choix assumé, mais 0 point bonus sur 2). |
| L65–L73 | Liste des contraintes techniques ET-01 à ET-11 respectées. |
| L75–L89 | Section 5 : arborescence du projet (`modeles/`, `donnees/`, `services/`, `guards/`, `validateurs/`, `pipes/`, `composants/`, `pages/`). |
| **Manquant** | Le cahier (section 6.2) demande aussi une rubrique **« difficultés rencontrées »** : à ajouter, même brièvement («En cas de blocage, documentez le problème dans le README : une limite expliquée vaut mieux qu'un bug caché»). |

---

# Conclusion rapide

- ✅ **Code : 100 % conforme aux exigences obligatoires** (EF-01 → EF-09, ET-01 → ET-11, 8 événements initiaux, 2 comptes de démo, 3 pipes, 3 validateurs, 2 guards, lazy loading, `@defer`, signals en lecture seule, mises à jour immuables).
- ✅ **Vérifié concrètement** : `npm run build` sans erreur + parcours navigateur complet sans erreur console.
- ⚠️ **Avant de rendre** : dépôt Git + tag `v1.0`, dossier `docs/` avec 4 captures, README à finaliser (auteur, URL, difficultés), corriger `app.spec.ts` et `src/index.html` (`lang="fr"`), et éventuellement ajouter 2 bonus pour viser 20/20.

