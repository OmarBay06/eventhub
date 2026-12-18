import {AbstractControl,ValidationErrors} from '@angular/forms';
export function nomCompletValidator(control: AbstractControl): ValidationErrors | null {
  const valeur = String(control.value ?? '').trim();
  if(valeur === '') return null;
  const mots = valeur.split(/\s+/).filter(m=>m.length > 0);
  return mots.length >= 2 ? null : {nomComplet: true};
}
