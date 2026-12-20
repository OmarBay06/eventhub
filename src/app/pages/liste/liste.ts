import {Component,inject,signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Evenements} from '../../services/evenements';
import {FiltreEvenementsPipe} from '../../pipes/filtre-evenements';
import {CritereTri,TriEvenementsPipe} from '../../pipes/tri-evenements';
import {CarteEvenement} from '../../composants/carte-evenement/carte-evenement';
@Component({
  selector: 'app-liste',
  standalone: true,
  imports: [FormsModule,FiltreEvenementsPipe,TriEvenementsPipe,CarteEvenement],
  template:`
    <div class="entete-liste">
      <h2>Liste des événements</h2>
      <p class="compteur-favoris">Favoris : {{ favoris().length }}</p>
    </div>
    <div class="filtres">
      <input
        type="text"
        [(ngModel)]="recherche"
        placeholder="Rechercher par titre ou club..."
      />
      <select [(ngModel)]="categorie">
        <option value="toutes">Toutes</option>
        <option value="atelier">Atelier</option>
        <option value="conference">Conférence</option>
        <option value="competition">Compétition</option>
        <option value="sortie">Sortie</option>
      </select>
      <select [(ngModel)]="tri">
        <option value="date-asc">Date croissante</option>
        <option value="date-desc">Date décroissante</option>
        <option value="places">Places restantes</option>
      </select>
    </div>
    <div class="grille-cartes">
      @for(
        e of evenements.evenements()
          | filtreEvenements:recherche:categorie
          | triEvenements:tri;
        track e.id
      ){
        <app-carte-evenement
          [evenement]="e"
          [estFavori]="estFavori(e.id)"
          (favoriToggle)="basculerFavori($event)"
        />
      } @empty{
        <p class="vide">Aucun événement ne correspond à votre recherche</p>
      }
    </div>
  `,
})
export class Liste {
  evenements = inject(Evenements);
  recherche = '';
  categorie = 'toutes';
  tri: CritereTri = 'date-asc';
  favoris = signal<number[]>([]);
  estFavori(id: number): boolean {
    return this.favoris().includes(id);
  }
  basculerFavori(id: number): void {
    this.favoris.update(liste=>
      liste.includes(id) ? liste.filter(item=>item !== id) : [...liste,id]
    );
  }
}
