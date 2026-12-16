import {Injectable,inject,signal} from '@angular/core';
import {Reservation} from '../modeles/reservation';
import {Evenements} from './evenements';
@Injectable({providedIn: 'root'})
export class Reservations {
  private evenements = inject(Evenements);
  private _liste = signal<Reservation[]>([]);
  readonly liste = this._liste.asReadonly();
  ajouter(
    evenementId: number,
    email: string,
    telephone: string,
    nbPlaces: number
  ): void {
    this._liste.update(l=>{
      const nouvelId = l.length > 0 ? Math.max(...l.map(r=>r.id)) + 1 : 1;
      return [
        ...l,
        {
          id: nouvelId,
          evenementId,
          email,
          nbPlaces,
          telephone,
          dateReservation: new Date(),
        },
      ];
    });
    this.evenements.reserver(evenementId,nbPlaces);
  }
  annuler(id: number): void {
    const cible = this._liste().find(r=>r.id === id);
    if(!cible) return;
    this._liste.update(l=>l.filter(r=>r.id !== id));
    this.evenements.reserver(cible.evenementId,-cible.nbPlaces);
  }
  estReserve(evenementId: number,email: string): boolean {
    return this._liste().some(
      r=>r.evenementId === evenementId && r.email === email
    );
  }
  parEmail(email: string): Reservation[] {
    return this._liste().filter(r=>r.email === email);
  }
}
