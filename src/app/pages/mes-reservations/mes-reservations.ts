import {Component,inject} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Evenement} from '../../modeles/evenement';
import {Reservations} from '../../services/reservations';
import {Evenements} from '../../services/evenements';
import {Session} from '../../services/session';
@Component({
  selector: 'app-mes-reservations',
  standalone: true,
  imports: [RouterLink,DatePipe],
  template:`
    <h2>Mes réservations</h2>
    @for(r of mesReservations();track r.id){
      <article class="reservation-carte">
        <h3>{{ titreEvenement(r.evenementId) }}</h3>
        @if(evenement(r.evenementId); as e){
          <p><strong>Date de l'événement :</strong> {{ e.date | date:'EEE d MMM y, HH:mm' }}</p>
        }
        <p><strong>Nombre de places :</strong> {{ r.nbPlaces }}</p>
        <p><strong>Réservé le :</strong> {{ r.dateReservation | date:'EEE d MMM y, HH:mm' }}</p>
        <button type="button" class="btn-danger" (click)="annuler(r.id)">
          Annuler
        </button>
      </article>
    } @empty{
      <p class="vide">Vous n'avez aucune réservation pour le moment.</p>
      <a class="btn-lien" routerLink="/evenements">Découvrir les événements</a>
    }
  `,
})
export class MesReservations {
  private reservations = inject(Reservations);
  private evenements = inject(Evenements);
  private session = inject(Session);
  mesReservations(){
    const email = this.session.utilisateur()?.email ?? '';
    return this.reservations.parEmail(email);
  }
  evenement(id: number): Evenement | undefined {
    return this.evenements.trouver(id);
  }
  titreEvenement(id: number): string {
    return this.evenements.trouver(id)?.titre ?? 'Événement introuvable';
  }
  annuler(id: number): void {
    this.reservations.annuler(id);
  }
}
