import {Injectable,signal} from '@angular/core';
import {Categorie,Evenement} from '../modeles/evenement';
import {EVENEMENTS_INITIAUX} from '../donnees/evenements';
@Injectable({providedIn: 'root'})
export class Evenements {
  private _evenements = signal<Evenement[]>(EVENEMENTS_INITIAUX);
  readonly evenements = this._evenements.asReadonly();
  lister(): Evenement[] {
    return this._evenements();
  }
  trouver(id: number): Evenement | undefined {
    return this._evenements().find(e=>e.id === id);
  }
  reserver(id: number,nbPlaces: number): void {
    this._evenements.update(liste=>
      liste.map(e=>
        e.id === id
          ? {
              ...e,
              placesReservees: Math.max(0,e.placesReservees + nbPlaces),
            }
          : e
      )
    );
  }
  ajouter(donnees: {
    titre: string;
    description: string;
    categorie: Categorie;
    club: string;
    date: Date;
    lieu: string;
    capacite: number;
    gratuit: boolean;
  }): number {
    const listeActuelle = this._evenements();
    const nouvelId =
      listeActuelle.length > 0
        ? Math.max(...listeActuelle.map(e=>e.id)) + 1
        : 1;
    const nouvelEvenement: Evenement = {
      id: nouvelId,
      titre: donnees.titre,
      description: donnees.description,
      categorie: donnees.categorie,
      club: donnees.club,
      date: donnees.date,
      lieu: donnees.lieu,
      capacite: donnees.capacite,
      placesReservees: 0,
      gratuit: donnees.gratuit,
    };
    this._evenements.update(liste=>[...liste,nouvelEvenement]);
    return nouvelId;
  }
}