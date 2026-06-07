// Store du back-office scolarité (pattern MobX : state, getters dérivés, actions).
// Supabase fait foi ; un cache IndexedDB prend le relais hors-ligne, et un jeu
// de démonstration s'affiche si rien n'est disponible.

import { makeAutoObservable, runInAction } from 'mobx';
import Localbase from 'localbase';
import { supabase } from '../../api/supabase.js';

// Cache local, pour rester consultable hors-ligne.
const db = new Localbase('esiea_scolarite_bo');
db.config.debug = false;

// Dossiers d'exemple, affichés tant que la base est vide ou injoignable.
const DOSSIERS_DEMO = [
  {
    id: 'd-001', agresso: 'AG-1001', oscar: 'OC-2001', numero_etudiant: '25000101',
    nom: 'Girard', prenom: 'Dane', date_naissance: '01/05/2002', lieu_naissance: 'Paris, FR',
    email_personnel: 'dane.girard@gmail.com', email_esiea: '', telephone: '+33 6 52 72 73 54',
    adresse: '74 Avenue Maurice Thorez', code_postal: '94200', ville: 'Ivry-sur-Seine', pays: 'FR',
    campus: 'Paris', programme_source: 'SCOL_INTECH_S04_S', programme_cible: 'Programme Ingénieur 3ème Année',
    statut: 'en_attente', etape: 2, etape_total: 8, a_paye: 0, total_payer: 5000,
    boursier_crous: false, montant_bourse: 0,
    documents_liste: { enAttente: ['Photo identité', "Pièce d'identité recto"], valide: [], refuse: [] },
    responsables: [{ nom: 'Girard', prenom: 'Danielle', adresse: '74 Avenue Maurice Thorez', telephone: '+33 6 10 20 30 40', email: 'danielle.girard@gmail.com', profession: "Cheffe d'entreprise" }],
  },
  {
    id: 'd-002', agresso: 'AG-1002', oscar: 'OC-2002', numero_etudiant: '25000102',
    nom: 'Martin', prenom: 'Sophie', date_naissance: '15/03/2001', lieu_naissance: 'Lyon, FR',
    email_personnel: 'sophie.martin@gmail.com', email_esiea: 'martin@esiea.fr', telephone: '+33 6 11 22 33 44',
    adresse: '12 Rue de la Paix', code_postal: '75001', ville: 'Paris', pays: 'FR',
    campus: 'Paris', programme_source: 'SCOL_INTECH_S04_S', programme_cible: 'Programme Ingénieur 3ème Année',
    statut: 'en_attente', etape: 3, etape_total: 8, a_paye: 500, total_payer: 5000,
    boursier_crous: true, montant_bourse: 1200,
    documents_liste: { enAttente: ['Photo identité', "Pièce d'identité verso"], valide: ["Pièce d'identité recto"], refuse: [] },
    responsables: [],
  },
  {
    id: 'd-003', agresso: 'AG-1003', oscar: 'OC-2003', numero_etudiant: '25000103',
    nom: 'Dupont', prenom: 'Lucas', date_naissance: '22/07/2002', lieu_naissance: 'Bordeaux, FR',
    email_personnel: 'lucas.dupont@outlook.com', email_esiea: 'dupont@esiea.fr', telephone: '+33 7 55 66 77 88',
    adresse: '3 Allée des Roses', code_postal: '75015', ville: 'Paris', pays: 'FR',
    campus: 'Laval', programme_source: 'SCOL_ESBA_2A_FISE', programme_cible: 'Programme Ingénieur 2ème Année',
    statut: 'valide', etape: 8, etape_total: 8, a_paye: 5000, total_payer: 5000,
    boursier_crous: true, montant_bourse: 800,
    documents_liste: { enAttente: [], valide: ['Photo identité', "Pièce d'identité recto", "Pièce d'identité verso", 'Justificatif domicile', 'Attestation sécu'], refuse: [] },
    responsables: [{ nom: 'Dupont', prenom: 'Marc', adresse: '3 Allée des Roses, 75015 Paris', telephone: '+33 6 00 11 22 33', email: 'marc.dupont@gmail.com', profession: 'Ingénieur' }],
  },
  {
    id: 'd-004', agresso: 'AG-1004', oscar: 'OC-2004', numero_etudiant: '25000104',
    nom: 'Bernard', prenom: 'Camille', date_naissance: '10/11/2001', lieu_naissance: 'Marseille, FR',
    email_personnel: 'camille.bernard@yahoo.fr', email_esiea: '', telephone: '+33 6 44 55 66 77',
    adresse: '88 Boulevard Voltaire', code_postal: '75011', ville: 'Paris', pays: 'FR',
    campus: 'Paris', programme_source: 'SCOL_INTECH_S06_S', programme_cible: 'Programme Ingénieur 5ème Année',
    statut: 'refuse', etape: 5, etape_total: 8, a_paye: 1500, total_payer: 5000,
    boursier_crous: false, montant_bourse: 0,
    documents_liste: { enAttente: [], valide: ['Photo identité'], refuse: ["Pièce d'identité recto", 'Justificatif domicile'] },
    responsables: [{ nom: 'Bernard', prenom: 'Isabelle', adresse: '15 Rue Sainte, 13001 Marseille', telephone: '+33 6 98 76 54 32', email: 'isabelle.bernard@yahoo.fr', profession: 'Médecin' }],
  },
  {
    id: 'd-005', agresso: 'AG-1005', oscar: 'OC-2005', numero_etudiant: '25000105',
    nom: 'Leroy', prenom: 'Thomas', date_naissance: '05/06/2003', lieu_naissance: 'Nantes, FR',
    email_personnel: 'thomas.leroy@free.fr', email_esiea: 'leroy@esiea.fr', telephone: '+33 6 33 44 55 66',
    adresse: '21 Rue du Faubourg Saint-Antoine', code_postal: '75012', ville: 'Paris', pays: 'FR',
    campus: 'Laval', programme_source: 'SCOL_ESBA_1A_FISA', programme_cible: 'Programme Ingénieur 1ère Année',
    statut: 'valide', etape: 8, etape_total: 8, a_paye: 5000, total_payer: 5000,
    boursier_crous: false, montant_bourse: 0,
    documents_liste: { enAttente: [], valide: ['Photo identité', "Pièce d'identité recto", "Pièce d'identité verso", 'Justificatif domicile'], refuse: [] },
    responsables: [],
  },
];

