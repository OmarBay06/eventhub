import {Component,input,output} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Evenement} from '../../modeles/evenement';
import {EtatPlacesPipe} from '../../pipes/etat-places';
import {BadgeCategorie} from '../badge-categorie/badge-categorie';
@Component({
  selector: 'app-carte-evenement',
  standalone: true,
  imports: [RouterLink,DatePipe,EtatPlacesPipe,BadgeCategorie],
  template:`
    <article
      class="carte"
      [class.passe]="estPasse()"
      [routerLink]="['/evenements', evenement().id]"
    >
      <div class="carte-haut">
        <app-badge-categorie [categorie]="evenement().categorie" />
        @if(estPasse()){
          <span class="badge-termine">Terminé</span>
        }
      </div>
      <h3>{{ evenement().titre }}</h3>
      <p class="club">{{ evenement().club }}</p>
      <p>{{ evenement().date | date:'EEE d MMM y, HH:mm' }} — {{ evenement().lieu }}</p>
      <p class="tarif">{{ evenement().gratuit ? 'Gratuit' : 'Payant' }}</p>
      <p class="places">{{ evenement() | etatPlaces }}</p>
      <div class="carte-actions">
        <a [routerLink]="['/evenements', evenement().id]">Voir le détail</a>
        <button
          type="button"
          class="btn-favori"
          (click)="onFavori($event)"
        >
          {{ estFavori() ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
        </button>
      </div>
    </article>
  `,
})
export class CarteEvenement {
  evenement = input.required<Evenement>();
  estFavori = input<boolean>(false);
  favoriToggle = output<number>();
  estPasse(): boolean {
    return this.evenement().date.getTime() < Date.now();
  }
  onFavori(event: Event): void {
    event.stopPropagation();
    this.favoriToggle.emit(this.evenement().id);
  }
}
