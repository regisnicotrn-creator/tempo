// Tempo · traduction anglaise de toute l'interface.
// L'application est écrite en français ; en anglais, chaque texte affiché
// (contenu, aria-label, placeholder, title) passe par T() juste avant d'être vu.
// exact : texte entier · rules : textes avec des valeurs variables · parts : morceaux réutilisés.

export const EN_DATES = {
  JOURS: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  JOURSL: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  MOIS: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  MC: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

const exact = {
  // lot 3 : foyer, répertoire, abonnement
  "Lieux et personnes": "Places and people", "Enregistre une fois l’adresse du bureau, de la nounou ou de mamie. Ensuite, tape « Dîner chez Mamie » et l’adresse, le trajet et Waze sont déjà prêts.": "Save the address of your office, the nanny or grandma once. Then type “Dinner at Grandma’s” and the address, travel time and Waze are ready.", "Ton répertoire est vide pour l’instant.": "Your address book is empty for now.", "Tempo se souvient de tes habitudes": "Tempo remembers your habits", "Oublier": "Forget", "Ajouter un lieu ou une personne": "Add a place or a person", "Modifier un lieu ou une personne": "Edit a place or a person", "📍 Lieu": "📍 Place", "👤 Personne": "👤 Person", "Prénom ou surnom": "First name or nickname", "Nom du lieu": "Place name", "Adresse": "Address", "Tape une adresse": "Type an address", "Trajet habituel (min)": "Usual travel time (min)", "Téléphone (facultatif)": "Phone (optional)", "E-mail (facultatif, pour lui envoyer un créneau)": "Email (optional, to send them a slot)", "Mamie, Paul, la nounou…": "Grandma, Paul, the nanny…", "Bureau, salle de sport, école…": "Office, gym, school…", "✓ Adresse précise": "✓ Exact address", "☆ Enregistrer dans Lieux et personnes": "☆ Save to Places and people", "Sans adresse": "No address", "Supprimé du répertoire": "Removed from address book", "Tempo a oublié tes habitudes": "Tempo forgot your habits", "Mon foyer": "My household", "Créer un Duo (2 personnes)": "Create a Duo (2 people)", "Créer une Famille (jusqu’à 6)": "Create a Family (up to 6)", "Tu as reçu un code ?": "Got a code?", "Crée ton foyer, puis invite tes proches avec un lien. Chacun garde son propre planning.": "Create your household, then invite your loved ones with a link. Everyone keeps their own planner.", "Code à 8 caractères": "8-character code", "Rejoindre": "Join", "E-mail du proche (facultatif)": "Their email (optional)", "Tu reçois aussi un lien à envoyer par SMS ou WhatsApp. Il est valable 7 jours.": "You also get a link to send by text or WhatsApp. It’s valid for 7 days.", "Ce que mes proches voient de mon planning": "What my loved ones see of my planner", "Mes tâches avec leur titre": "My tasks with their title", "Seulement « occupé »": "Only “busy”", "montre seulement « occupé »": "shows only “busy”", "montre ses tâches": "shows their tasks", "Retirer": "Remove", "Supprimer le foyer": "Delete household", "Quitter le foyer": "Leave household", "Tu es prévenu(e) à chaque nouveau créneau d’un proche (réglable dans Réglages › Notifications).": "You’re notified of each new slot taken by a loved one (adjustable in Settings › Notifications).", "Rien de prévu cette semaine.": "Nothing planned this week.", "Invite un proche pour voir ses créneaux ici.": "Invite someone to see their slots here.", "Occupé": "Busy", "Mon Tempo dans mon agenda": "My Tempo in my calendar", "Créer mon lien d’abonnement": "Create my subscription link", "Copier": "Copy", "Ajouter à Google Agenda": "Add to Google Calendar", "Apple Calendrier ou Outlook": "Apple Calendar or Outlook", "Un lien d’abonnement fait apparaître ton planning Tempo dans Google Agenda, Apple Calendrier ou Outlook, et il se met à jour tout seul.": "A subscription link shows your Tempo planner in Google Calendar, Apple Calendar or Outlook, and it updates by itself.", "Fait partie de tempo+. En attendant, l’export .ics (plus bas) fonctionne partout.": "Part of tempo+. Meanwhile, the .ics export (below) works everywhere.", "Ce lien est personnel : toute personne qui l’a peut voir ton planning. Google Agenda le relit toutes les quelques heures, Apple et Outlook plus souvent.": "This link is personal: anyone who has it can see your planner. Google Calendar refreshes it every few hours, Apple and Outlook more often.", "Créer un nouveau lien (l’ancien cesse de marcher)": "Create a new link (the old one stops working)", "Désactiver": "Turn off", "Lien créé : ajoute-le à ton agenda": "Link created: add it to your calendar", "Lien copié": "Link copied", "Lien désactivé": "Link turned off", "Créneaux pris par mes proches": "Slots taken by my people", "Quand un proche prend un nouveau créneau (tempo+)": "When one of your people takes a new slot (tempo+)", "Fait partie de tempo+": "Part of tempo+", "Foyer créé : invite tes proches": "Household created: invite your loved ones", "C’est fait": "Done", "Lien d’invitation prêt": "Invitation link ready", "Retirer ce proche ?": "Remove this person?", "Il ne verra plus vos créneaux et vous ne verrez plus les siens.": "They won’t see your slots anymore and you won’t see theirs.", "Supprimer le foyer ?": "Delete the household?", "Quitter le foyer ?": "Leave the household?", "Tous les membres perdront l’accès aux créneaux partagés. Les plannings de chacun ne sont pas touchés.": "All members will lose access to shared slots. Everyone’s planner stays untouched.", "Tu ne verras plus les créneaux de tes proches. Ton planning n’est pas touché.": "You won’t see your loved ones’ slots anymore. Your planner stays untouched.", "Quitter": "Leave", "Le code contient 8 caractères": "The code has 8 characters", "Connecte-toi ou crée ton compte pour rejoindre le foyer": "Sign in or create your account to join the household", "Crée d’abord ton compte gratuit.": "Create your free account first.", "Disponible avec les comptes Tempo, bientôt.": "Coming soon with Tempo accounts.", "Duo": "Duo", "Notre duo": "Our duo", "Ma famille": "My family", "Le foyer partagé fait partie de tempo+": "The shared household is part of tempo+", "Le lien d’abonnement fait partie de tempo+": "The subscription link is part of tempo+", "Tu fais déjà partie d’un foyer": "You’re already in a household", "Seul le créateur du foyer peut inviter": "Only the household creator can invite", "Invitation expirée : demande un nouveau lien": "Invitation expired: ask for a new link", "Quitte d’abord ton foyer actuel": "Leave your current household first", "Ce foyer est complet": "This household is full", "Action réservée au créateur du foyer": "Only the household creator can do this", "Impossible de rejoindre ce foyer": "Can’t join this household",
  // lot 3 bis : proches, agenda commun, offres
  "Agenda commun": "Shared calendar", "Mes proches": "My people", "Mes groupes": "My groups", "+ Groupe": "+ Group", "Tout mon planning": "My whole planner", "Certaines catégories": "Some categories", "Il ou elle voit": "They see", "Inviter un proche": "Invite someone", "Sans groupe": "No group", "E-mail (facultatif)": "Email (optional)", "Tu reçois aussi un lien à envoyer par SMS ou WhatsApp, valable 7 jours. Ton proche peut garder un compte gratuit.": "You also get a link to send by text or WhatsApp, valid for 7 days. They can keep a free account.", "Inviter des proches, l’agenda commun et les tâches communes font partie de tempo+.": "Inviting people, the shared calendar and shared tasks are part of tempo+.", "Passer à tempo+": "Upgrade to tempo+", "✦ Passer à tempo+": "✦ Upgrade to tempo+", "Tu as reçu un code d’un proche ?": "Got a code from someone?", "Relie-toi à ton ou ta partenaire, ta famille ou tes amis. Pour chacun, tu choisis ce qu’il voit de ton planning : tout, certaines catégories, ou seulement « occupé ».": "Connect with your partner, family or friends. For each person, you choose what they see of your planner: everything, some categories, or only “busy”.", "Des listes de proches pour filtrer l’agenda commun et inviter tout le monde d’un geste dans une tâche.": "Lists of people to filter the shared calendar and invite everyone to a task in one tap.", "Personne pour l’instant": "Nobody yet", "Crée par exemple « Couple », « Famille » et « Amis ».": "For example, create “Couple”, “Family” and “Friends”.", "Nouveau groupe": "New group", "Modifier le groupe": "Edit group", "Membres": "Members", "Invite d’abord des proches : ils apparaîtront ici.": "Invite people first: they will show up here.", "Couple": "Couple", "Amis": "Friends", "Autre": "Other", "Tout le monde": "Everyone", "Ensemble": "Together", "+ Tâche commune": "+ Shared task", "Touche une ligne pour créer une tâche commune à cette heure, ou un moment vert où tout le monde est libre.": "Tap a row to create a shared task at that time, or a green slot where everyone is free.", "Aucun moment libre pour tout le monde": "No time when everyone is free", "Voir les plannings de tout le monde, l’un sous l’autre": "See everyone’s planners, one under the other", "Une ligne par personne, et en vert les moments où vous êtes tous libres. Touche un trou vert pour créer une tâche commune.": "One row per person, and in green the times when you’re all free. Tap a green gap to create a shared task.", "L’agenda commun fait partie de tempo+ Duo et Famille.": "The shared calendar is part of tempo+ Duo and Family.", "Invite un proche depuis Partage › Mes proches pour voir ses disponibilités ici.": "Invite someone from Sharing › My people to see their availability here.", "Créer un compte": "Create an account", "Les comptes Tempo arrivent bientôt.": "Tempo accounts are coming soon.", "Crée ton compte gratuit, puis invite tes proches.": "Create your free account, then invite your people.", "(tâche commune, facultatif)": "(shared task, optional)", "Avec…": "With…", "Seules ces personnes verront la tâche et la recevront dans leur planning.": "Only these people will see the task and get it in their planner.", "Les créneaux proposés tiennent compte de leurs disponibilités.": "Suggested slots take their availability into account.", "Tout le monde est libre": "Everyone is free", "Voir en grand et choisir sur l’agenda commun": "Open the shared calendar to pick a time", "Se termine un autre jour": "Ends on another day", "Pour un déplacement, un séminaire, une garde de nuit…": "For a trip, a seminar, a night shift…", "Le créneau est bloqué du début à la fin, nuits comprises.": "The slot is blocked from start to end, nights included.", "Fin le": "Ends on", "Plusieurs jours": "Several days", "Offres tempo+": "tempo+ plans", "Annuel · 2 mois offerts": "Yearly · 2 months free", "Mensuel": "Monthly", "Gratuit": "Free", "Offre actuelle": "Current plan", "Inclus": "Included", "Le plus choisi": "Most popular", "Le planning reste gratuit. tempo+ ajoute le partage avec tes proches, l’agenda commun et la synchro avec tes autres agendas.": "The planner stays free. tempo+ adds sharing with your people, the shared calendar and sync with your other calendars.", "Planning intelligent et suggestions": "Smart planner and suggestions", "Dictée vocale et notifications": "Voice input and notifications", "Lieux et personnes, mémoire": "Places and people, memory", "Synchro sur 2 appareils": "Sync on 2 devices", "Tout le gratuit, sur tous tes appareils": "Everything in Free, on all your devices", "Lien d’abonnement Google, Apple, Outlook": "Subscription link for Google, Apple, Outlook", "Statistiques sur 12 mois, thèmes en plus": "12-month statistics, extra themes", "Synchro Google et Outlook (bientôt)": "Google and Outlook sync (soon)", "Tout Solo, pour 2 comptes": "Everything in Solo, for 2 accounts", "Agenda commun, une ligne par personne": "Shared calendar, one row per person", "Tâches communes avec créneaux suggérés": "Shared tasks with suggested slots", "Alerte « créneau pris par… »": "“Slot taken by…” alerts", "Tout Duo, jusqu’à 6 comptes": "Everything in Duo, up to 6 accounts", "Groupes illimités : couple, famille, amis": "Unlimited groups: couple, family, friends", "Trajets en temps réel (bientôt)": "Real-time travel (soon)", "Équipe : 3,49 € par personne et par mois, à partir de 3 personnes. Paiement sécurisé par Stripe, résiliable en un clic. Tes proches invités peuvent garder un compte gratuit.": "Team: €3.49 per person per month, from 3 people. Secure payment by Stripe, cancel in one click. People you invite can keep a free account.", "Bienvenue dans tempo+ !": "Welcome to tempo+!", "Le paiement arrive très bientôt": "Payment is coming very soon", "Crée d’abord ton compte gratuit": "Create your free account first", "Paiement indisponible pour le moment": "Payment unavailable right now", "Ton offre : Gratuit": "Your plan: Free", "Voir les offres": "See plans", "Agenda commun, tâches communes, lien d’abonnement…": "Shared calendar, shared tasks, subscription link…", "Agenda commun, tâches communes et lien d’abonnement activés.": "Shared calendar, shared tasks and subscription link enabled.", "Réglage enregistré": "Setting saved", "Groupe supprimé": "Group deleted", "Invitation envoyée": "Invitation sent", "Vous ne verrez plus vos plannings l’un l’autre. Vos tâches ne sont pas touchées.": "You won’t see each other’s planners anymore. Your tasks stay untouched.", "Conseil : pour des amis, montre plutôt « occupé » seulement.": "Tip: for friends, rather show “busy” only.", "Conseil : en couple ou en famille, on montre souvent tout son planning.": "Tip: as a couple or family, people often show their whole planner.", "Ce que chacun voit se règle personne par personne, dans « Mes proches ».": "What each person sees is set person by person, in “My people”.",
  // lot 4 : agendas connectés, e-mails, trafic, réorganisation, codes promo
  "Mon compte": "My account", "Créer mon compte ou me connecter": "Create my account or sign in", "Recevoir mon code": "Get my code", "Valider et continuer": "Confirm and continue", "Mon offre": "My plan", "Appareils": "Devices", "Renommer": "Rename", "Se déconnecter de cet appareil": "Sign out on this device", "Code promo ou code testeur": "Promo or tester code", "La création de compte ouvre très bientôt": "Account creation opens very soon", "Créer mon compte": "Create my account", "Vérifie ta boîte mail": "Check your inbox", "Agendas connectés": "Connected calendars", "Résumés par e-mail": "Email summaries", "Trajets et trafic": "Travel and traffic", "Résumé de ma journée": "My daily summary", "Envoyé chaque matin à": "Sent every morning at", "Bilan de la semaine": "Weekly review", "M’envoyer un exemple": "Send me a sample", "Utiliser ma position": "Use my location", "Sinon, je pars de": "Otherwise, I leave from", "Aucun lieu": "No place", "Synchroniser": "Sync now", "Déconnecter": "Disconnect", "Connecter": "Connect", "Non connecté": "Not connected", "Bientôt disponible": "Coming soon", "Réorganise ma semaine": "Reorganize my week", "✦ Réorganise ma semaine": "✦ Reorganize my week", "✦ Réorganise ma semaine en un clic": "✦ Reorganize my week in one click", "Appliquer": "Apply", "Bilan de ta semaine": "Your week in review", "tâches faites": "tasks done", "réussite": "completion", "de travail": "of work", "Mes statistiques": "My statistics", "Aucune tâche en retard, bravo.": "No overdue tasks, well done.", "Activer gratuitement": "Activate for free", "Retirer": "Remove", "Gérer mon abonnement": "Manage my subscription", "Gérer ou résilier": "Manage or cancel", "Rappel trajet": "Travel reminder", "Profite de ton tempo+": "Enjoys your tempo+", "Synchro Google Agenda et Outlook, dans les deux sens": "Two-way Google Calendar and Outlook sync", "Trafic en temps réel et alerte « pars maintenant »": "Live traffic and “leave now” alert", "Réorganise ma semaine en un clic": "Reorganize my week in one click", "Résumé du matin et bilan de la semaine par e-mail": "Morning summary and weekly review by email", "Lien d’abonnement, statistiques sur 12 mois": "Subscription link, 12-month statistics", "Tout le gratuit, sur tous tes appareils": "Everything in Free, on all your devices", "Groupes : couple, famille, amis": "Groups: couple, family, friends", "Chacun garde son planning privé": "Everyone keeps their planner private", "Code offert": "Gift code", "Paiement mensuel": "Monthly billing", "Paiement annuel": "Annual billing", "Google Agenda": "Google Calendar", "Le dimanche à 18 h, avec tempo+": "Sundays at 6 pm, with tempo+",
  // dictée vocale et installation
  'Touche le micro de ton clavier et dis ta tâche.': 'Tap your keyboard’s microphone and say your task.', 'Appuie deux fois sur la touche Fn (ou 🌐) pour dicter avec ton Mac.': 'Press the Fn (or 🌐) key twice to dictate with your Mac.',
  'Appuie sur Windows + H pour dicter avec Windows.': 'Press Windows + H to dictate with Windows.', 'Utilise la dictée de ton système pour remplir ce champ.': 'Use your system’s dictation to fill in this field.',
  'Tu peux aussi commencer par « Objectif » ou « Habitude ».': 'You can also start with “Goal” or “Habit”.', 'Continuer': 'Continue', 'Ta tâche, un objectif ou une habitude': 'Your task, a goal or a habit',
  'Ton navigateur ne peut pas faire la dictée : utilise celle de ton système': 'Your browser can’t do voice input: use your system’s dictation',
  'Note': 'Note', '(facultatif)': '(optional)', 'Code de la porte, questions à poser, infos utiles…': 'Door code, questions to ask, useful info…', 'Durée en minutes (facultatif)': 'Duration in minutes (optional)',
  'Tempo est installé': 'Tempo is installed', 'Installer Tempo': 'Install Tempo', 'Compris': 'Got it', 'Application': 'App', 'Installer': 'Install', 'Essayer': 'Try it', 'Ouvrir': 'Open',
  'Tempo est installé sur cet appareil': 'Tempo is installed on this device', 'Installer Tempo sur cet appareil': 'Install Tempo on this device',
  'Une icône sur ton écran d’accueil ou ton bureau, et Tempo s’ouvre comme une vraie application, même hors ligne.': 'An icon on your home screen or desktop, and Tempo opens like a real app, even offline.',
  'Bouton micro ou touche V : « Dentiste jeudi 14 h, rappel la veille ».': 'Mic button or V key: “Dentist Thursday 2pm, remind me the day before”.',
  'Aide, guide et questions fréquentes': 'Help, guide and FAQ',
  'Dans Safari, touche le bouton Partager puis « Sur l’écran d’accueil ».': 'In Safari, tap the Share button, then “Add to Home Screen”.',
  'Ouvre le menu ⋮ du navigateur puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».': 'Open the browser’s ⋮ menu, then “Install app” or “Add to Home screen”.',
  'Firefox ne sait pas installer d’application web : ouvre Tempo dans Chrome ou Edge, puis clique sur l’icône d’installation dans la barre d’adresse.': 'Firefox can’t install web apps: open Tempo in Chrome or Edge, then click the install icon in the address bar.',
  'Dans Safari, menu Fichier puis « Ajouter au Dock ».': 'In Safari, open the File menu, then “Add to Dock”.',
  'Clique sur l’icône d’installation à droite de la barre d’adresse, ou ouvre le menu du navigateur puis « Installer Tempo ».': 'Click the install icon on the right of the address bar, or open the browser menu, then “Install Tempo”.',
  'Dicter une tâche': 'Dictate a task', 'Dicter une tâche (touche V)': 'Dictate a task (V key)', 'Ajouter une tâche à la voix': 'Add a task by voice', 'Dictée vocale': 'Voice input',
  'Je t’écoute…': 'Listening…', 'Par exemple : « Dentiste jeudi à 14 h pendant une heure, rappel la veille »': 'For example: “Dentist Thursday at 2pm for one hour, remind me the day before”',
  'La reconnaissance vocale est faite par ton navigateur (Google, Apple ou Microsoft).': 'Speech recognition is done by your browser (Google, Apple or Microsoft).',
  'La dictée n’est pas disponible sur ce navigateur : utilise le micro de ton clavier': 'Voice input isn’t available in this browser: use your keyboard’s microphone',
  'Autorise le micro pour Tempo dans ton navigateur': 'Allow the microphone for Tempo in your browser', 'La dictée a besoin d’une connexion internet': 'Voice input needs an internet connection',
  'Je n’ai rien entendu, réessaie': 'I didn’t hear anything, try again',
  // navigation et structure
  'Aller au contenu': 'Skip to content', 'Navigation': 'Navigation', 'Navigation principale': 'Main navigation', 'Mon compte': 'My account',
  'Dashboard': 'Dashboard', 'Accueil': 'Home', 'Journée': 'Day', 'Semaine': 'Week', 'Mois': 'Month', 'Année': 'Year', 'Statistiques': 'Statistics',
  'Objectifs et habitudes': 'Goals & habits', 'Partage': 'Sharing', 'Réglages': 'Settings', 'Plus': 'More', 'Catégories': 'Categories', 'Thème': 'Theme',
  'Tempo a besoin de JavaScript pour fonctionner.': 'Tempo needs JavaScript to work.',
  // thèmes et couleurs
  'Sombre': 'Dark', 'Clair': 'Light', 'Anti lumière bleue': 'Blue-light filter', 'Pastel': 'Pastel',
  'Bleu-vert': 'Teal', 'Bleu': 'Blue', 'Violet': 'Purple', 'Ambre': 'Amber', 'Corail': 'Coral',
  // catégories et exemple
  'Pro': 'Work', 'Perso': 'Personal', 'Sport': 'Sport', 'Anglais': 'English', 'Famille': 'Family', 'Santé': 'Health',
  'Rédiger le rapport client': 'Write the client report', 'Point équipe': 'Team meeting', 'Préparer la présentation': 'Prepare the presentation',
  'Course à pied': 'Running', 'Cours d’anglais': 'English lesson', 'Courses': 'Groceries', 'Trier les mails': 'Sort emails',
  'Appeler le plombier': 'Call the plumber', 'Supermarché': 'Supermarket', 'Séminaire équipe': 'Team seminar', 'Préparer le devis client': 'Prepare the client quote',
  'Préparer le salon pro': 'Prepare the trade show', 'Concevoir le kakémono': 'Design the roll-up banner', 'Imprimer les flyers': 'Print the flyers',
  'Préparer la démo': 'Prepare the demo', 'Réserver le stand': 'Book the stand', 'Construire les slides': 'Build the slides', 'Rassembler les chiffres': 'Gather the figures',
  'Répéter à voix haute': 'Rehearse out loud', 'Relecture finale': 'Final proofreading', 'Relire les notes de réunion': 'Read the meeting notes',
  'Rédiger la synthèse': 'Write the summary', 'Structurer le plan': 'Outline the plan', 'Mettre en forme': 'Format it', 'Cinéma': 'Cinema',
  'Congés d’été': 'Summer leave', 'Parc de la Tête d’Or': 'Tête d’Or park', 'Anniv. Maman': 'Mum’s birthday', 'Anniv. Léa': 'Léa’s birthday',
  'Méditation': 'Meditation', 'Lecture 20 min': 'Reading 20 min', 'Lancer mon site': 'Launch my website', 'Boire 1,5 L d’eau': 'Drink 1.5 L of water',
  'Choisir le nom de domaine ; 30\nRédiger la page d’accueil ; 90\nMettre en ligne ; 45': 'Choose the domain name ; 30\nWrite the home page ; 90\nGo live ; 45',
  // fêtes, fériés, vacances
  'Saint-Valentin': 'Valentine’s Day', 'Réveillon': 'Christmas Eve', 'Saint-Sylvestre': 'New Year’s Eve', "Jour de l'an": 'New Year’s Day', 'Lundi de Pâques': 'Easter Monday',
  'Fête du travail': 'Labour Day', 'Victoire 1945': 'Victory in Europe Day', 'Ascension': 'Ascension Day', 'Lundi de Pentecôte': 'Whit Monday', 'Fête nationale': 'Bastille Day',
  'Assomption': 'Assumption Day', 'Toussaint': 'All Saints’ Day', 'Armistice': 'Armistice Day', 'Noël': 'Christmas', 'Hiver': 'Winter', 'Printemps': 'Spring', 'Été': 'Summer',
  'Férié': 'Public holiday', 'Fêtes et fériés': 'Celebrations & public holidays', 'Vacances scolaires': 'School holidays', 'Anniversaires': 'Birthdays', 'Anniversaire': 'Birthday',
  'Mes congés': 'My time off', 'Congé': 'Time off', 'Vacances': 'Holidays', 'Période': 'Period', 'Zone scolaire': 'School zone',
  'Zone A · Lyon, Bordeaux, Grenoble…': 'Zone A · Lyon, Bordeaux, Grenoble…', 'Zone B · Lille, Nantes, Strasbourg…': 'Zone B · Lille, Nantes, Strasbourg…', 'Zone C · Paris, Toulouse, Montpellier…': 'Zone C · Paris, Toulouse, Montpellier…',
  // boutons communs
  'Ajouter': 'Add', '+ Ajouter': '+ Add', 'Annuler': 'Cancel', 'Fermer': 'Close', 'Enregistrer': 'Save', 'Supprimer': 'Delete', 'Modifier': 'Edit', 'Créer': 'Create', 'OK': 'OK',
  'Valider': 'Confirm', 'Continuer': 'Continue', 'Commencer': 'Get started', 'Accepter': 'Accept', 'Refuser': 'Decline', 'Ignorer': 'Ignore', 'Effacer': 'Erase', 'Restaurer': 'Restore',
  'Télécharger': 'Download', 'Envoyer': 'Send', 'Afficher': 'Show', 'Activer': 'Enable', 'Tout voir': 'See all', 'Voir l’année →': 'See the year →', 'Voir le tableau': 'Show the table',
  'Maintenant': 'Now', 'Pause': 'Pause', 'Reprendre': 'Resume', 'Terminer': 'Finish', 'Marquer faite': 'Mark as done', '▶ Démarrer': '▶ Start', '✓ Faite': '✓ Done', 'Prête': 'Ready',
  'Grille': 'Grid', 'Liste': 'List', 'Affichage': 'View', 'Choisir…': 'Choose…', 'Rechercher…': 'Search…', 'Rechercher dans la liste': 'Search the list', 'ou': 'or', 'Choisir un fichier': 'Choose a file',
  '+ Tâche': '+ Task', '+ Catégorie': '+ Category', '+ Habitude': '+ Habit', '+ Objectif': '+ Goal', '+ Nouvelle': '+ New', '+ Nouvelle catégorie': '+ New category',
  '+ Poser des congés': '+ Book time off', '+ Anniversaire, événement ou congé': '+ Birthday, event or time off', 'Poser des congés': 'Book time off',
  // jour, semaine, frise
  'Frise du jour': 'Today’s timeline', 'Aujourd’hui': 'Today', 'Demain': 'Tomorrow', 'Hier': 'Yesterday', 'Jour précédent': 'Previous day', 'Jour suivant': 'Next day',
  'Semaine précédente': 'Previous week', 'Semaine suivante': 'Next week', 'Mois précédent': 'Previous month', 'Mois suivant': 'Next month', 'Année précédente': 'Previous year', 'Année suivante': 'Next year',
  'Cette semaine': 'This week', 'Énergie en fondu : plus c’est lumineux, plus tu es efficace': 'Energy fade: the brighter, the more efficient you are', 'Hachures : trajet': 'Hatching: travel',
  'Énergie de la journée': 'Energy over the day', 'Clique un créneau vide pour ajouter une tâche': 'Click an empty slot to add a task',
  'Couleur pleine : à faire · gris : faite ou passée · ↻ pointillé orange : en retard, à reporter · ⚡ : énergie haute. Clique un créneau vide pour ajouter une tâche.': 'Solid colour: to do · grey: done or past · ↻ dashed orange: overdue, to reschedule · ⚡: high energy. Click an empty slot to add a task.',
  'Clique un jour pour y ajouter une tâche, son numéro pour l’ouvrir': 'Click a day to add a task, its number to open it', 'Clique un jour pour y ajouter une tâche, le nom d’un mois pour l’ouvrir.': 'Click a day to add a task, a month’s name to open it.',
  'Aucune tâche ce jour-là.': 'No tasks that day.', 'Clique un créneau pour en ajouter une.': 'Click a slot to add one.', 'Périodes en cours': 'Ongoing periods', 'Périodes': 'Periods',
  'Rien de prévu pour le reste de la journée.': 'Nothing planned for the rest of the day.', 'Ton planning est vide.': 'Your planner is empty.', 'Ajouter ma première tâche': 'Add my first task',
  'Rien en cours': 'Nothing in progress', 'En cours': 'In progress', 'À venir': 'Coming up', 'Rappel trajet': 'Travel reminder', 'Journée chargée': 'Busy day', 'Alléger': 'Lighten',
  'Habitudes': 'Habits', 'Tâches': 'Tasks', 'Tâche': 'Task', 'Lever': 'Wake-up', 'Coucher': 'Bedtime', 'Sommeil': 'Sleep', 'Petit-déjeuner': 'Breakfast', 'Déjeuner': 'Lunch', 'Dîner': 'Dinner',
  'Pas de repas': 'No meal', 'Tempo ne propose jamais de tâche pendant tes repas. Choisis « Pas de repas » pour libérer ce créneau.': 'Tempo never suggests tasks during your meals. Choose “No meal” to free that slot.', 'Modifier pour ce jour': 'Edit for this day', 'Enregistrer pour ce jour': 'Save for this day', 'Revenir aux horaires habituels': 'Back to my usual times',
  'Ces horaires ne valent que pour ce jour. Tes horaires habituels restent dans Réglages.': 'These times apply to this day only. Your usual times stay in Settings.',
  'Par heure': 'By time', 'Par importance': 'By importance', 'Par catégorie': 'By category', 'Par durée': 'By duration',
  'Pour réordonner, ouvre une tâche : ses sous-tâches se déplacent avec ↑ ↓ ou en les glissant.': 'To reorder, open a task: its subtasks move with ↑ ↓ or by dragging them.',
  'gris : déjà pris · couleur : ta tâche': 'grey: already taken · colour: your task', 'importance haute': 'high importance', 'importance basse': 'low importance', 'non déplaçable': 'not movable',
  'Ajouter une sous-tâche': 'Add a subtask', 'Nouvelle sous-tâche': 'New subtask', 'Durée en minutes': 'Duration in minutes', 'Envoyer à quelqu’un': 'Send to someone', 'Reporter': 'Reschedule',
  'Temps restant': 'Time left', 'Saisie rapide d’une tâche': 'Quick task entry', 'Y aller avec Waze': 'Go with Waze', 'Google Maps': 'Google Maps',
  'Choisir la durée': 'Choose the duration', 'Choisir l’heure': 'Choose the time', 'Choisir une durée': 'Choose a duration', 'Choisir une heure': 'Choose a time', 'Durées': 'Durations', 'Heures': 'Hours',
  'Prochain créneau libre': 'Next free slot',
  // tâches en retard et report
  'Tâches en retard': 'Overdue tasks', 'Choisis quoi faire pour chacune': 'Choose what to do with each one', 'Reporter…': 'Reschedule…', 'Ignorer la sélection': 'Ignore selection',
  'Quand la refaire ?': 'When to do it again?', 'Le plus pertinent': 'Most relevant', 'Tempo propose les meilleurs créneaux': 'Tempo suggests the best slots', 'Je choisis': 'I choose',
  'Le jour et l’heure de mon choix': 'The day and time of my choice', '· le plus pertinent': '· most relevant', '· voici où elle se place': '· here is where it goes', '← ici': '← here',
  'Créneau libre, rien n’est décalé.': 'Free slot, nothing is moved.', 'Report terminé': 'Rescheduling done', 'Aucune tâche reportée.': 'No task rescheduled.', 'Voir dans le planning': 'See it in the planner',
  'Passer': 'Skip', 'Aucun créneau libre sur 7 jours': 'No free slot in the next 7 days', 'Aucun créneau libre sur 7 jours : choisis toi-même.': 'No free slot in the next 7 days: choose yourself.',
  // modale tâche
  'Nouvelle tâche': 'New task', 'Modifier la tâche': 'Edit task', 'Titre': 'Title', 'Catégorie': 'Category', 'Durée': 'Duration', 'Toute la journée': 'All day',
  'Pour un salon, un déménagement, une journée off…': 'For a trade show, a move, a day off…', 'Le jour entier est réservé : rien d’autre n’y sera proposé.': 'The whole day is booked: nothing else will be suggested.',
  'Nouvelle catégorie': 'New category', 'Nom, par exemple Famille': 'Name, for example Family', 'Couleur': 'Colour', 'Les couleurs déjà prises sont grisées.': 'Colours already used are greyed out.',
  'Importance': 'Importance', 'Basse': 'Low', 'Normale': 'Normal', 'Haute': 'High', 'Énergie demandée': 'Energy needed', 'Moyenne': 'Medium',
  'Déplaçable': 'Movable', 'Tempo peut la décaler si la journée déborde.': 'Tempo can move it if the day overflows.', 'Rendez-vous fixe : elle ne bouge jamais.': 'Fixed appointment: it never moves.',
  'Récurrente': 'Recurring', 'Répéter': 'Repeat', 'Tous les': 'Every', 'Chaque jour': 'Every day', 'Chaque semaine': 'Every week', 'Chaque mois': 'Every month', 'Chaque année': 'Every year',
  'Jours': 'Days', 'Jusqu’à quand ?': 'Until when?', 'Sans fin': 'Forever', 'Se répète toujours': 'Repeats forever', 'Jusqu’à une date': 'Until a date', 'S’arrête au jour choisi': 'Stops on the chosen day',
  'Rappels': 'Reminders', '(autant que tu veux)': '(as many as you like)', 'minutes avant': 'minutes before', 'heures avant': 'hours before', 'jours avant': 'days before', 'Durée du rappel': 'Reminder delay',
  'Aucun rappel': 'No reminder', 'Au début': 'At the start', 'La veille': 'The day before', 'Le jour même': 'The same day', 'Une semaine avant': 'One week before',
  'Séquence de travail': 'Work sequence', 'Sans séquence': 'No sequence', '30 min · 5 min de pause': '30 min · 5 min break',
  'Adresse (facultatif)': 'Address (optional)', 'Tape une adresse, ex. 10 rue de la Paix Lyon': 'Type an address, e.g. 10 rue de la Paix Lyon', 'Trajet (min)': 'Travel (min)',
  '✓ Adresse précise : Waze ira au bon endroit': '✓ Precise address: Waze will go to the right place',
  'Quand la faire ?': 'When to do it?', 'Tempo me propose': 'Tempo suggests', 'Les meilleurs créneaux libres': 'The best free slots', 'Je choisis moi-même': 'I choose myself',
  'Jour': 'Day', 'Heure': 'Time', 'Créneau libre.': 'Free slot.', 'Cette fois': 'This time', 'Toute la série': 'The whole series', 'Portée de la modification': 'Scope of the change',
  '· recommandé': '· recommended', 'Planifier': 'Schedule', 'Ajouter une tâche': 'Add a task',
  'Ton énergie est haute à ce moment': 'Your energy is high at that time', 'Bon accord avec ton énergie': 'Good match with your energy', 'Libre aujourd’hui, sans rien décaler': 'Free today, nothing moved',
  'Journée légère, peu de charge': 'Light day, low load', 'Créneau libre, énergie correcte': 'Free slot, decent energy',
  'Séquence de travail (Pomodoro)': 'Work sequence (Pomodoro)', 'Pomodoro classique · 25 min, pause 5, longue pause 15': 'Classic Pomodoro · 25 min, 5 min break, 15 min long break',
  'Personnalisée…': 'Custom…', 'Ta séquence': 'Your sequence', 'Travail': 'Work', 'Aucune': 'None', 'Longue pause tous les': 'Long break every', 'Jamais': 'Never', 'Longue pause': 'Long break',
  'Séquence terminée': 'Sequence finished', 'Encore 5 minutes': '5 more minutes', 'Ta journée': 'Your day', 'Rien de prévu : journée libre': 'Nothing planned: free day',
  'Ouvre Tempo pour les reporter en un clic': 'Open Tempo to reschedule them in one click',
  'Colonne de titre introuvable dans ce fichier': 'No title column found in this file', 'Aucune tâche à importer dans ce fichier': 'No task to import in this file',
  'Événements, répétitions et listes de tâches (VTODO) compris.': 'Events, repeats and task lists (VTODO) included.', 'Importer depuis Todoist, TickTick ou un tableur (.csv)': 'Import from Todoist, TickTick or a spreadsheet (.csv)',
  'Todoist : Paramètres › Sauvegardes, ou « Exporter en CSV » sur un projet. TickTick : Paramètres › Compte › Générer une sauvegarde. Les tâches sans date sont placées sur tes meilleurs créneaux.': 'Todoist: Settings › Backups, or “Export as CSV” on a project. TickTick: Settings › Account › Generate backup. Tasks without a date are placed in your best slots.',
  'Tâches importées': 'Imported tasks', 'Importé': 'Imported', 'Agenda importé': 'Imported calendar', '« Dentiste jeudi 14h 1h rappel la veille »': '“Dentist Thursday 2pm 1h remind the day before”',
  // autres modales
  'Modifier la catégorie': 'Edit category', 'Nom': 'Name', 'Anniversaire, événement ou congé': 'Birthday, event or time off', 'Type': 'Type', 'Date': 'Date', 'Début': 'Start', 'Fin': 'End',
  'Anniversaire (chaque année)': 'Birthday (every year)', 'Fête ou événement (chaque année)': 'Celebration or event (every year)', 'Période (séminaire, déplacement…)': 'Period (seminar, trip…)',
  'Anniv. Julie': 'Julie’s birthday', 'E-mail de la personne': 'Person’s email', 'prenom@exemple.fr': 'firstname@example.com', 'Message': 'Message', 'Tu es dispo ?': 'Are you free?',
  'Seule cette tâche est envoyée : ton planning reste privé.': 'Only this task is sent: your planner stays private.',
  'Lui confier la tâche (elle quitte mon planning une fois acceptée)': 'Hand the task over (it leaves my planner once accepted)',
  'La personne reçoit un e-mail avec un lien pour accepter ou refuser, même sans compte Tempo.': 'The person gets an email with a link to accept or decline, even without a Tempo account.',
  'Ta messagerie s’ouvre avec un message prêt, et un fichier .ics est téléchargé à joindre : il ajoute le créneau à n’importe quel agenda.': 'Your email app opens with a ready message, and an .ics file is downloaded to attach: it adds the slot to any calendar.',
  'Nouvel objectif': 'New goal', 'Objectif': 'Goal', 'Échéance': 'Deadline', 'Étapes, une par ligne : nom ; durée en minutes': 'Steps, one per line: name ; duration in minutes',
  'Nouvelle habitude': 'New habit', 'Supprimer une tâche récurrente': 'Delete a recurring task', 'Cette fois seulement': 'This time only',
  'Supprimer la catégorie ?': 'Delete the category?', 'Elle ne contient aucune tâche.': 'It contains no tasks.', 'Effacer toutes les données ?': 'Erase all data?',
  'Toutes tes tâches, catégories et réglages seront supprimés de cet appareil. Pense à télécharger une sauvegarde avant.': 'All your tasks, categories and settings will be deleted from this device. Download a backup first.',
  'Restaurer cette sauvegarde ?': 'Restore this backup?',
  // objectifs
  'Objectifs': 'Goals', 'Habitudes et séries': 'Habits and streaks', 'Répartir dans mon planning': 'Spread across my planner', 'à placer': 'to schedule', 'jours d’affilée': 'days in a row',
  // statistiques
  'Bilan': 'Summary', 'Charge de travail': 'Workload', 'Où passe ton temps': 'Where your time goes', 'Estimé ou réel : où tu te trompes': 'Estimated vs actual: where you misjudge',
  'Heures par semaine': 'Hours per week', 'Durée de sommeil par nuit': 'Sleep per night', 'Charge de travail par jour': 'Workload per day', 'Temps réalisé par catégorie': 'Time spent by category',
  'Écart entre durée estimée et durée réelle': 'Gap between estimated and actual duration', 'Réalisé': 'Done', 'Prévu': 'Planned', 'Réel': 'Actual', 'Écart': 'Gap', 'Fois': 'Times',
  'Moy. / tâche': 'Avg / task', 'Part': 'Share', 'Estimé': 'Estimated', 'Ta catégorie principale est': 'Your main category is', 'Ta charge moyenne est de': 'Your average load is',
  ': il te reste de la marge.': ': you still have some slack.', ': c’est soutenu.': ': that’s intense.', 'Tu as réalisé': 'You completed', 'de travail réalisé': 'of work done',
  'des tâches prévues faites': 'of planned tasks done', 'en moyenne': 'on average', 'en moyenne par type de tâche': 'on average per task type', 'plus long': 'longer', 'plus rapide': 'faster',
  'tâches terminées': 'tasks completed', 'Tu dors en moyenne': 'You sleep on average', 'par nuit': 'per night', 'Régularité du coucher :': 'Bedtime regularity:', 'assez régulière': 'fairly regular',
  'très régulière': 'very regular', 'irrégulière': 'irregular', 'Jour le plus chargé :': 'Busiest day:', 'une seule tâche': 'a single task',
  ') : Tempo prévoit déjà plus de temps pour cette tâche.': '): Tempo already plans more time for this task.',
  'Charge = temps planifié (tâches et trajets) par rapport à ton temps disponible de la journée.': 'Load = planned time (tasks and travel) compared with your available time in the day.',
  'D’après tes horaires de lever et de coucher (Réglages et modifications jour par jour). Les nuits courtes sont mises en avant.': 'Based on your wake-up and bedtime (Settings and day-by-day changes). Short nights are highlighted.',
  'par rapport à la période précédente.': 'compared with the previous period.', 'd’estimations justes (à 20 % près)': 'accurate estimates (within 20%)',
  // partage
  'Partager mon planning': 'Share my planner', 'Avec qui': 'With whom', 'Ce que la personne voit': 'What the person sees', 'Tout le planning, avec les détails': 'The whole planner, with details',
  'Seulement les créneaux pris, sans détail': 'Only busy slots, no details', 'Seulement certaines catégories': 'Only some categories', 'Partages actifs': 'Active shares', 'Aucun partage pour l’instant.': 'No shares yet.',
  'Tâches envoyées': 'Sent tasks', 'Tâches reçues': 'Received tasks', 'Rien d’envoyé pour l’instant.': 'Nothing sent yet.', 'Exporter ce partage en .ics': 'Export this share as .ics',
  'La personne voit seulement « occupé » sur tes créneaux : idéal pour trouver un moment commun sans rien dévoiler.': 'The person only sees “busy” on your slots: ideal to find a common time without revealing anything.',
  'Le partage par lien en direct arrive quand le serveur est branché. En attendant, l’export .ics fonctionne avec Google Agenda, Outlook et Apple Calendrier.': 'Live link sharing arrives once the server is connected. Meanwhile, the .ics export works with Google Calendar, Outlook and Apple Calendar.',
  'Pour envoyer': 'To send', 'sans partager ton planning : ouvre la tâche puis « Envoyer à quelqu’un ». La personne reçoit le créneau par e-mail et peut l’accepter, même sans compte.': 'without sharing your planner: open the task then “Send to someone”. The person receives the slot by email and can accept it, even without an account.',
  'une seule tâche': 'a single task', 'Arrêter': 'Stop', 'Copier le lien': 'Copy the link', 'Inviter': 'Invite',
  // réglages
  'Apparence': 'Appearance', 'Couleur de mise en avant': 'Highlight colour', 'Taille du texte': 'Text size', 'Mode daltonien (motifs sur les catégories)': 'Colour-blind mode (patterns on categories)',
  'Langue': 'Language', 'Français': 'Français', 'English (partiel)': 'English', 'English': 'English', 'Mon rythme et mes rappels': 'My rhythm and reminders', 'Ville, pour les vacances scolaires': 'City, for school holidays',
  'Notifications du navigateur': 'Browser notifications', 'Notifications que je veux recevoir': 'Notifications I want to receive', 'Rappel par défaut des nouvelles tâches': 'Default reminder for new tasks',
  'Rappel des anniversaires': 'Birthday reminder', 'Rappels de mes tâches': 'My task reminders', 'Ceux que tu choisis pour chaque tâche (15 min, 1 h, la veille…)': 'The ones you choose for each task (15 min, 1 h, the day before…)',
  'Début d’une tâche': 'Task start', 'À l’heure prévue': 'At the planned time', 'Fin imminente': 'Ending soon', '5 minutes avant la fin d’une tâche ou du minuteur': '5 minutes before a task or the timer ends',
  'Heure de départ': 'Departure time', 'Quand il faut partir pour une tâche avec trajet': 'When you need to leave for a task with travel', 'Résumé du matin': 'Morning summary', 'Le programme du jour, au lever': 'The day’s plan, when you wake up',
  'Un rappel à 18 h s’il reste des tâches à reporter': 'A reminder at 6 pm if tasks need rescheduling', 'Selon le délai choisi plus bas': 'According to the delay chosen below',
  'Compte et données': 'Account and data', 'Exporter mon planning (.ics)': 'Export my planner (.ics)', 'Importer un agenda (.ics de Google, Outlook, Apple)': 'Import a calendar (.ics from Google, Outlook, Apple)',
  'Sauvegarde complète (.json)': 'Full backup (.json)', 'Effacer toutes mes données de cet appareil': 'Erase all my data from this device', 'À propos': 'About', 'Se déconnecter': 'Sign out',
  'Mode local : tes données restent sur cet appareil. Les comptes arrivent quand le serveur est branché.': 'Local mode: your data stays on this device. Accounts arrive once the server is connected.',
  'Mode local ·': 'Local mode ·', 'Mode local': 'Local mode', 'Polices Inter et Space Grotesk sous licence SIL Open Font License 1.1.': 'Inter and Space Grotesk fonts under the SIL Open Font License 1.1.',
  'Tempo fonctionne d’abord sur ton appareil : rien ne part sur Internet sans compte. Aucun traceur publicitaire, aucune police ou ressource chargée depuis un autre site.': 'Tempo works on your device first: nothing goes online without an account. No ad trackers, no fonts or resources loaded from another site.',
  'Afficher': 'Show', 'Mes congés 2026': 'My time off 2026', 'jours ouvrés posés': 'working days booked',
  // mode exemple
  'Mode exemple': 'Sample mode', '· ces données sont fictives, ton vrai planning est à l’abri.': '· this data is made up, your real planner is safe.', 'Revenir à mon planning': 'Back to my planner',
  'Mode exemple : explore librement, rien ne touche ton planning': 'Sample mode: explore freely, nothing touches your planner', 'Retour à ton planning': 'Back to your planner',
  'Tu es en mode exemple': 'You are in sample mode', 'Les données affichées sont fictives.': 'The data shown is made up.',
  // accueil et compte
  'Ton temps, enfin bien rangé': 'Your time, finally in order', 'Tempo apprend combien de temps prennent vraiment tes tâches et les place au meilleur moment de ta journée.': 'Tempo learns how long your tasks really take and places them at the best time of your day.',
  'Continuer avec Google': 'Continue with Google', 'E-mail': 'Email', 'Recevoir un code': 'Get a code', 'Essayer sans compte': 'Try without an account', 'Code reçu par e-mail': 'Code received by email',
  'Renvoyer un code': 'Resend a code', 'Changer d’adresse': 'Change address', 'Pense à regarder dans les indésirables.': 'Check your spam folder too.', 'Nous avons envoyé un': 'We sent a',
  'code à 6 chiffres': '6-digit code', 'à': 'to', '. Il est valable 10 minutes.': '. It is valid for 10 minutes.', 'Faisons connaissance': 'Let’s get to know each other',
  'Deux réponses pour régler tes vacances et ton planning.': 'Two answers to set up your holidays and planner.', 'Prénom': 'First name',
  'Tes données restent sur cet appareil. Tu pourras créer un compte plus tard pour les synchroniser.': 'Your data stays on this device. You can create an account later to sync it.',
  'Découvrir d’abord avec un exemple (tu reviens à ton planning vide en un clic)': 'Explore a sample first (back to your empty planner in one click)',
  // messages (toasts)
  '10 rappels au maximum': '10 reminders maximum', 'Adresse confirmée, tu es connecté(e)': 'Address confirmed, you are signed in', 'Ajouté': 'Added', 'Ajoutée à ton planning, la personne est prévenue': 'Added to your planner, the person has been notified',
  'Ce fichier n’est pas une sauvegarde Tempo': 'This file is not a Tempo backup', 'Choisis au moins une catégorie': 'Choose at least one category', 'Coche au moins une tâche': 'Tick at least one task',
  'Donne un nom à la nouvelle catégorie': 'Name the new category', 'Déconnecté. Tes données restent sur cet appareil.': 'Signed out. Your data stays on this device.',
  'E-mail non envoyé : le lien est copié, colle-le dans un message': 'Email not sent: the link is copied, paste it into a message', 'Fichier .ics téléchargé : envoie-le ou importe-le dans un agenda': '.ics file downloaded: send it or import it into a calendar',
  'Fichier illisible': 'Unreadable file', 'Fichier trop lourd (5 Mo maximum)': 'File too large (5 MB maximum)', 'Horaires habituels rétablis': 'Usual times restored', 'Le code contient 6 chiffres': 'The code has 6 digits',
  'Message prêt dans ta messagerie : joins le fichier .ics téléchargé': 'Message ready in your email app: attach the downloaded .ics file', 'Nouveau code envoyé': 'New code sent', 'Envoi impossible': 'Sending failed',
  'Partage arrêté': 'Sharing stopped', 'Refusé': 'Declined', 'Refusé, la personne est prévenue': 'Declined, the person has been notified', 'Rien de déplaçable aujourd’hui': 'Nothing movable today',
  'Sauvegarde restaurée': 'Backup restored', 'Stockage local plein : exporte tes données depuis Réglages.': 'Local storage full: export your data from Settings.',
  'Ton planning a été modifié sur un autre appareil : version la plus récente chargée.': 'Your planner was changed on another device: latest version loaded.',
  'Tâche ignorée : elle ne sera plus proposée': 'Task ignored: it won’t be suggested again', 'Tâche supprimée': 'Task deleted', 'Une tâche fixe ne peut pas être déplacée': 'A fixed task cannot be moved',
  'Cette invitation n’existe plus': 'This invitation no longer exists', 'Invitation indisponible pour le moment': 'Invitation unavailable right now', 'Code refusé': 'Code rejected',
  'Envoi impossible pour le moment': 'Sending unavailable right now', 'Partage impossible pour le moment': 'Sharing unavailable right now', 'Aucun événement récent trouvé dans ce fichier': 'No recent event found in this file',
  'Pas assez de place avant l’échéance': 'Not enough room before the deadline', 'Terminé': 'Done',
  // erreurs du serveur
  'Adresse e-mail invalide': 'Invalid email address', 'Code expiré : demande un nouveau code': 'Code expired: request a new code', 'Code invalide': 'Invalid code', 'Données invalides': 'Invalid data',
  'Connexion requise': 'Sign-in required', 'Requête refusée': 'Request refused', 'Introuvable': 'Not found', 'Invitation introuvable': 'Invitation not found', 'Partage introuvable': 'Share not found',
  'Trop de demandes, réessaie dans quelques minutes': 'Too many requests, try again in a few minutes', 'Trop de partages aujourd’hui': 'Too many shares today', 'Trop d’envois aujourd’hui': 'Too many sends today',
  'Trop d’essais : demande un nouveau code': 'Too many attempts: request a new code', 'Base de données non branchée': 'Database not connected'
};

// Morceaux remplacés dans un texte plus long (mots entiers uniquement).
const parts = {
  'Aujourd’hui': 'Today', 'aujourd’hui': 'today', 'Demain': 'Tomorrow', 'demain': 'tomorrow', 'Hier': 'Yesterday', 'hier': 'yesterday',
  'férié': 'public holiday', 'Vacances': 'Holidays', 'Charge': 'Load', 'Pars à': 'Leave at', 'pars à': 'leave at', 'trajet': 'travel', 'Passer à': 'Switch to',
  'Repas et sommeil': 'Meals and sleep', ', modifier pour ce jour': ', edit for this day', '· faite': '· done', '· en retard, à reporter': '· overdue, to reschedule',
  'faites': 'done', 'faite': 'done', 'jours': 'days', 'jour': 'day', 'semaines': 'weeks', 'semaine': 'week', 'heures': 'hours',
  'Ponts possibles': 'Possible long weekends', 'Mes congés': 'My time off', 'Lecture': 'Reading', 'tous les jours': 'every day', 'chaque semaine': 'every week', 'chaque mois': 'every month',
  'chaque année': 'every year', 'sans fin': 'forever', 'jusqu’au': 'until', 'tous les': 'every', 'toutes les': 'every', 'mois': 'months', 'rappels': 'reminders', 'avant': 'before',
  'séquence': 'sequence', 'min de travail': 'min work', 'min de pause': 'min break', 'Travail · bloc': 'Work · block', 'Pause': 'Break', 'faits': 'done', 'confiée à': 'handed to',
  'ne bouge pas': 'doesn’t move', 'fixe': 'fixed', 'en cours': 'in progress', 'finit après le coucher': 'ends after bedtime', 'modifié': 'changed', 'toute la journée': 'all day', 'Journée': 'All day',
  'Pro': 'Work', 'Perso': 'Personal', 'Anglais': 'English', 'Courses': 'Groceries', 'Supermarché': 'Supermarket', 'Point équipe': 'Team meeting', 'Préparer la présentation': 'Prepare the presentation',
  'Rédiger le rapport client': 'Write the client report', 'Course à pied': 'Running', 'Cours d’anglais': 'English lesson', 'Trier les mails': 'Sort emails', 'Appeler le plombier': 'Call the plumber',
  'Déjeuner': 'Lunch', 'Dîner': 'Dinner', 'Petit-déjeuner': 'Breakfast', 'Sommeil': 'Sleep', 'Lever': 'Wake-up', 'Noël': 'Christmas', 'Réveillon': 'Christmas Eve', 'Saint-Sylvestre': 'New Year’s Eve',
  'Anniv. Maman': 'Mum’s birthday', 'Anniv. Léa': 'Léa’s birthday', 'Séminaire équipe': 'Team seminar', 'Toussaint': 'All Saints’ Day', 'Hiver': 'Winter', 'Printemps': 'Spring', 'Été': 'Summer',
  'Méditation': 'Meditation', 'zone': 'zone', 'Zone': 'Zone', 'énergie haute': 'high energy', 'libre': 'free', 'pris': 'busy'
};

const rules = [
  [/^(\d+) tâches? replacées? sur ta semaine$/, (m, n) => `${n} task${n > 1 ? 's' : ''} moved within your week`],
  [/^Ta semaine est déjà bien organisée : rien à déplacer$/, 'Your week is already well organized: nothing to move'],
  [/^Pars à (\d\d:\d\d)$/, 'Leave at $1'],
  [/^Offrir tempo\+ \((\d+) places? libres?\)$/, 'Give tempo+ ($1 seat(s) left)'],
  [/^Ton offre actuelle : $/, 'Your current plan: '],
  [/^Je vois (tout son planning|certaines catégories|ses créneaux occupés|rien pour l’instant)$/, (m, a) => 'I see ' + ({ 'tout son planning': 'their whole planner', 'certaines catégories': 'some categories', 'ses créneaux occupés': 'their busy slots', 'rien pour l’instant': 'nothing yet' })[a]],
  [/^Tu es relié\(e\) à (.+) : vous voyez (vos créneaux occupés|vos plannings)$/, (m, a, b) => `You’re connected to ${a}: you see ${b === 'vos plannings' ? 'each other’s planners' : 'each other’s busy slots'}`],
  [/^Proposée à (.+) : chacun peut accepter ou refuser$/, 'Sent to $1: everyone can accept or decline'],
  [/^Retirer (.+) \?$/, 'Remove $1?'],
  [/^Groupe « (.+) » enregistré$/, 'Group “$1” saved'],
  [/^Dans « (.+) »$/, 'In “$1”'],
  [/^Touche un moment sur la ligne d’une journée pour placer « (.+) »\.$/, 'Tap a time on a day row to place “$1”.'],
  [/^(\d+) moments? libres?$/, (m, a) => a + (a === '1' ? ' free slot' : ' free slots')],
  [/^Pris : (.+)$/, 'Busy: $1'],
  [/^Choisir (Solo|Duo|Famille)$/, (m, a) => 'Choose ' + (a === 'Famille' ? 'Family' : a)],
  [/^Changer pour (Solo|Duo|Famille)$/, (m, a) => 'Switch to ' + (a === 'Famille' ? 'Family' : a)],
  [/^jusqu’à (.+)$/, (m, a) => 'until ' + T(a)],
  [/^depuis (.+)$/, (m, a) => 'since ' + T(a)],
  [/^Chaque case compte les jours très chargés \(6 h ou plus, ou journée entière\)\. Touche un mois pour le voir en détail\.$/, 'Each cell counts very busy days (6 h or more, or a full day). Tap a month to see it in detail.'],
  [/^Créneau pris par (.+)$/, (m, a) => 'Slot taken by ' + T(a)],
  [/^Rempli comme la dernière fois : (.+)$/, (m, a) => 'Filled in like last time: ' + a],
  [/^Adresse de « (.+) » reprise de ton répertoire$/, 'Address of “$1” taken from your address book'],
  [/^(\d+) tâche\(s\) mémorisée\(s\) : adresse, catégorie et importance sont reprises quand tu retapes le même titre\.$/, '$1 task(s) remembered: address, category and importance are reused when you type the same title again.'],
  [/^Les 7 prochains jours de (.+)$/, (m, a) => 'Next 7 days for ' + (a === 'mes proches' ? 'my loved ones' : a)],
  [/^« (.+) » enregistré : tape « chez (.+) » ou « (.+) » dans une tâche$/, '“$1” saved: type “at $2” or “$3” in a task'],
  [/^« (.+) » existe déjà dans ton répertoire$/, '“$1” is already in your address book'],
  [/^Bienvenue dans « (.+) » !$/, 'Welcome to “$1”!'],
  [/^Invitation envoyée à (.+) · code (.+)$/, 'Invitation sent to $1 · code $2'],
  [/^Le lien est copié\. Envoie-le à ton proche par SMS ou WhatsApp : (.+) · Ou donne-lui le code (.+), à saisir dans Partage › Mon foyer\. Valable 7 jours\.$/, 'The link is copied. Send it by text or WhatsApp: $1 · Or give them the code $2, to enter in Sharing › My household. Valid for 7 days.'],
  [/^Compris : (.+)$/, (m, a) => 'Understood: ' + a.split(' · ').map(x => T(x)).join(' · ')],
  [/^rappel (.+)$/, (m, a) => 'reminder ' + (a === 'la veille' ? 'the day before' : T(a))],
  [/^lieu : (.+)$/, 'place: $1'],
  [/^(\d+) tâche\(s\) importée\(s\)(?:, (\d+) sans créneau libre)?$/, (m, a, b) => `${a} task(s) imported${b ? `, ${b} without a free slot` : ''}`],
  [/^(\d+) élément\(s\) importé\(s\)(?: dont (\d+) tâche\(s\) placée\(s\))?$/, (m, a, b) => `${a} item(s) imported${b ? `, including ${b} task(s) scheduled` : ''}`],
  [/^(.+) · gardée dans ta liste pour les prochaines tâches\.$/, (m, a) => T(a) + ' · kept in your list for future tasks.'],
  [/^(\d+) min de travail, (\d+) min de pause(?:, longue pause de (\d+) min tous les (\d+) blocs)?(.*)$/, (m, a, b, c, d, e) => `${a} min work, ${b} min break${c ? `, ${c} min long break every ${d} blocks` : ''}${T(e)}`],
  [/^(\d+) blocs$/, '$1 blocks'],
  [/^C’est l’heure : (.+)$/, (m, a) => 'Time for: ' + T(a)],
  [/^(.+) se termine bientôt$/, (m, a) => T(a) + ' ends soon'],
  [/^Fin prévue à (.+)$/, 'Planned end at $1'],
  [/^Pars maintenant : (.+)$/, (m, a) => 'Leave now: ' + T(a)],
  [/^(.*) · (\d+) min de trajet$/, (m, a, b) => `${T(a)} · ${b} min of travel`],
  [/^Au travail : bloc (\d+)$/, 'Back to work: block $1'],
  [/^Longue pause : (\d+) min$/, 'Long break: $1 min'],
  [/^Pause : (\d+) min$/, 'Break: $1 min'],
  [/^(\d+) tâche\(s\) · première à (\d\d:\d\d)(.*)$/, (m, a, b, c) => `${a} task(s) · first at ${b}${T(c)}`],
  [/^dans (\d+) jour\(s\)$/, 'in $1 day(s)'],
  [/^(Travail|Pause|Longue pause) · (\d+) min$/, (m, a, b) => `${T(a)} · ${b} min`],
  [/^(\d+) tâche\(s\) en retard$/, '$1 overdue task(s)'],
  [/^(\d+) tâche\(s\)$/, '$1 task(s)'],
  [/^(.+) de tâches · (.+) libres$/, '$1 of tasks · $2 free'],
  [/^(.+?) et (.+) avant$/, '$1 and $2 before'],
  [/^(\d+(?:[ ,.]\d+)? (?:min|h|jours?|semaines?)) avant$/, (m, a) => T(a) + ' before'],
  [/^Reporter la sélection \((\d+)\)$/, 'Reschedule selection ($1)'],
  [/^Reporter « (.+) »$/, (m, a) => `Reschedule “${T(a)}”`],
  [/^Reporter (.+) à (\d\d:\d\d)$/, (m, a, b) => `Reschedule to ${T(a)} at ${b}`],
  [/^Reporter (.+)$/, (m, a) => 'Reschedule ' + T(a)],
  [/^Proposé : (.+) à (\d\d:\d\d)$/, (m, a, b) => `Suggested: ${T(a)} at ${b}`],
  [/^Prévue (.+?) · reste (.+?)(?: · (\d+) % fait)?$/, (m, a, b, c) => `Planned ${T(a)} · ${b} left${c ? ` · ${c}% done` : ''}`],
  [/^prévue (.+?) · reste (.+?) à faire(?: \((\d+) % déjà fait\))?$/, (m, a, b, c) => `planned ${T(a)} · ${b} left to do${c ? ` (${c}% already done)` : ''}`],
  [/^Tâche (\d+) sur (\d+) · prévue (.+?) · reste (.+?) à faire(?: \((\d+) % déjà fait\))?$/, (m, i, n, a, b, c) => `Task ${i} of ${n} · planned ${T(a)} · ${b} left to do${c ? ` (${c}% already done)` : ''}`],
  [/^Tâche reportée (.+) à (\d\d:\d\d)$/, (m, a, b) => `Task rescheduled to ${T(a)} at ${b}`],
  [/^✓ « (.+) » reportée (.+) à (\d\d:\d\d)$/, (m, a, b, c) => `✓ “${T(a)}” rescheduled to ${T(b)} at ${c}`],
  [/^Reportée (.+) à (\d\d:\d\d)$/, (m, a, b) => `Rescheduled to ${T(a)} at ${b}`],
  [/^Du (.+) au (.+)$/, (m, a, b) => `${T(a)} – ${T(b)}`],
  [/^pour (.+), (.+) de trajet$/, (m, a, b) => `for ${T(a)}, ${b} of travel`],
  [/^tes (\d+) dernières fois : (.+)$/, 'your last $1 times: $2'],
  [/^calée sur tes (\d+) dernières fois$/, 'based on your last $1 times'],
  [/^Proposé (.+) d’après tes (\d+) dernières fois\. Tu restes libre de changer\.$/, 'Suggested $1 based on your last $2 times. You can still change it.'],
  [/^série (\d+) j$/, 'streak $1 d'],
  [/^En cours · (.+) faits$/, 'In progress · $1 done'],
  [/^Faite en (.+)$/, 'Done in $1'],
  [/^Faite$/, 'Done'],
  [/^reste (.+)$/, '$1 left'],
  [/^terminé$/, 'done'],
  [/^(.+) : reste (.+)$/, (m, a, b) => `${T(a)}: ${b} left`],
  [/^(.+) : rien à faire$/, (m, a) => `${T(a)}: nothing to do`],
  [/^Ouvrir le (.+)$/, (m, a) => 'Open ' + T(a)],
  [/^Ajouter une tâche le (.+)$/, (m, a) => 'Add a task on ' + T(a)],
  [/^Supprimer l’habitude (.+)$/, (m, a) => 'Delete habit ' + T(a)],
  [/^Modifier (.+)$/, (m, a) => 'Edit ' + T(a)],
  [/^Sélectionner (.+)$/, (m, a) => 'Select ' + T(a)],
  [/^Monter (.+)$/, (m, a) => 'Move up ' + T(a)],
  [/^Descendre (.+)$/, (m, a) => 'Move down ' + T(a)],
  [/^Y aller avec (Waze|Google Maps) : (.+)$/, (m, a, b) => `Go with ${a}: ${T(b)}`],
  [/^Envoyer « (.+) »$/, (m, a) => `Send “${T(a)}”`],
  [/^Vacances (\d{4}-\d{4}) d’après le calendrier officiel de l’Éducation nationale\.$/, '$1 holidays from the official French Ministry of Education calendar.'],
  [/^(.+), déjà prise$/, '$1, already used'],
  [/^Vacances de ([^·]+?)(?: · (.+))?$/, (m, a, b) => T(a) + ' holidays' + (b ? ' · ' + T(b) : '')],
  [/^(.+) · férié$/, (m, a) => T(a) + ' · public holiday'],
  [/^d’estimations justes \(à (\d+) % près\)$/, 'accurate estimates (within $1%)'],
  [/^Vacances zone (\w)$/, 'School holidays zone $1'],
  [/^Rentrée scolaire · zone (\w)$/, 'Back to school · zone $1'],
  [/^\((\d+) % de ton temps\), devant (.+)\.$/, (m, a, b) => `(${a}% of your time), ahead of ${T(b)}.`],
  [/^Tu sous-estimes surtout « (.+) » \($/, (m, a) => `You mostly underestimate “${T(a)}” (`],
  [/^par nuit, avec (\d+) nuit\(s\) de moins de (\d+) h\.$/, 'per night, with $1 night(s) under $2 h.'],
  [/^nuit\(s\) de moins de (\d+) h$/, 'night(s) under $1 h'],
  [/^jour\(s\) au-dessus de (\d+) %$/, 'day(s) above $1%'],
  [/^seuil (\d+) %$/, 'threshold $1%'],
  [/^Charge (\d+) %$/, 'Load $1%'],
  [/^(\d+) derniers jours$/, 'last $1 days'],
  [/^de travail sur (\d+) jours, soit$/, 'of work over $1 days, i.e.'],
  [/^Heures réalisées par semaine sur (\d+) semaines$/, 'Hours done per week over $1 weeks'],
  [/^Pour recevoir les rappels (.+) avant\.$/, (m, a) => `To receive reminders ${a.replace(/ et /g, ' and ')} before.`],
  [/^avant le (.+)$/, (m, a) => 'before ' + T(a)],
  [/^de (.+?) · (.+)$/, (m, a, b) => `from ${a} · ${T(b)}`],
  [/^t’envoie « (.+) » (.+) à (\d\d:\d\d)$/, (m, a, b, c) => `sends you “${T(a)}” ${T(b)} at ${c}`],
  [/^(.+) t’envoie une tâche$/, '$1 sends you a task'],
  [/^Pars à (\d\d:\d\d)$/, 'Leave at $1'],
  [/^Journée chargée \((\d+) %\)\.$/, 'Busy day ($1%).'],
  [/^Allège pour garder de la marge\.$/, 'Lighten it to keep some slack.'],
  [/^Énergie de la journée : pic de (.+) à (.+), creux de (.+) à (.+)$/, 'Energy over the day: peak from $1 to $2, dip from $3 to $4'],
  [/^Énergie haute vers (.+)$/, 'High energy around $1'],
  [/^Trajet (\d+) min$/, 'Travel $1 min'],
  [/^(\d+)\/(\d+) faites$/, '$1/$2 done'],
  [/^(.+) · rappels (.+) avant$/, (m, a, b) => `${T(a)} · reminders ${b} before`],
  [/^Prochaine · (.+)$/, 'Next · $1'],
  [/^Travail · bloc (\d+)$/, 'Work · block $1'],
  [/^séquence (\d+) min de travail, (\d+) min de pause$/, 'sequence $1 min work, $2 min break'],
  [/^(.+) · séquence (.+?)( · .+ faits)?$/, (m, a, b, c) => `${T(a)} · sequence ${T(b)}${c ? T(c) : ''}`],
  [/^Bienvenue (.+) ! Ton planning est prêt\.$/, 'Welcome $1! Your planner is ready.'],
  [/^! Ton planning est prêt\.$/, '! Your planner is ready.'],
  [/^Durée mise à jour : (.+)$/, 'Duration updated: $1'],
  [/^Envoyé à (.+) · tu seras prévenu\(e\) de sa réponse$/, 'Sent to $1 · you’ll be notified of the answer'],
  [/^Horaires modifiés pour (.+)$/, (m, a) => 'Times changed for ' + T(a)],
  [/^Invitation envoyée à (.+)$/, 'Invitation sent to $1'],
  [/^Lien à transmettre : (.+)$/, 'Link to share: $1'],
  [/^(.+) : série de (\d+) jour\(s\)$/, (m, a, b) => `${T(a)}: ${b}-day streak`],
  [/^Terminé(?: en (.+?))?( · mesure trop éloignée de tes habitudes, non retenue)?(?: · prochaine estimation (.+))?$/, (m, a, b, c) => `Done${a ? ' in ' + a : ''}${b ? ' · too far from your usual time, not counted' : ''}${c ? ' · next estimate ' + c : ''}`],
  [/^« (.+) » déplacée (.+) à (\d\d:\d\d)$/, (m, a, b, c) => `“${T(a)}” moved to ${T(b)} at ${c}`],
  [/^« (.+) » modifiée(.*)$/, (m, a, b) => `“${T(a)}” updated${T(b)}`],
  [/^« (.+) » planifiée (.+?)(?:, toute la journée| à (\d\d:\d\d))(.*)$/, (m, a, b, c, d) => `“${T(a)}” scheduled ${T(b)}${c ? ' at ' + c : ', all day'}${T(d)}`],
  [/^« (.+) » passe à (\d\d:\d\d), « (.+) » à (\d\d:\d\d)$/, (m, a, b, c, d) => `“${T(a)}” moves to ${b}, “${T(c)}” to ${d}`],
  [/^« (.+) » ajoutée (.+) à (\d\d:\d\d)$/, (m, a, b, c) => `“${T(a)}” added ${T(b)} at ${c}`],
  [/^« (.+) » se répète\. Que veux-tu supprimer \?$/, (m, a) => `“${T(a)}” repeats. What do you want to delete?`],
  [/^(\d+) tâche\(s\) ignorée\(s\)$/, '$1 task(s) ignored'],
  [/^(\d+) tâche\(s\) replacée\(s\) dans ton planning$/, '$1 task(s) put back in your planner'],
  [/^(\d+) événement\(s\) importé\(s\) en rendez-vous fixes$/, '$1 event(s) imported as fixed appointments'],
  [/^(\d+) étape\(s\) placée\(s\) avant l’échéance, sur tes meilleurs créneaux$/, '$1 step(s) placed before the deadline, in your best slots'],
  [/^Elle contient (\d+) tâche\(s\)\. Tes données actuelles sur cet appareil seront remplacées\.$/, 'It contains $1 task(s). Your current data on this device will be replaced.'],
  [/^(\d+) tâche\(s\) passeront dans « (.+) »\.$/, (m, a, b) => `${a} task(s) will move to “${T(b)}”.`],
  [/^Code incorrect \((\d+) essai\(s\) restant\(s\)\)$/, 'Wrong code ($1 attempt(s) left)'],
  [/^Repas et sommeil · (.+)$/, (m, a) => 'Meals and sleep · ' + T(a)],
  [/^(.+) · (\d\d:\d\d)(.*)$/, (m, a, b, c) => `${T(a)} · ${b}${T(c)}`],
  [/^(Petit-déjeuner|Déjeuner|Dîner) (\d\d:\d\d), modifier pour ce jour$/, (m, a, b) => `${T(a)} ${b}, edit for this day`],
  [/^(.+) (\d\d:\d\d)–(\d\d:\d\d)$/, (m, a, b, c) => `${T(a)} ${b}–${c}`],
  [/^Sommeil · (.+)$/, 'Sleep · $1'],
  [/^Lever · (.+)$/, 'Wake-up · $1'],
  [/^Passer à (.+)$/, 'Switch to $1'],
  [/^(\d+) jours$/, '$1 days'], [/^(\d+) semaines$/, '$1 weeks'], [/^(\d+) ans$/, '$1 years'], [/^1 an$/, '1 year'], [/^1 semaine$/, '1 week'], [/^1 jour$/, '1 day'], [/^1 mois$/, '1 month'], [/^(\d+) mois$/, '$1 months'],
  [/^Mes congés (\d{4})$/, 'My time off $1'],
  [/^Bonjour(.*), voici ta journée$/, 'Hello$1, here is your day'],
  [/^(aujourd’hui|demain|.+) à (\d\d:\d\d)( · pars à (\d\d:\d\d))?$/, (m, a, b, c, d) => `${T(a)} at ${b}${d ? ' · leave at ' + d : ''}`]
];

const done = new Set();
const ex = new Map(Object.entries(exact));
const pl = Object.entries(parts).sort((a, b) => b[0].length - a[0].length);
const pm = new Map(pl);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const partRe = new RegExp('(?<![\\p{L}\\p{N}])(' + pl.map(p => escRe(p[0])).join('|') + ')(?![\\p{L}])', 'gu');

export function T(s) {
  if (s == null) return s;
  s = String(s);
  const core = s.trim(); if (!core || done.has(core)) return s;
  const lead = s.slice(0, s.indexOf(core)), trail = s.slice(s.indexOf(core) + core.length);
  let r = ex.get(core);
  if (r == null) {
    for (const [re, rep] of rules) { re.lastIndex = 0; if (re.test(core)) { r = core.replace(re, rep); break; } }
    if (r == null) r = core.replace(partRe, m => pm.get(m));
  }
  r = r.replace(/\b(mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\b(?= \d| [A-Z]|$)/g, w => w[0].toUpperCase() + w.slice(1)).replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g, (m, d, mo) => d + ' ' + mo[0].toUpperCase() + mo.slice(1));
  done.add(r);
  return lead + r + trail;
}

const ATTRS = ['aria-label', 'placeholder', 'title'];
function trNode(n) {
  if (n.nodeType === 3) { const p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') return; const v = n.nodeValue; if (!/\p{L}{2}/u.test(v)) return; const t = T(v); if (t !== v) n.nodeValue = t; return; }
  if (n.nodeType !== 1) return;
  if (n.hasAttribute('data-notr')) return;
  for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = T(v); if (t !== v) n.setAttribute(a, t); }
  if (n.nodeName === 'TEXTAREA' && n.defaultValue && ex.has(n.defaultValue)) n.value = n.defaultValue = ex.get(n.defaultValue);
  for (let c = n.firstChild; c; c = c.nextSibling) trNode(c);
}
export function installI18n() {
  document.title = T(document.title);
  trNode(document.body);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const t = T(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
      else m.addedNodes.forEach(trNode);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
