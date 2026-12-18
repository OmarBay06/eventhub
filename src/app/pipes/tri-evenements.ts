import {Pipe,PipeTransform} from '@angular/core';
import {Evenement} from '../modeles/evenement';
export type CritereTri = 'date-asc' | 'date-desc' | 'places';
@Pipe({name: 'triEvenements',standalone: true})
export class TriEvenementsPipe implements PipeTransform {
  transform(liste: Evenement[],critere: CritereTri = 'date-asc'): Evenement[] {
    const copie = [...liste];
    copie.sort((a,b)=>{
      if(critere === 'date-asc'){
        return a.date.getTime() - b.date.getTime();
      }
      if(critere === 'date-desc'){
        return b.date.getTime() - a.date.getTime();
      }
      const restantesA = a.capacite - a.placesReservees;
      const restantesB = b.capacite - b.placesReservees;
      return restantesB - restantesA;
    });
    return copie;
  }
}
