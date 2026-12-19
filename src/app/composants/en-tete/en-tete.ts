import {Component,inject} from '@angular/core';
import {RouterLink,RouterLinkActive} from '@angular/router';
import {Session} from '../../services/session';
import {Reservations} from '../../services/reservations';
@Component({
  selector: 'app-en-tete',
  standalone: true,
  imports: [RouterLink,RouterLinkActive],
  template:`
    <header class="en-tete">
      <a class="marque" routerLink="/evenements">EventHub</a>
      <nav class="nav">
        <a routerLink="/evenements" routerLinkActive="actif">Événements</a>
        @if(session.connecte()){
          <a routerLink="/mes-reservations" routerLinkActive="actif">
            Mes réservations ({{ nbReservations() }})
          </a>
          @if(session.role() === 'organisateur'){
            <a routerLink="/organisateur/nouveau" routerLinkActive="actif">
              Nouvel événement
            </a>
          }
        }
      </nav>
      <div class="etat-session">
        @if(session.connecte()){
          <span class="utilisateur-nom">{{ session.utilisateur()?.nom }}</span>
          <button type="button" (click)="session.deconnecter()">
            Déconnexion
          </button>
        } @else{
          <a routerLink="/connexion" routerLinkActive="actif">Connexion</a>
        }
      </div>
    </header>
  `,
})
export class EnTete {
  session = inject(Session);
  private reservations = inject(Reservations);
  nbReservations(): number {
    const email = this.session.utilisateur()?.email ?? '';
    if(email === '') return 0;
    return this.reservations.parEmail(email).length;
  }
}
