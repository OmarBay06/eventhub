import {Component,inject,input} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Evenement} from '../../modeles/evenement';
import {Evenements} from '../../services/evenements';
import {Reservations} from '../../services/reservations';
import {Session} from '../../services/session';
import {EtatPlacesPipe} from '../../pipes/etat-places';
import {BadgeCategorie} from '../../composants/badge-categorie/badge-categorie';
@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [RouterLink,DatePipe,EtatPlacesPipe,BadgeCategorie],
  template:`
    @if(evenement(); as e){
      <article class="detail">
        <div class="carte-haut">
          <app-badge-categorie [categorie]="e.categorie" />
          @if(estPasse(e)){
            <span class="badge-termine">Terminé</span>
          }
        </div>
        <h2>{{ e.titre }}</h2>
        <p class="club">{{ e.club }}</p>
        <p class="description">{{ e.description }}</p>
        <ul class="infos-detail">
          <li><strong>Date :</strong> {{ e.date | date:'EEE d MMM y, HH:mm' }}</li>
          <li><strong>Lieu :</strong> {{ e.lieu }}</li>
          <li><strong>Tarif :</strong> {{ e.gratuit ? 'Gratuit' : 'Payant' }}</li>
          <li><strong>Disponibilité :</strong> {{ e | etatPlaces }}</li>
        </ul>
        <div class="remplissage">
          <div class="remplissage-label">
            <span>Places réservées</span>
            <span>{{ e.placesReservees }} / {{ e.capacite }}</span>
          </div>
          <div class="barre-fond">
            <div
              class="barre-valeur"
              [class.complete]="e.placesReservees >= e.capacite"
              [style.width.%]="tauxRemplissage(e)"
            ></div>
          </div>
        </div>
        <div class="detail-actions">
          @if(dejaInscrit(e.id)){
            <p class="deja-inscrit">Vous êtes déjà inscrit</p>
          } @else if(estPasse(e) || e.placesReservees >= e.capacite){
            <p class="indisponible">
              {{ estPasse(e) ? 'Événement terminé.' : 'Événement complet.' }}
            </p>
          } @else{
            <a class="btn-lien" [routerLink]="['/evenements', e.id, 'reserver']">
              Réserver
            </a>
          }
          <a class="lien-retour" routerLink="/evenements">Retour à la liste</a>
        </div>
      </article>
    } @else{
      <div class="introuvable">
        <h2>Événement introuvable</h2>
        <a class="btn-lien" routerLink="/evenements">Retour à la liste</a>
      </div>
    }
  `,
})
export class Detail {
  id = input.required<string>();
  evenements = inject(Evenements);
  reservations = inject(Reservations);
  session = inject(Session);
  evenement(): Evenement | undefined {
    return this.evenements.trouver(Number(this.id()));
  }
  estPasse(e: Evenement): boolean {
    return e.date.getTime() < Date.now();
  }
  dejaInscrit(evenementId: number): boolean {
    const email = this.session.utilisateur()?.email ?? '';
    if(email === '') return false;
    return this.reservations.estReserve(evenementId,email);
  }
  tauxRemplissage(e: Evenement): number {
    if(e.capacite <= 0) return 0;
    return Math.min(100,Math.round((e.placesReservees / e.capacite) * 100));
  }
}
