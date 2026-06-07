// Store global de l'application d'inscription (pattern MobX : state + actions).
// Source de vérité de l'UI ; persiste en local (IndexedDB) et se synchronise
// avec Supabase quand l'étudiant est connecté.

import { makeAutoObservable, runInAction } from 'mobx';
import Localbase from 'localbase';
import { supabase } from '../../api/supabase.js';

// Base locale : permet de retrouver son dossier même hors-ligne.
const db = new Localbase('esiea_inscription');
db.config.debug = false;

class InscriptionStore {
  currentStep = 0; // 0 = écran de connexion, 1 à 6 = étapes du dossier
  user = null;     // compte Supabase connecté

  setUser(user) {
    this.user = user;
  }

  // Après connexion : on recharge le dossier local avant de choisir l'étape,
  // pour reprendre là où l'étudiant s'était arrêté.
  async seConnecter(user) {
    this.setUser(user);
    // Si le dossier local appartient à un autre compte, on repart de zéro
    // pour ne pas afficher les données/documents de l'étudiant précédent.
    await this._verifierProprietaire(user.id);
    await this._chargerDepuisIndexedDB();
    runInAction(() => {
      if (this.currentStep === 0) this.allerEtape(1);
    });
  }

  // Vide le dossier local (données + documents) s'il appartient à un autre user.
  async _verifierProprietaire(userId) {
    try {
      const data = await db.collection('inscription').doc('dossier').get();
      if (data && data.ownerId && data.ownerId !== userId) {
        await this._reinitialiserDossier();
      }
    } catch {
      // Pas de dossier local : rien à vérifier.
    }
  }

  // Remet le store et IndexedDB à l'état initial (nouveau dossier propre).
  async _reinitialiserDossier() {
    runInAction(() => {
      this.etudiant = {
        civilite: 'M.', prenom: '', nomUsage: '', nomNaissance: '',
        dateNaissance: '', communeNaissance: '', codePostalNaissance: '',
        nationalite: 'Française', numSecuSociale: '', conditionneVisa: false,
        participePaiement: true, campusFrance: false, telephoneMobile: '',
        telephoneFixe: '', emailPersonnel: '', emailEsiea: '', adresse: '',
        complementAdresse: '', codePostal: '', ville: '', pays: 'FR',
      };
      this.tuteurLegal = null;
      this.responsables = [];
      this.documentsMetadata = {
        etudiant: {
          photoIdentite: null, carteIdentiteRecto: null, carteIdentiteVerso: null,
          justificatifDomicile: null, attestationSecu: null, justificatifCrous: null,
        },
        responsable: {
          carteIdentiteRecto: null, carteIdentiteVerso: null, justificatifDomicile: null,
        },
      };
      this.bourse = { beneficieCrous: false, echelonCrous: '', montantCrous: 2000 };
      this.currentStep = 0;
    });
    try { await db.collection('inscription').doc('dossier').delete(); } catch { /* déjà vide */ }
    try { await db.collection('documents').delete(); } catch { /* déjà vide */ }
  }

  // Pousse le dossier vers la table partagée (la scolarité lira ces mêmes lignes).
  async _syncSupabase() {
    const e = this.etudiant;
    const emailKey = e.emailPersonnel || this.user?.email;
    if (!emailKey) return; // rien à envoyer tant qu'on n'a pas d'email

    const payload = {
      id:              this.user.id, // l'id du compte sert de clé du dossier
      email_personnel: emailKey,
      nom:             e.nomUsage,
      prenom:          e.prenom,
      date_naissance:  e.dateNaissance,
      lieu_naissance:  e.communeNaissance,
      telephone:       e.telephoneMobile,
      adresse:         e.adresse,
      code_postal:     e.codePostal,
      ville:           e.ville,
      pays:            e.pays,
      email_esiea:     e.emailEsiea,
      boursier_crous:  this.bourse.beneficieCrous,
      responsables:    this.responsables,
      etape:           this.currentStep,
      statut:          'en_attente', // c'est la scolarité qui validera ou refusera
    };

    await supabase.from('dossiers').upsert(payload, { onConflict: 'id' });
  }

  // Valeurs de départ du formulaire étudiant.
  etudiant = {
    civilite: 'M.',
    prenom: '',
    nomUsage: '',
    nomNaissance: '',
    dateNaissance: '',
    communeNaissance: '',
    codePostalNaissance: '',
    nationalite: 'Française',
    numSecuSociale: '',
    conditionneVisa: false,
    participePaiement: true,
    campusFrance: false,
    telephoneMobile: '',
    telephoneFixe: '',
    emailPersonnel: '',
    emailEsiea: '',
    adresse: '',
    complementAdresse: '',
    codePostal: '',
    ville: '',
    pays: 'FR',
  };

  tuteurLegal = null;
  responsables = [];

