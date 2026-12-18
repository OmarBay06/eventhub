import {AbstractControl,ValidationErrors,ValidatorFn} from '@angular/forms';
export function placesDisponiblesValidator(placesRestantes: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null=>{
    if(control.value === null || control.value === '') return null;
    const valeur = Number(control.value);
    if(isNaN(valeur)) return null;
    return valeur <= placesRestantes
      ? null
      : {placesDisponibles: {max: placesRestantes}};
  };
}
