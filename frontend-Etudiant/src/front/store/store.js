import { makeAutoObservable, runInAction } from 'mobx';
import Localbase from 'localbase';
import { supabase } from '../../api/supabase.js';

const db = new Localbase('esiea_inscription');
db.config.debug = false;

class InscriptionStore {
  currentStep = 0; // 0 = login, 1-6 = étapes dossier
  user = null;

  setUser(user) {
    this.user = user;
  }

  async seConnecter(user) {
    this.setUser(user);
    // reset si le dossier local appartient à un autre compte
    await this._verifierProprietaire(user.id);
    await this._chargerDepuisIndexedDB();
    runInAction(() => {
      if (this.currentStep === 0) this.allerEtape(1);
    });
  }

  async _verifierProprietaire(userId) {
    try {
      const data = await db.collection('inscription').doc('dossier').get();
      if (data && data.ownerId && data.ownerId !== userId) {
        await this._reinitialiserDossier();
      }
    } catch { /* pas de dossier local */ }
  }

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

  async _syncSupabase() {
    const e = this.etudiant;
    const emailKey = e.emailPersonnel || this.user?.email;
    if (!emailKey) return;

    const payload = {
      id:              this.user.id,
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
      statut:          'en_attente',
    };

    await supabase.from('dossiers').upsert(payload, { onConflict: 'id' });
  }

  // état initial du formulaire étudiant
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

  // fiche des documents (le fichier lui-même vit dans IndexedDB/Storage)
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
  _chatChannel = null;     // abonnement realtime, hors MobX
  _idsAffiches = new Set(); // déduplication des messages

  // brouillon modale responsable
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

  // --- Navigation ---

  etapeSuivante() {
    if (this.currentStep < 6) { this.currentStep++; this._sauvegarder(); }
  }

  etapePrecedente() {
    if (this.currentStep > 1) { this.currentStep--; this._sauvegarder(); }
  }

  allerEtape(n) {
    runInAction(() => { this.currentStep = n; });
  }

  // --- Étudiant ---

  setEtudiant(champ, valeur) { this.etudiant[champ] = valeur; }

  async sauvegarderEtudiant() {
    await this._sauvegarder();
    this.fermerModal();
  }

  // --- Tuteur légal ---

  supprimerTuteur() { this.tuteurLegal = null; this._sauvegarder(); }

  sauvegarderTuteur(data) {
    this.tuteurLegal = { ...data };
    this.fermerModal();
    this._sauvegarder();
  }

  // --- Responsables ---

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

  async enregistrerDocument(cible, typeDoc, file) {
    const chemin = `${this._dossierId}/${cible}_${typeDoc}-${file.name}`;
    const metadata = {
      nom: file.name, taille: file.size,
      type: file.type, dateUpload: new Date().toISOString(),
      cheminStorage: chemin,
    };
    this.documentsMetadata[cible][typeDoc] = metadata;

    // sauvegarde locale (offline)
    const contenu = await this._lireFichierEnBase64(file);
    await db.collection('documents').doc(`${cible}_${typeDoc}`).set({ metadata, contenu });
    await this._sauvegarder();

    // upload distant au mieux
    try {
      const { error } = await supabase.storage
        .from('documents')
        .upload(chemin, file, { upsert: true, contentType: file.type });
      if (error) throw error;
    } catch { /* fichier reste en local */ }
  }

  async supprimerDocument(cible, typeDoc) {
    const meta = this.documentsMetadata[cible][typeDoc];
    this.documentsMetadata[cible][typeDoc] = null;
    try {
      await db.collection('documents').doc(`${cible}_${typeDoc}`).delete();
    } catch { /* déjà absent */ }
    await this._sauvegarder();

    if (meta?.cheminStorage) {
      try {
        await supabase.storage.from('documents').remove([meta.cheminStorage]);
      } catch { /* ignore */ }
    }
  }

  // --- Bourse ---

  setBourse(champ, valeur) { this.bourse[champ] = valeur; this._sauvegarder(); }

  // --- Chat ---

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

  get _dossierId() { return this.user?.id || 'anonyme'; }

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
    } catch { /* Supabase indisponible : fil vide */ }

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

  async envoyerMessage() {
    const texte = this.chatInputMessage.trim();
    if (!texte) return;
    this.chatInputMessage = '';

    // affichage immédiat avant confirmation Supabase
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
      if (data?.id) this._idsAffiches.add(data.id); // évite le doublon realtime
    } catch { /* message reste affiché localement */ }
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

  // --- Persistance ---

  async _sauvegarder() {
    // JSON.parse/stringify pour retirer les proxys MobX avant stockage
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
    } catch { /* premier lancement, rien à charger */ }
  }

  // lit un fichier en base64 pour l'IndexedDB
  _lireFichierEnBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // "HH:MM" pour les bulles du chat
  _heure(date) {
    return new Date(date || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  // login simulé pour les tests E2E (sans Supabase)
  __testLogin(step = 1) {
    runInAction(() => {
      this.user = { id: 'test-user', email: 'etudiant.test@esiea.fr' };
      this.currentStep = step;
    });
  }
}

export const store = new InscriptionStore();

// expose le store aux tests Playwright
if (typeof window !== 'undefined') {
  window.__store = store;
}