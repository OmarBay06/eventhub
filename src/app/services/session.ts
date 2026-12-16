import {Injectable,signal} from '@angular/core';
import {Utilisateur} from '../modeles/utilisateur';
interface CompteDemo {
  utilisateur: Utilisateur;
  motDePasse: string;
}
const COMPTES_DEMO: CompteDemo[] = [
  {
    utilisateur: {
      email: 'etudiant@iset.tn',
      nom: 'Omar Bayar',
      role: 'etudiant',
    },
    motDePasse: 'etudiant123',
  },
  {
    utilisateur: {
      email: 'club@iset.tn',
      nom: 'Ghayth Mnassri',
      role: 'organisateur',
    },
    motDePasse: 'club123',
  },
];
@Injectable({providedIn: 'root'})
export class Session {
  private _utilisateur = signal<Utilisateur | null>(null);
  readonly utilisateur = this._utilisateur.asReadonly();
  private _connecte = signal(false);
  readonly connecte = this._connecte.asReadonly();
  private _role = signal<'etudiant' | 'organisateur' | null>(null);
  readonly role = this._role.asReadonly();
  connecter(email: string,motDePasse: string): boolean {
    const compte = COMPTES_DEMO.find(
      c=>c.utilisateur.email === email.trim() && c.motDePasse === motDePasse
    );
    if(!compte){
      return false;
    }
    this._utilisateur.set(compte.utilisateur);
    this._connecte.set(true);
    this._role.set(compte.utilisateur.role);
    return true;
  }
  deconnecter(): void {
    this._utilisateur.set(null);
    this._connecte.set(false);
    this._role.set(null);
  }
}
