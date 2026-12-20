import {Component,inject} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {ActivatedRoute,Router} from '@angular/router';
import {Session} from '../../services/session';
@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [ReactiveFormsModule],
  template:`
    <h2>Connexion</h2>
    <form [formGroup]="form" (ngSubmit)="connecter()">
      <label>
        Email
        <input formControlName="email" type="email" />
      </label>
      @if(form.controls.email.invalid && form.controls.email.touched){
        <p class="err">Veuillez saisir une adresse e-mail valide.</p>
      }
      <label>
        Mot de passe
        <input formControlName="motDePasse" type="password" />
      </label>
      @if(form.controls.motDePasse.invalid && form.controls.motDePasse.touched){
        <p class="err">Le mot de passe est obligatoire.</p>
      }
      <button type="submit">Se connecter</button>
      @if(erreur){
        <p class="err">Identifiants incorrects.</p>
      }
    </form>
  `,
})
export class Connexion {
  private session = inject(Session);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  erreur = false;
  form = new FormGroup({
    email: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required,Validators.email],
    }),
    motDePasse: new FormControl('',{
      nonNullable: true,
      validators: [Validators.required],
    }),
  });
  connecter(): void {
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return;
    }
    const {email,motDePasse} = this.form.getRawValue();
    const succes = this.session.connecter(email,motDePasse);
    if(!succes){
      this.erreur = true;
      return;
    }
    this.erreur = false;
    const retour =
      this.route.snapshot.queryParamMap.get('retour') ?? '/evenements';
    this.router.navigateByUrl(retour);
  }
}
