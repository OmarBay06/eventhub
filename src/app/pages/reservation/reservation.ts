import {Component,OnInit,inject,input} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {Evenement} from '../../modeles/evenement';
import {Evenements} from '../../services/evenements';
import {Reservations} from '../../services/reservations';
import {Session} from '../../services/session';
import {nomCompletValidator} from '../../validateurs/nom-complet';
import {placesDisponiblesValidator} from '../../validateurs/places-disponibles';
@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [ReactiveFormsModule,RouterLink],
  template:`
    @if(evenement(); as e){
      <h2>Réserver — {{ e.titre }}</h2>
      @if(confirme){
        <div class="confirmation">
          <p>Votre réservation a bien été enregistrée.</p>
          <a class="btn-lien" routerLink="/mes-reservations">Mes réservations</a>
        </div>
      } @else if(dejaInscrit(e.id)){
        <p class="deja-inscrit">Vous êtes déjà inscrit</p>
        <a class="btn-lien" routerLink="/mes-reservations">Mes réservations</a>
      } @else if(estPasse(e) || e.placesReservees >= e.capacite){
        <p class="indisponible">
          {{ estPasse(e) ? 'Cet événement est terminé.' : 'Cet événement est complet.' }}
        </p>
        <a class="btn-lien" routerLink="/evenements">Retour à la liste</a>
      } @else{
        <p class="info-restantes">
          Places restantes : {{ e.capacite - e.placesReservees }}
        </p>
        <form [formGroup]="form" (ngSubmit)="soumettre(e)">
          <label>
            Nom complet
            <input formControlName="nomComplet" type="text" />
          </label>
          @if(form.controls.nomComplet.invalid && form.controls.nomComplet.touched){
            @if(form.controls.nomComplet.hasError('required')){
              <p class="err">Le nom complet est obligatoire.</p>
            } @else if(form.controls.nomComplet.hasError('nomComplet')){
              <p class="err">Veuillez saisir au moins deux mots (prénom et nom).</p>
            }
          }
          <label>
            Téléphone (8 chiffres)
            <input formControlName="telephone" type="tel" />
          </label>
          @if(form.controls.telephone.invalid && form.controls.telephone.touched){
            @if(form.controls.telephone.hasError('required')){
              <p class="err">Le numéro de téléphone est obligatoire.</p>
            } @else if(form.controls.telephone.hasError('pattern')){
              <p class="err">Le téléphone doit contenir exactement 8 chiffres.</p>
            }
          }
          <label>
            Nombre de places (1 à 4)
            <input formControlName="nbPlaces" type="number" />
          </label>
          @if(form.controls.nbPlaces.invalid && form.controls.nbPlaces.touched){
            @if(form.controls.nbPlaces.hasError('required')){
              <p class="err">Le nombre de places est obligatoire.</p>
            } @else if(form.controls.nbPlaces.hasError('min')){
              <p class="err">Minimum 1 place.</p>
            } @else if(form.controls.nbPlaces.hasError('max')){
              <p class="err">Maximum 4 places par réservation.</p>
            } @else if(form.controls.nbPlaces.hasError('placesDisponibles')){
              <p class="err">
                Seulement {{ form.controls.nbPlaces.getError('placesDisponibles')?.max }}
                place(s) restante(s).
              </p>
            }
          }
          <label class="checkbox-label">
            <input type="checkbox" formControlName="reglement" />
            J'accepte le règlement du club
          </label>
          @if(form.controls.reglement.invalid && form.controls.reglement.touched){
            <p class="err">Vous devez accepter le règlement du club.</p>
          }
          <button type="submit">Confirmer la réservation</button>
        </form>
      }
    } @else{
      <div class="introuvable">
        <h2>Événement introuvable</h2>
        <a class="btn-lien" routerLink="/evenements">Retour à la liste</a>
      </div>
    }
  `,
})
export class ReservationPage implements OnInit {
  id = input.required<string>();
  private evenements = inject(Evenements);
  private reservations = inject(Reservations);
  private session = inject(Session);
  confirme = false;
  form = new FormGroup({
    nomComplet: new FormControl(this.session.utilisateur()?.nom ?? '',{
      nonNullable: true,
      validators: [Validators.required,nomCompletValidator],
    }),
    telephone: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required,Validators.pattern(/^[0-9]{8}$/)],
    }),
    nbPlaces: new FormControl(1,{
      nonNullable: true,
      validators: [Validators.required,Validators.min(1),Validators.max(4)],
    }),
    reglement: new FormControl(false,{
      nonNullable: true,
      validators: [Validators.requiredTrue],
    }),
  });
  ngOnInit(): void {
    const e = this.evenement();
    if(e){
      const restantes = Math.max(0,e.capacite - e.placesReservees);
      this.form.controls.nbPlaces.addValidators(
        placesDisponiblesValidator(restantes)
      );
      this.form.controls.nbPlaces.updateValueAndValidity();
    }
  }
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
  soumettre(e: Evenement): void {
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return;
    }
    const email = this.session.utilisateur()?.email;
    if(!email) return;
    const {telephone,nbPlaces} = this.form.getRawValue();
    this.reservations.ajouter(e.id,email,telephone,Number(nbPlaces));
    this.confirme = true;
  }
}
