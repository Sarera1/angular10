import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class TaskFormValidator {
  static forbiddenWordsValidator(forbiddenWords: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const found = forbiddenWords.find(word =>
        control.value.toLowerCase().includes(word.toLowerCase())
      );
      return found ? { forbiddenWord: { word: found } } : null;
    };
  }

  static dateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const date = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today ? null : { pastDate: true };
  }
}