class ScolariteStore {
  // --- État ---
  currentPage       = 'login';     // login | dashboard | liste | detail
  selectedDossierId = null;
  activeTab         = 'inscription';
  modalOuverte      = null;        // null | 'infos' | 'inscription'

  // Chat temps réel côté administration
  chatOuvert     = false;
  chatMessages   = [];
  chatInputAdmin = '';
  _chatChannel   = null;      // abonnement temps réel (hors MobX)
  _idsAffiches   = new Set(); // évite les doublons de messages

  // Filtres de la barre de recherche
  searchQuery     = '';
  filterStatut    = '';
  filterCampus    = '';
  filterProgSrc   = '';
  filterProgCible = '';

  // Cases à cocher des filtres avancés
  afficherExclus                = false;
  afficherBlocagesAdmin         = false;
  afficherBlocagesCursus        = false;
  afficherBlocagesFin           = false;
  afficherBlocagesApprentissage = false;
  afficherAttentesScolarite     = false;
  afficherAttentesLancement     = false;
  afficherSansBac               = false;
  afficherSansVisa              = false;
  afficherDemissionnaires       = false;
  afficherAttenteVisa           = false;

  periode     = '2025M';
  utilisateur = null;
  _loginMode  = 'connexion';
  sourceDonnees = 'demo';     // d'où viennent les dossiers affichés

  dossiers = DOSSIERS_DEMO;