  // On ne garde ici que la fiche d'identité des documents ; le fichier lui-même
  // vit dans IndexedDB (et sur Supabase Storage).
  documentsMetadata = {
    etudiant: {
      photoIdentite: null,
      carteIdentiteRecto: null,
      carteIdentiteVerso: null,
      justificatifDomicile: null,
      attestationSecu: null,
      justificatifCrous: null,
    },
    responsable: {
      carteIdentiteRecto: null,
      carteIdentiteVerso: null,
      justificatifDomicile: null,
    },
  };

  bourse = {
    beneficieCrous: false,
    echelonCrous: '',
    montantCrous: 2000,
  };

  chatOuvert = false;
  chatMessages = [];
  chatInputMessage = '';
  _chatChannel = null;      // abonnement temps réel (hors MobX)
  _idsAffiches = new Set(); // évite d'afficher deux fois le même message

  // Brouillon utilisé par la modale d'ajout/édition d'un responsable.
  formResponsable = {
    civilite: 'Mme', prenom: '', nom: '', lienParente: 'Parent',
    profession: '', adresse: '', codePostal: '', ville: '', pays: 'FR',
    mobile: '', email: '',
  };

  modalOuverte = null;
  indexResponsableEdit = null;

  constructor() {
    makeAutoObservable(this, { _chatChannel: false, _idsAffiches: false });
    this._chargerDepuisIndexedDB();
  }

  // --- Navigation entre les étapes ---

  etapeSuivante() {
    if (this.currentStep < 6) { this.currentStep++; this._sauvegarder(); }
  }

  etapePrecedente() {
    if (this.currentStep > 1) { this.currentStep--; this._sauvegarder(); }
  }

  allerEtape(n) {
    runInAction(() => { this.currentStep = n; });
  }

  // --- Données étudiant ---

  setEtudiant(champ, valeur) { this.etudiant[champ] = valeur; }

  async sauvegarderEtudiant() {
    await this._sauvegarder();
    this.fermerModal();
  }

  // --- Tuteur légal (étudiant mineur) ---

  supprimerTuteur() { this.tuteurLegal = null; this._sauvegarder(); }

  sauvegarderTuteur(data) {
    this.tuteurLegal = { ...data };
    this.fermerModal();
    this._sauvegarder();
  }

  // --- Responsables financiers ---

  ajouterResponsable(r) {
    this.responsables.push({ ...r, id: Date.now() });
    this._sauvegarder();
  }

  modifierResponsable(index, r) {
    this.responsables[index] = { ...r };
    this._sauvegarder();
    this.fermerModal();
  }

  supprimerResponsable(index) {
    this.responsables.splice(index, 1);
    this._sauvegarder();
  }

  // --- Documents ---

  // Enregistre un document : fiche dans le store, fichier en local, puis copie
  // sur Supabase Storage. L'envoi distant ne bloque pas (l'app marche hors-ligne).
  async enregistrerDocument(cible, typeDoc, file) {
    const chemin = `${this._dossierId}/${cible}_${typeDoc}-${file.name}`;
    const metadata = {
      nom: file.name, taille: file.size,
      type: file.type, dateUpload: new Date().toISOString(),
      cheminStorage: chemin,
    };
    this.documentsMetadata[cible][typeDoc] = metadata;

    // Copie locale (toujours), pour l'offline.
    const contenu = await this._lireFichierEnBase64(file);
    await db.collection('documents').doc(`${cible}_${typeDoc}`).set({ metadata, contenu });
    await this._sauvegarder();

    // Copie distante (au mieux).
    try {
      const { error } = await supabase.storage
        .from('documents')
        .upload(chemin, file, { upsert: true, contentType: file.type });
      if (error) throw error;
    } catch {
      // Tant pis pour la copie distante : le fichier reste en local.
    }
  }

  async supprimerDocument(cible, typeDoc) {
    const meta = this.documentsMetadata[cible][typeDoc];
    this.documentsMetadata[cible][typeDoc] = null;
    try {
      await db.collection('documents').doc(`${cible}_${typeDoc}`).delete();
    } catch { /* déjà absent en local */ }
    await this._sauvegarder();

    // On retire aussi la copie distante si elle existe.
    if (meta?.cheminStorage) {
      try {
        await supabase.storage.from('documents').remove([meta.cheminStorage]);
      } catch { /* ignore */ }
    }
  }

  // --- Bourse ---

  setBourse(champ, valeur) { this.bourse[champ] = valeur; this._sauvegarder(); }

  // --- Chat temps réel avec l'administration ---

  async toggleChat() {
    this.chatOuvert = !this.chatOuvert;
    if (this.chatOuvert) {
      await this._chargerMessages();
      this._abonnerChat();
    } else {
      this._desabonnerChat();
    }
  }

  fermerChat() { this.chatOuvert = false; this._desabonnerChat(); }
  setChatInput(val) { this.chatInputMessage = val; }

  // Le fil de discussion est identifié par l'id du dossier.
  get _dossierId() { return this.user?.id || 'anonyme'; }

