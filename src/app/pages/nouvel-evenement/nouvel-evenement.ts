import {Component,inject} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {Categorie} from '../../modeles/evenement';
import {Evenements} from '../../services/evenements';
import {dateFutureValidator} from '../../validateurs/date-future';
@Component({
  selector: 'app-nouvel-evenement',
  standalone: true,
  imports: [ReactiveFormsModule],
  template:`
    <h2>Créer un nouvel événement</h2>
    <form [formGroup]="form" (ngSubmit)="soumettre()">
      <label>
        Titre (5 à 60 caractères)
        <input formControlName="titre" type="text" />
      </label>
      @if(form.controls.titre.invalid && form.controls.titre.touched){
        @if(form.controls.titre.hasError('required')){
          <p class="err">Le titre est obligatoire.</p>
        } @else if(form.controls.titre.hasError('minlength')){
          <p class="err">Le titre doit contenir au moins 5 caractères.</p>
        } @else if(form.controls.titre.hasError('maxlength')){
          <p class="err">Le titre ne doit pas dépasser 60 caractères.</p>
        }
      }
      <label>
        Description (20 caractères minimum)
        <textarea formControlName="description" rows="4"></textarea>
      </label>
      @if(form.controls.description.invalid && form.controls.description.touched){
        @if(form.controls.description.hasError('required')){
          <p class="err">La description est obligatoire.</p>
        } @else if(form.controls.description.hasError('minlength')){
          <p class="err">La description doit contenir au moins 20 caractères.</p>
        }
      }
      <label>
        Catégorie
        <select formControlName="categorie">
          <option value="atelier">Atelier</option>
          <option value="conference">Conférence</option>
          <option value="competition">Compétition</option>
          <option value="sortie">Sortie</option>
        </select>
      </label>
      <label>
        Club
        <input formControlName="club" type="text" />
      </label>
      @if(form.controls.club.invalid && form.controls.club.touched){
        <p class="err">Le nom du club est obligatoire.</p>
      }
      <label>
        Lieu
        <input formControlName="lieu" type="text" />
      </label>
      @if(form.controls.lieu.invalid && form.controls.lieu.touched){
        <p class="err">Le lieu est obligatoire.</p>
      }
      <label>
        Date et heure
        <input formControlName="date" type="datetime-local" />
      </label>
      @if(form.controls.date.invalid && form.controls.date.touched){
        @if(form.controls.date.hasError('required')){
          <p class="err">La date et l'heure sont obligatoires.</p>
        } @else if(form.controls.date.hasError('dateFuture')){
          <p class="err">La date doit être dans le futur.</p>
        }
      }
      <label>
        Capacité (nombre entier, minimum 5)
        <input formControlName="capacite" type="number" step="1" />
      </label>
      @if(form.controls.capacite.invalid && form.controls.capacite.touched){
        @if(form.controls.capacite.hasError('required')){
          <p class="err">La capacité est obligatoire.</p>
        } @else if(form.controls.capacite.hasError('min')){
          <p class="err">La capacité minimale est de 5 places.</p>
        } @else if(form.controls.capacite.hasError('pattern')){
          <p class="err">La capacité doit être un nombre entier.</p>
        }
      }
      <label class="checkbox-label">
        <input type="checkbox" formControlName="gratuit" />
        Événement gratuit
      </label>
      <button type="submit" [disabled]="form.invalid">Publier</button>
    </form>
  `,
})
export class NouvelEvenement {
  private evenements = inject(Evenements);
  private router = inject(Router);
  form = new FormGroup({
    titre: new FormControl('',{
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(60),
      ],
    }),
    description: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required,Validators.minLength(20)],
    }),
    categorie: new FormControl<Categorie>('atelier',{
      nonNullable: true,
      validators: [Validators.required],
    }),
    club: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required],
    }),
    lieu: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required],
    }),
    date: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required,dateFutureValidator],
    }),
    capacite: new FormControl(10,{
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(5),
        Validators.pattern(/^[0-9]+$/),
      ],
    }),
    gratuit: new FormControl(true,{nonNullable: true}),
  });
  soumettre(): void {
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const nouvelId = this.evenements.ajouter({
      titre: v.titre.trim(),
      description: v.description.trim(),
      categorie: v.categorie,
      club: v.club.trim(),
      lieu: v.lieu.trim(),
      date: new Date(v.date),
      capacite: Number(v.capacite),
      gratuit: v.gratuit,
    });
    this.router.navigate(['/evenements',nouvelId]);
  }
}