  // --- Compteurs et listes dérivés (recalculés automatiquement) ---
  get nbEnAttente()        { return this.dossiers.filter(d => d.statut === 'en_attente').length; }
  get nbValides()          { return this.dossiers.filter(d => d.statut === 'valide').length; }
  get nbRefuses()          { return this.dossiers.filter(d => d.statut === 'refuse').length; }
  get nbTotal()            { return this.dossiers.length; }
  get nbBlocageCursus()    { return this.dossiers.filter(d => d.statut === 'refuse').length; }
  get nbPaiementAttente()  { return this.dossiers.filter(d => d.a_paye < d.total_payer).length; }
  get nbBlocageReduction() { return this.dossiers.filter(d => d.boursier_crous && d.statut === 'en_attente').length; }
  get nbDocsAttente()      { return this.dossiers.reduce((acc, d) => acc + (d.documents_liste?.enAttente?.length || 0), 0); }
  get dossierSelectionne() { return this.dossiers.find(d => d.id === this.selectedDossierId) || null; }

  // Applique tous les filtres actifs. Une case décochée ne filtre rien.
  get dossiersFiltres() {
    return this.dossiers.filter(d => {
      const q           = this.searchQuery.trim().toLowerCase();
      const matchSearch = !q || d.nom?.toLowerCase().includes(q) || d.prenom?.toLowerCase().includes(q) || d.numero_etudiant?.includes(q);
      const matchStatut = !this.filterStatut    || d.statut           === this.filterStatut;
      const matchCampus = !this.filterCampus    || d.campus           === this.filterCampus;
      const matchSrc    = !this.filterProgSrc   || d.programme_source === this.filterProgSrc;
      const matchCible  = !this.filterProgCible || d.programme_cible  === this.filterProgCible;
      const matchExclus      = !this.afficherExclus                || d.statut               === 'exclu';
      const matchBlocAdmin   = !this.afficherBlocagesAdmin         || d.blocage_admin         === true;
      const matchBlocCursus  = !this.afficherBlocagesCursus        || d.blocage_cursus        === true;
      const matchBlocFin     = !this.afficherBlocagesFin           || d.blocage_fin           === true;
      const matchBlocApprent = !this.afficherBlocagesApprentissage || d.blocage_apprentissage === true;
      const matchAttScol     = !this.afficherAttentesScolarite     || d.attente_scolarite     === true;
      const matchAttLanc     = !this.afficherAttentesLancement     || d.attente_lancement     === true;
      const matchSansBac     = !this.afficherSansBac               || d.a_bac                 === false;
      const matchSansVisa    = !this.afficherSansVisa              || d.a_visa                === false;
      const matchDemiss      = !this.afficherDemissionnaires       || d.demissionnaire        === true;
      const matchAttenteVisa = !this.afficherAttenteVisa           || d.attente_visa          === true;
      return (
        matchSearch && matchStatut && matchCampus && matchSrc && matchCible &&
        matchExclus && matchBlocAdmin && matchBlocCursus && matchBlocFin && matchBlocApprent &&
        matchAttScol && matchAttLanc && matchSansBac && matchSansVisa &&
        matchDemiss && matchAttenteVisa
      );
    });
  }

  constructor() {
    makeAutoObservable(this, { _chatChannel: false, _idsAffiches: false });
  }

  // --- Navigation ---
  allerPage(page)  { this.currentPage = page; window.location.hash = page; }
  ouvrirDetail(id) {
    this.selectedDossierId = id;
    this.activeTab         = 'inscription';
    this.currentPage       = 'detail';
    window.location.hash   = `detail/${id}`;
  }
  ouvrirModal(type) { this.modalOuverte = type; }
  fermerModal()     { this.modalOuverte = null; }

