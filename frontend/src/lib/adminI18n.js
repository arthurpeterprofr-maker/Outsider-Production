import { useSyncExternalStore } from "react";

// Admin interface language (independent from the public site language), remembered per browser.
const KEY = "op-admin-lang";
const subs = new Set();
const read = () => (localStorage.getItem(KEY) === "en" ? "en" : "fr");
export const setAdminLang = (l) => { localStorage.setItem(KEY, l); subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useAdminLang = () => useSyncExternalStore(subscribe, read, () => "fr");

const STR = {
  fr: {
    error: "Erreur", password: "Mot de passe", signIn: "Connexion", forgot: "Mot de passe oublié ?",
    emailStatus: { sent: "email envoyé", failed: "email échoué", skipped: "email non configuré", pending: "email en cours" },
    confirmDeleteMsg: "Supprimer ce message ?", msgDeleted: "Message supprimé",
    tabMessages: "Messages", tabContent: "Contenu du site", tabAccounts: "Comptes éditeurs", tabPassword: "Mot de passe",
    guide: "Mode d'emploi (PDF)", roleAdmin: "admin", roleEditor: "éditeur",
    unread: (u, n) => `${u} non lu(s) · ${n} total`, noMessages: "Aucun message pour le moment.",
    accountsTitle: "Comptes", accountsIntro: "Les éditeurs peuvent modifier les textes et les images du site, mais n'ont pas accès aux messages ni aux comptes.",
    accountCreated: "Compte éditeur créé — transmettez l'email et le mot de passe à la personne concernée", confirmRemoveAccess: (e) => `Supprimer l'accès de ${e} ?`,
    accessRemoved: "Accès supprimé", name: "Nom", pwdMin: "Mot de passe (8 caractères min.)", createEditor: "Créer un accès éditeur",
    pwdTooShort: "Le nouveau mot de passe doit contenir au moins 8 caractères.", pwdMismatch: "Les deux mots de passe ne correspondent pas.",
    pwdChanged: "Mot de passe modifié", pwdFailed: "Échec de la modification", pwdCurrent: "Mot de passe actuel",
    pwdNew: "Nouveau mot de passe (8 caractères min.)", pwdConfirm: "Confirmer le nouveau mot de passe", pwdSubmit: "Changer le mot de passe",
    history: "Historique (10 dernières versions)", noVersions: "Aucune version enregistrée pour l'instant.", live: "en ligne",
    restoredFrom: (d) => ` · restauration du ${d}`, restore: "Restaurer", confirmRestore: (d) => `Restaurer la version du ${d} ? Elle sera publiée immédiatement.`,
    restored: "Version restaurée et publiée", restoreFailed: "Échec de la restauration",
    saved: "Contenu enregistré — le site est à jour", saveFailed: "Échec de l'enregistrement", preview: "Aperçu", save: "Enregistrer",
    editorHelp: "Choisissez une page ci-dessous. Chaque texte existe en français, anglais et arabe ; un texte arabe laissé vide affiche le français. 1. Modifiez les textes, photos ou vidéos. 2. Cliquez sur « Aperçu » pour voir le résultat (rien n'est encore public). 3. Cliquez sur « Enregistrer » pour mettre le site à jour. En cas d'erreur, « Versions précédentes » permet de revenir en arrière.",
    add: "Ajouter", dragHint: "Glisser pour réordonner", imgUploaded: "Image importée — pensez à enregistrer", uploadFailed: "Échec de l'import",
    uploadVideo: "Importer un fichier vidéo (500 Mo max)", uploadingVideo: "Import de la vidéo…", videoUploaded: "Vidéo importée — pensez à enregistrer",
    homeOrderHelp: "L'ouverture (titre et bandeau défilant) reste toujours en haut. Glissez les sections pour changer leur ordre. L'interrupteur à droite affiche ou masque une section sur la page d'accueil, sans rien supprimer : vous pourrez la réafficher plus tard.",
    sectionShown: "Affichée", sectionHidden: "Masquée", sectionAlways: "Toujours affichée", sectionHiddenBadge: "Masquée sur le site",
    sectionShowTip: "Afficher cette section sur la page d'accueil", sectionHideTip: "Masquer cette section de la page d'accueil",
    sectionShownHelp: "Cette section est visible sur la page d'accueil.", sectionHiddenHelp: "Cette section est masquée : les visiteurs ne la voient pas. Ses textes sont conservés.",
    forgotTitle: "Mot de passe oublié", forgotSent: "Si un compte existe pour cette adresse, un email avec un lien de réinitialisation vient d'être envoyé. Le lien est valable 1 heure.",
    forgotIntro: "Indiquez l'email de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.", sendLink: "Envoyer le lien", backToLogin: "Retour à la connexion",
    resetTitle: "Nouveau mot de passe", resetMin: "Au moins 8 caractères.", resetInvalid: "Lien invalide ou expiré.", resetDone: "Mot de passe modifié. Vous pouvez vous connecter.",
    login: "Se connecter", confirm: "Confirmer",
    pageNames: { home: "Page d'accueil", films: "Cinéma", commercials: "Publicités", artists: "Artistes", aiStudio: "AI Studio", voiceRoom: "Voice Room", contact: "Contact", brand: "Logos & menu", order: "Sections de l'accueil : ordre et affichage" },
    pageIntro: {
      home: "Chaque bloc correspond à une partie de la page d'accueil, dans l'ordre du site. Cliquez sur un bloc pour l'ouvrir.",
      films: "La liste des films, puis les textes de la page Cinéma.", commercials: "La liste des publicités, puis les textes de la page Publicités.",
      artists: "La liste des artistes, les catégories pour les filtrer, puis les textes de la page.", aiStudio: "Les vidéos et projets, puis les textes de la page AI Studio.",
      voiceRoom: "Les vidéos, capsules et partenaires, puis les textes de la page Voice Room.", contact: "Vos coordonnées, le formulaire de contact et le pied de page.",
      brand: "Les logos du site et les noms des rubriques du menu.",
    },
    blockNames: { opening: "Ouverture (haut de la page)", pageTexts: "Textes de la page", videos: "Vidéos et projets", contactTexts: "Textes de la section contact", logos: "Logos" },
    blockHints: {
      order: "Affichez ou masquez une section (par exemple Sélections & presse), ou changez leur ordre.", founders: "Textes en français, anglais et arabe, puis noms et photos.", press: "Textes et citations, puis les lauriers des festivals.",
      films: "Cliquez sur un film pour le modifier. Tant qu'il n'y a aucun vrai film (les exemples « Titre du film… » ne comptent pas), le site affiche « Bientôt sur nos écrans ».", commercials: "Cliquez sur une publicité pour la modifier.", artists: "Cliquez sur un artiste pour le modifier.",
      artistFilters: "Les catégories proposées sur la page Artistes.", contact: "Email, téléphone, WhatsApp et réseaux affichés sur le site.", nav: "Les noms des rubriques du menu (l'ordre est fixe).",
    },
    mediaNames: { hero: "Image d'ouverture", about: "Photo de la section À propos", manifesto: "Image de la section ADN", logoMark: "Petit logo (menu)", logoFull: "Grand logo (ouverture et pied de page)" },
    viewPage: "Voir cette page", minorTexts: "Petits textes de l'interface (boutons, tris, messages)", untitled: "Sans titre",
    toFill: "À compléter", noImage: "Aucune image", chooseImage: "Choisir une photo", changeImage: "Changer la photo", uploading: "Import…",
    chooseVideo: "Choisir une vidéo", changeVideo: "Changer la vidéo", orPasteLink: "ou coller un lien :", keepOpen: "gardez cette page ouverte",
    remove: "Supprimer", confirmRemoveItem: (n) => (n ? `Supprimer « ${n} » ? Vous pourrez encore annuler tant que vous n'avez pas enregistré.` : "Supprimer cet élément ? Vous pourrez encore annuler tant que vous n'avez pas enregistré."),
    unsavedChanges: "Modifications non enregistrées", discard: "Annuler les modifications", confirmDiscard: "Annuler toutes les modifications non enregistrées ?",
    historyBtn: "Versions précédentes", confirmLeave: "Vos modifications ne sont pas enregistrées et seront perdues. Quitter quand même ?",
    arEmpty: "Vide : le texte français s'affiche", arStale: "Le français a changé : traduction à revoir",
    bold: "Gras", italic: "Italique", boldHint: "Sélectionnez des mots puis cliquez",
    richHint: "Mise en forme : sélectionnez des mots puis cliquez sur « Gras » ou « Italique ». Une ligne vide entre deux blocs de texte crée un nouveau paragraphe ; le premier paragraphe s'affiche un peu plus grand, comme une introduction.",
    pickAd: "Reprendre une pub déjà sur le site…",
  },
  en: {
    error: "Error", password: "Password", signIn: "Sign in", forgot: "Forgot password?",
    emailStatus: { sent: "email sent", failed: "email failed", skipped: "email not configured", pending: "email pending" },
    confirmDeleteMsg: "Delete this message?", msgDeleted: "Message deleted",
    tabMessages: "Messages", tabContent: "Site content", tabAccounts: "Editor accounts", tabPassword: "Password",
    guide: "User guide (PDF)", roleAdmin: "admin", roleEditor: "editor",
    unread: (u, n) => `${u} unread · ${n} total`, noMessages: "No messages yet.",
    accountsTitle: "Accounts", accountsIntro: "Editors can change the site's texts and images, but cannot access messages or accounts.",
    accountCreated: "Editor account created — send the email and password to the person", confirmRemoveAccess: (e) => `Remove access for ${e}?`,
    accessRemoved: "Access removed", name: "Name", pwdMin: "Password (8 characters min.)", createEditor: "Create editor access",
    pwdTooShort: "The new password must be at least 8 characters long.", pwdMismatch: "The two passwords do not match.",
    pwdChanged: "Password changed", pwdFailed: "Could not change the password", pwdCurrent: "Current password",
    pwdNew: "New password (8 characters min.)", pwdConfirm: "Confirm the new password", pwdSubmit: "Change password",
    history: "History (last 10 versions)", noVersions: "No saved version yet.", live: "live",
    restoredFrom: (d) => ` · restore of ${d}`, restore: "Restore", confirmRestore: (d) => `Restore the version from ${d}? It will be published immediately.`,
    restored: "Version restored and published", restoreFailed: "Restore failed",
    saved: "Content saved — the site is up to date", saveFailed: "Save failed", preview: "Preview", save: "Save",
    editorHelp: "Pick a page below. Each text exists in French, English and Arabic; an Arabic text left empty shows the French one. 1. Change texts, photos or videos. 2. Click « Preview » to see the result (nothing is public yet). 3. Click « Save » to update the site. If something goes wrong, « Previous versions » lets you go back.",
    add: "Add", dragHint: "Drag to reorder", imgUploaded: "Image uploaded — remember to save", uploadFailed: "Upload failed",
    uploadVideo: "Upload a video file (500 MB max)", uploadingVideo: "Uploading video…", videoUploaded: "Video uploaded — remember to save",
    homeOrderHelp: "The opening (title and scrolling banner) always stays at the top. Drag sections to change their order. The switch on the right shows or hides a section on the home page without deleting anything: you can show it again later.",
    sectionShown: "Shown", sectionHidden: "Hidden", sectionAlways: "Always shown", sectionHiddenBadge: "Hidden on the site",
    sectionShowTip: "Show this section on the home page", sectionHideTip: "Hide this section from the home page",
    sectionShownHelp: "This section is visible on the home page.", sectionHiddenHelp: "This section is hidden: visitors don't see it. Its texts are kept.",
    forgotTitle: "Forgot password", forgotSent: "If an account exists for this address, an email with a reset link has just been sent. The link is valid for 1 hour.",
    forgotIntro: "Enter your account email: you will receive a link to choose a new password.", sendLink: "Send the link", backToLogin: "Back to sign in",
    resetTitle: "New password", resetMin: "At least 8 characters.", resetInvalid: "Invalid or expired link.", resetDone: "Password changed. You can now sign in.",
    login: "Sign in", confirm: "Confirm",
    pageNames: { home: "Home page", films: "Cinema", commercials: "Commercials", artists: "Artists", aiStudio: "AI Studio", voiceRoom: "Voice Room", contact: "Contact", brand: "Logos & menu", order: "Home sections: order and visibility" },
    pageIntro: {
      home: "Each block is one part of the home page, in the order of the site. Click a block to open it.",
      films: "The list of films, then the texts of the Cinema page.", commercials: "The list of commercials, then the texts of the Commercials page.",
      artists: "The list of artists, the categories used to filter them, then the page texts.", aiStudio: "Videos and projects, then the texts of the AI Studio page.",
      voiceRoom: "Videos, capsules and partners, then the texts of the Voice Room page.", contact: "Your contact details, the contact form and the footer.",
      brand: "The site logos and the names of the menu entries.",
    },
    blockNames: { opening: "Opening (top of the page)", pageTexts: "Page texts", videos: "Videos and projects", contactTexts: "Contact section texts", logos: "Logos" },
    blockHints: {
      order: "Show or hide a section (for example Selections & press), or change their order.", founders: "French, English and Arabic texts, then names and photos.", press: "Texts and quotes, then the festival laurels.",
      films: "Click a film to edit it. As long as there is no real film (the « Titre du film… » samples do not count), the site shows « Coming soon ».", commercials: "Click a commercial to edit it.", artists: "Click an artist to edit them.",
      artistFilters: "The categories offered on the Artists page.", contact: "Email, phone, WhatsApp and social links shown on the site.", nav: "The names of the menu entries (the order is fixed).",
    },
    mediaNames: { hero: "Opening image", about: "About section photo", manifesto: "DNA section image", logoMark: "Small logo (menu)", logoFull: "Large logo (opening and footer)" },
    viewPage: "View this page", minorTexts: "Small interface texts (buttons, sorting, messages)", untitled: "Untitled",
    toFill: "To fill in", noImage: "No image", chooseImage: "Choose a photo", changeImage: "Change photo", uploading: "Uploading…",
    chooseVideo: "Choose a video", changeVideo: "Change video", orPasteLink: "or paste a link:", keepOpen: "keep this page open",
    remove: "Delete", confirmRemoveItem: (n) => (n ? `Delete « ${n} »? You can still undo until you save.` : "Delete this item? You can still undo until you save."),
    unsavedChanges: "Unsaved changes", discard: "Discard changes", confirmDiscard: "Discard all unsaved changes?",
    historyBtn: "Previous versions", confirmLeave: "Your changes are not saved and will be lost. Leave anyway?",
    arEmpty: "Empty: the French text is shown", arStale: "French changed: translation to update",
    bold: "Bold", italic: "Italic", boldHint: "Select words, then click",
    richHint: "Formatting: select words, then click « Bold » or « Italic ». An empty line between two blocks of text starts a new paragraph; the first paragraph is shown slightly larger, as an introduction.",
    pickAd: "Reuse a commercial already on the site…",
  },
};

export const useAT = () => STR[useAdminLang()];
export const dateLocale = (l) => (l === "en" ? "en-GB" : "fr-FR");

export const AdminLangToggle = () => {
  const lang = useAdminLang();
  return (
    <div className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.2em]" data-testid="admin-lang-toggle">
      {["fr", "en"].map((l) => (
        <button key={l} type="button" onClick={() => setAdminLang(l)} data-testid={`admin-lang-${l}`}
          className={`px-2 py-1 ${lang === l ? "text-white underline underline-offset-4" : "text-zinc-500 hover:text-white"}`}>{l}</button>
      ))}
    </div>
  );
};
