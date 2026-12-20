import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
@Component({
  selector: 'app-introuvable',
  standalone: true,
  imports: [RouterLink],
  template:`
    <div class="introuvable">
      <h2>404 – Page introuvable</h2>
      <a class="btn-lien" routerLink="/evenements">Retour à la liste</a>
    </div>
  `,
})
export class Introuvable {}