  // --- Filtres ---
  setActiveTab(tab)     { this.activeTab      = tab; }
  setSearch(q)          { this.searchQuery    = q; }
  setFilterStatut(v)    { this.filterStatut   = v; }
  setFilterCampus(v)    { this.filterCampus   = v; }
  setFilterProgSrc(v)   { this.filterProgSrc  = v; }
  setFilterProgCible(v) { this.filterProgCible = v; }
  setPeriode(v)         { this.periode        = v; }
  setLoginMode(mode)    { this._loginMode     = mode; }
  effacerFiltres() {
    this.searchQuery = ''; this.filterStatut = ''; this.filterCampus = '';
    this.filterProgSrc = ''; this.filterProgCible = '';
    this.afficherExclus = false; this.afficherBlocagesAdmin = false;
    this.afficherBlocagesCursus = false; this.afficherBlocagesFin = false;
    this.afficherBlocagesApprentissage = false; this.afficherAttentesScolarite = false;
    this.afficherAttentesLancement = false; this.afficherSansBac = false;
    this.afficherSansVisa = false; this.afficherDemissionnaires = false;
    this.afficherAttenteVisa = false;
  }
  toggleFiltreAvance(prop) { if (prop in this) this[prop] = !this[prop]; }

  // --- Authentification ---
  async seConnecter(email, motDePasse) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
    if (error) throw error;
    runInAction(() => { this.utilisateur = data.user; this.allerPage('dashboard'); });
    await this.chargerDossiers();
  }

  async sInscrire(email, motDePasse) {
    const { data, error } = await supabase.auth.signUp({ email, password: motDePasse });
    if (error) throw error;
    runInAction(() => { this.utilisateur = data.user; this.allerPage('dashboard'); });
    await this.chargerDossiers();
  }

  async seDeconnecter() {
    await supabase.auth.signOut();
    runInAction(() => { this.utilisateur = null; this.allerPage('login'); });
  }

  // Reconnecte automatiquement si une session est déjà ouverte.
  async verifierSession() {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        runInAction(() => { this.utilisateur = data.session.user; this.allerPage('dashboard'); });
        await this.chargerDossiers();
      }
    } catch {
      // Pas de session ou Supabase injoignable : on reste sur l'écran de login.
    }
  }

  // --- Données ---
  // Essaie Supabase, sinon retombe sur le cache local puis sur la démo.
  async chargerDossiers() {
    try {
      const { data, error } = await supabase.from('dossiers').select('*');
      if (error) throw error;
      if (data && data.length) {
        runInAction(() => { this.dossiers = data; this.sourceDonnees = 'supabase'; });
        this._sauvegarder();
        return;
      }
    } catch {
      // Supabase indisponible : on bascule sur le cache local.
    }
    await this.chargerDepuisIndexedDB();
  }

  // On change l'affichage tout de suite, puis on enregistre en base.
  // Si la base ne répond pas, l'écran reste correct malgré tout.
  async changerStatut(id, statut) {
    runInAction(() => {
      const d = this.dossiers.find(d => d.id === id);
      if (d) d.statut = statut;
    });
    this._sauvegarder();
    const { error } = await supabase.from('dossiers').update({ statut }).eq('id', id);
    // l'échec de synchronisation n'interrompt pas l'utilisateur
  }

  async validerDocument(dossierId, nomDoc) {
    const d = this.dossiers.find(d => d.id === dossierId);
    if (!d) return;
    const nouveauxDocs = {
      enAttente: d.documents_liste.enAttente.filter(doc => doc !== nomDoc),
      valide:    [...d.documents_liste.valide, nomDoc],
      refuse:    d.documents_liste.refuse,
    };
    runInAction(() => { d.documents_liste = nouveauxDocs; });
    this._sauvegarder();
    const { error } = await supabase.from('dossiers').update({ documents_liste: nouveauxDocs }).eq('id', dossierId);
    // l'échec de synchronisation n'interrompt pas l'utilisateur
  }

  async refuserDocument(dossierId, nomDoc) {
    const d = this.dossiers.find(d => d.id === dossierId);
    if (!d) return;
    const nouveauxDocs = {
      enAttente: d.documents_liste.enAttente.filter(doc => doc !== nomDoc),
      valide:    d.documents_liste.valide,
      refuse:    [...d.documents_liste.refuse, nomDoc],
    };
    runInAction(() => { d.documents_liste = nouveauxDocs; });
    this._sauvegarder();
    const { error } = await supabase.from('dossiers').update({ documents_liste: nouveauxDocs }).eq('id', dossierId);
    // l'échec de synchronisation n'interrompt pas l'utilisateur
  }

  async ajouterDocument(dossierId, nomDoc) {
    const d = this.dossiers.find(d => d.id === dossierId);
    if (!d) return;
    const nouveauxDocs = { ...d.documents_liste, enAttente: [...d.documents_liste.enAttente, nomDoc] };
    runInAction(() => { d.documents_liste = nouveauxDocs; });
    this._sauvegarder();
    const { error } = await supabase.from('dossiers').update({ documents_liste: nouveauxDocs }).eq('id', dossierId);
    // l'échec de synchronisation n'interrompt pas l'utilisateur
  }

  // Modifie un dossier : à l'écran d'abord, en base ensuite.
  async modifierDossier(id, champs) {
    runInAction(() => {
      const d = this.dossiers.find(d => d.id === id);
      if (d) Object.assign(d, champs);
    });
    this._sauvegarder();
    const { error } = await supabase.from('dossiers').update(champs).eq('id', id);
    // l'échec de synchronisation n'interrompt pas l'utilisateur
  }

  // --- Cache local ---
  async _sauvegarder() {
    try {
      const donneesSimples = JSON.parse(JSON.stringify(this.dossiers));
      await db.collection('scolarite').doc('state').set({
        dossiers: donneesSimples,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      // Cache non critique : on ignore une éventuelle erreur d'écriture.
    }
  }

  async chargerDepuisIndexedDB() {
    try {
      const data = await db.collection('scolarite').doc('state').get();
      if (data?.dossiers?.length) {
        runInAction(() => { this.dossiers = data.dossiers; this.sourceDonnees = 'cache'; });
      }
    } catch {
      // Pas de cache disponible.
    }
  }

  // Raccourci réservé aux tests E2E : connexion simulée avec les données démo.
  __testLogin() {
    runInAction(() => {
      this.utilisateur = { email: 'agent.test@esiea.fr' };
      this.dossiers = DOSSIERS_DEMO;
      this.sourceDonnees = 'demo';
      this.allerPage('dashboard');
    });
  }

  // --- Chat temps réel avec l'étudiant du dossier ouvert ---

  async ouvrirChat() {
    this.chatOuvert = true;
    await this._chargerMessagesChat();
    this._abonnerChat();
  }
  fermerChatAdmin() { this.chatOuvert = false; this._desabonnerChat(); }
  setChatInputAdmin(val) { this.chatInputAdmin = val; }

  get _chatDossierId() { return this.selectedDossierId || ''; }

  async _chargerMessagesChat() {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('dossier_id', this._chatDossierId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      runInAction(() => {
        this._idsAffiches = new Set((data || []).map(m => m.id));
        this.chatMessages = (data || []).map(m => ({
          role: m.role,
          message: m.message,
          time: new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        }));
      });
    } catch {
      // Historique indisponible : on démarre avec un fil vide.
    }
  }

  _abonnerChat() {
    if (this._chatChannel) return;
    const dossierId = this._chatDossierId;
    this._chatChannel = supabase
      .channel(`messages-admin-${dossierId}-${Date.now()}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          if (m.dossier_id !== dossierId) return;
          if (this._idsAffiches.has(m.id)) return;
          this._idsAffiches.add(m.id);
          runInAction(() => {
            this.chatMessages.push({
              role: m.role,
              message: m.message,
              time: new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
            });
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

  async envoyerMessageAdmin() {
    const texte = (this.chatInputAdmin || '').trim();
    if (!texte) return;
    this.chatInputAdmin = '';
    runInAction(() => {
      this.chatMessages.push({
        role: 'admin', message: texte,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      });
    });
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({ dossier_id: this._chatDossierId, role: 'admin', message: texte })
        .select()
        .single();
      if (error) throw error;
      if (data?.id) this._idsAffiches.add(data.id);
    } catch {
      // Envoi distant raté : le message reste affiché localement.
    }
  }
}

export const store = new ScolariteStore();

// Accès au store depuis les tests automatisés.
if (typeof window !== 'undefined') {
  window.__store = store;
}
