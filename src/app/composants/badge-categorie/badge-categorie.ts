import {Component,input} from '@angular/core';
import {UpperCasePipe} from '@angular/common';
import {Categorie} from '../../modeles/evenement';
@Component({
  selector: 'app-badge-categorie',
  standalone: true,
  imports: [UpperCasePipe],
  template:`
    @switch(categorie()){
      @case('atelier'){
        <span class="badge atelier">{{ categorie() | uppercase }}</span>
      }
      @case('conference'){
        <span class="badge conference">{{ categorie() | uppercase }}</span>
      }
      @case('competition'){
        <span class="badge competition">{{ categorie() | uppercase }}</span>
      }
      @case('sortie'){
        <span class="badge sortie">{{ categorie() | uppercase }}</span>
      }
      @default{
        <span class="badge">{{ categorie() | uppercase }}</span>
      }
    }
  `,
})
export class BadgeCategorie {
  categorie = input.required<Categorie>();
}
