import {AbstractControl,ValidationErrors} from '@angular/forms';
export function dateFutureValidator(
  control: AbstractControl
): ValidationErrors | null {
  if(!control.value) return null;
  const date = new Date(control.value);
  if(isNaN(date.getTime())) return null;
  return date.getTime() > Date.now() ? null : {dateFuture: true};
}