  // Charge l'historique, puis affiche un mot d'accueil si le fil est vide.
  async _chargerMessages() {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('dossier_id', this._dossierId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      runInAction(() => {
        this._idsAffiches = new Set((data || []).map(m => m.id));
        this.chatMessages = (data || []).map(m => ({
          role: m.role,
          message: m.message,
          time: this._heure(m.created_at),
        }));
      });
    } catch {
      // Supabase indisponible : on continue avec un fil vide.
    }
    runInAction(() => {
      if (this.chatMessages.length === 0) {
        this.chatMessages.push({
          role: 'admin',
          message: 'Bonjour ! Comment pouvons-nous vous aider concernant votre dossier de bourse ou réduction ?',
          time: this._heure(),
        });
      }
    });
  }

  // Écoute les nouveaux messages du dossier et les ajoute en direct.
  _abonnerChat() {
    if (this._chatChannel) return;
    const dossierId = this._dossierId;
    this._chatChannel = supabase
      .channel(`messages-etu-${dossierId}-${Date.now()}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          if (m.dossier_id !== dossierId) return; // pas notre fil
          if (this._idsAffiches.has(m.id)) return; // déjà affiché
          this._idsAffiches.add(m.id);
          runInAction(() => {
            this.chatMessages.push({ role: m.role, message: m.message, time: this._heure(m.created_at) });
          });
        })
      .subscribe();
  }

  _desabonnerChat() {
    if (this._chatChannel) {
      supabase.removeChannel(this._chatChannel);
      this._chatChannel = null;
    }
  }

  // Affiche tout de suite le message envoyé, puis l'enregistre.
  async envoyerMessage() {
    const texte = this.chatInputMessage.trim();
    if (!texte) return;
    this.chatInputMessage = '';

    runInAction(() => {
      this.chatMessages.push({ role: 'etudiant', message: texte, time: this._heure() });
    });

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({ dossier_id: this._dossierId, role: 'etudiant', message: texte })
        .select()
        .single();
      if (error) throw error;
      if (data?.id) this._idsAffiches.add(data.id); // ne pas le réafficher via le temps réel
    } catch {
      // Envoi distant raté : le message reste affiché localement.
    }
  }

  // --- Modale responsable ---

  setFormResponsable(champ, valeur) { this.formResponsable[champ] = valeur; }

  resetFormResponsable(data = null) {
    this.formResponsable = data ? { ...data } : {
      civilite: 'Mme', prenom: '', nom: '', lienParente: 'Parent',
      profession: '', adresse: '', codePostal: '', ville: '', pays: 'FR',
      mobile: '', email: '',
    };
  }

  ouvrirModal(type, index = null) {
    this.modalOuverte = type;
    this.indexResponsableEdit = index;
  }

  fermerModal() { this.modalOuverte = null; this.indexResponsableEdit = null; }

  // --- Persistance locale ---

  // Enregistre tout le dossier en local, puis le synchronise si l'on est connecté.
  // Le JSON.parse(JSON.stringify(...)) sert à retirer les proxys MobX avant stockage.
  async _sauvegarder() {
    const data = JSON.parse(JSON.stringify({
      id: 'dossier',
      ownerId: this.user?.id || null,
      currentStep: this.currentStep,
      etudiant: this.etudiant,
      tuteurLegal: this.tuteurLegal,
      responsables: this.responsables,
      documentsMetadata: this.documentsMetadata,
      bourse: this.bourse,
      updatedAt: new Date().toISOString(),
    }));

    try {
      await db.collection('inscription').add(data, 'dossier');
    } catch {
      await db.collection('inscription').doc('dossier').update(data);
    }

    if (this.user) await this._syncSupabase();
  }

  // Recharge le dossier sauvegardé (au démarrage ou après reconnexion).
  async _chargerDepuisIndexedDB() {
    try {
      const data = await db.collection('inscription').doc('dossier').get();
      if (data) {
        runInAction(() => {
          if (data.currentStep !== undefined) this.currentStep = data.currentStep;
          if (data.etudiant)          this.etudiant          = { ...this.etudiant, ...data.etudiant };
          if (data.tuteurLegal)       this.tuteurLegal       = data.tuteurLegal;
          if (data.responsables)      this.responsables      = data.responsables;
          if (data.documentsMetadata) this.documentsMetadata = data.documentsMetadata;
          if (data.bourse)            this.bourse            = { ...this.bourse, ...data.bourse };
        });
      }
    } catch {
      // Rien de sauvegardé encore : premier lancement.
    }
  }

  // Convertit un fichier en texte base64 (pour le ranger dans IndexedDB).
  _lireFichierEnBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Petit utilitaire : heure « HH:MM » pour les messages du chat.
  _heure(date) {
    return new Date(date || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  // Raccourci réservé aux tests E2E : simule une connexion sans passer par Supabase.
  __testLogin(step = 1) {
    runInAction(() => {
      this.user = { id: 'test-user', email: 'etudiant.test@esiea.fr' };
      this.currentStep = step;
    });
  }
}

export const store = new InscriptionStore();

// Accès au store depuis les tests automatisés.
if (typeof window !== 'undefined') {
  window.__store = store;
}
