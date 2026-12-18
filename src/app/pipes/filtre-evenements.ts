import {Pipe,PipeTransform} from '@angular/core';
import {Evenement} from '../modeles/evenement';
@Pipe({name: 'filtreEvenements',standalone: true})
export class FiltreEvenementsPipe implements PipeTransform {
  transform(
    liste: Evenement[],
    recherche: string,
    categorie: string = 'toutes'
  ): Evenement[] {
    const q = recherche.trim().toLowerCase();
    return liste.filter(e=>{
      const matchTexte =
        q === '' ||
        e.titre.toLowerCase().includes(q) ||
        e.club.toLowerCase().includes(q);
      const matchCategorie =
        categorie === '' ||
        categorie === 'toutes' ||
        e.categorie === categorie;
      return matchTexte && matchCategorie;
    });
  }
}