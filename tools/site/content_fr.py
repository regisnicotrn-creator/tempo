# Tempo · contenu du site en français.
LANG = 'fr'
HOME = '/'
HOME_LABEL = 'Tempo, accueil'
SKIP = 'Aller au contenu'
MENU = 'Menu'
OPEN = 'Ouvrir Tempo'
OTHER_LANG_LABEL = 'English version'
TAGLINE = 'Le planning intelligent qui apprend ton rythme et range ta journée pour toi.'
MADE = 'Fait en France'

NAV = [('/a-quoi-sert-tempo', 'À quoi sert Tempo'), ('/comment-utiliser-tempo', 'Guide'), ('/captures', 'Captures'), ('/faq', 'FAQ')]
FOOTER = [
    ('Produit', [('/a-quoi-sert-tempo', 'À quoi sert Tempo'), ('/comment-utiliser-tempo', 'Comment utiliser Tempo'), ('/captures', 'Captures d’écran'), ('/faq', 'Questions fréquentes'), ('/app/', 'Ouvrir l’application')]),
    ('Guides gratuits', [('/organiser-sa-journee', 'Organiser sa journée'), ('/time-blocking', 'La méthode time blocking'), ('/planning-semaine-a-imprimer', 'Planning de la semaine à imprimer')]),
    ('Informations', [('/mentions-legales', 'Mentions légales'), ('/confidentialite', 'Confidentialité'), ('/cgu', 'Conditions d’utilisation')]),
]

# Coordonnées de l'éditeur, à compléter (voir mentions légales).
EDITOR = {'name': '', 'status': '', 'address': '', 'email': '', 'siret': ''}


def todo(v, label):
    return v if v else f'<span class="todo">{label} à compléter</span>'


def shot(A, name, alt, w, h, cls='', eager=False):
    return f'<img src="{A("shots/fr-" + name + ".webp")}" alt="{alt}" width="{w}" height="{h}"{" class=" + chr(34) + cls + chr(34) if cls else ""}{"" if eager else " loading=" + chr(34) + "lazy" + chr(34)} decoding="async">'


D = (1440, 900)
MB = (780, 1688)


def cta_box(L, title, text):
    return f'<div class="cta-box"><h3>{title}</h3><p>{text}</p><div class="ctas"><a class="btn pri" href="{L("/app/")}" data-cta>Essayer Tempo gratuitement</a><button class="btn" type="button" data-install>Télécharger l’app</button></div></div>'


def ph(L, crumbs, h1, lead, meta=''):
    cr = ' › '.join([f'<a href="{L("/")}">Accueil</a>'] + crumbs)
    return f'<div class="ph"><div class="narrow"><nav class="crumbs" aria-label="Fil d’Ariane">{cr}</nav><h1>{h1}</h1><p class="lead">{lead}</p>{f"<p class=meta>{meta}</p>" if meta else ""}</div></div>'


# ------------------------------------------------------------------ accueil
FAQ_HOME = [
    ('Tempo est-il vraiment gratuit ?', 'Oui. Toutes les fonctions présentées sur cette page sont gratuites, sans limite de tâches et sans publicité.'),
    ('Faut-il créer un compte ?', 'Non. Tu ouvres Tempo et tu commences. Tes données restent sur ton appareil. Un compte, facultatif, servira à synchroniser plusieurs appareils.'),
    ('Est-ce que Tempo fonctionne sur téléphone ?', 'Oui, sur iPhone, Android, ordinateur et tablette. Tu peux l’installer comme une application en un clic, sans passer par un store, et il fonctionne hors ligne.'),
    ('Qu’est-ce qui le rend « intelligent » ?', 'Tempo compare la durée prévue de tes tâches avec le temps réel mesuré par son chronomètre, tient compte de ton énergie selon l’heure et cherche le meilleur créneau libre. Quand une tâche n’a pas été faite, il te propose où la reporter.'),
]


def home_body(C, L, A, icon):
    feats = [
        ('rev', 'Saisie express', 'Écris ou dicte, Tempo comprend', 'Tape « Dentiste jeudi 14h 1h rappel la veille » ou appuie sur le micro et dis-le. Tempo remplit le jour, l’heure, la durée, la répétition et le rappel. Tu vérifies, tu valides.',
         ['Dates, heures, durées et répétitions en langage courant', 'Bouton micro toujours à portée de pouce sur mobile, touche V sur ordinateur', 'Ou laisse Tempo choisir le meilleur créneau tout seul'],
         f'<div class="duo">{shot(A, "mob-voice", "Dictée vocale dans Tempo sur mobile", *MB)}{shot(A, "mob-nlp", "Tâche remplie automatiquement à partir d’une phrase", *MB)}</div>'),
        ('', 'Ta semaine d’un coup d’œil', 'La vue Projecteur', 'Le jour en cours est mis en lumière, le passé s’efface, l’heure actuelle est marquée et les tâches en retard ressortent. Les éclairs indiquent tes pics d’énergie : c’est là que Tempo place le travail exigeant.',
         ['Un clic sur un créneau vide pour ajouter une tâche', 'Repas, sommeil, jours fériés et vacances scolaires intégrés', 'Journée, semaine, mois et année'],
         shot(A, 'desk-week', 'Vue semaine de Tempo avec la journée en cours mise en avant', *D)),
        ('rev', 'Chrono et Pomodoro', 'Tempo apprend combien de temps les choses te prennent', 'Lance le chronomètre quand tu commences. Tempo compare avec ton estimation, en tire ton écart réel par type de tâche et ajuste les prochaines propositions. Tes plannings deviennent réalistes, semaine après semaine.',
         ['Pomodoro 25/5, 50/10, 90/20 ou ton propre rythme', 'Notification à chaque pause', 'Sous-tâches cochables avec leur propre durée'],
         shot(A, 'desk-pomo', 'Chronomètre et séquence Pomodoro sur une tâche', *D)),
        ('', 'Journée qui déraille', 'Les retards se rattrapent en un geste', 'Une tâche n’a pas été faite ? Tempo te montre les créneaux libres des prochains jours, avec un aperçu de la journée concernée, et tu choisis. Ou tu la reportes, la termines ou l’abandonnes, au cas par cas.',
         ['Report intelligent selon tes disponibilités', 'Alerte quand une journée est trop chargée, avec un bouton « Alléger »', 'Rappel de départ pour tes rendez-vous avec Waze ou Google Maps'],
         shot(A, 'desk-dash', 'Tableau de bord de Tempo avec la tâche en cours et les tâches en retard', *D)),
    ]
    feat_html = ''.join(f'''<div class="feat {r}"><div class="txt"><div class="kick">{k}</div><h2>{t}</h2><p class="lead">{d}</p><ul>{"".join(f"<li>{x}</li>" for x in li)}</ul></div><figure>{fig}</figure></div>''' for r, k, t, d, li, fig in feats)
    more = [('target', 'Objectifs et habitudes', 'Découpe un objectif en étapes datées, suis tes habitudes jour après jour.'),
            ('chart', 'Statistiques utiles', 'Temps réel par catégorie, précision de tes estimations, régularité.'),
            ('import', 'Import en un clic', 'Google Agenda, Outlook, Apple (.ics), Todoist et TickTick : tu ne repars pas de zéro.'),
            ('sun', 'Confortable le soir', 'Thèmes sombre, clair, pastel et anti lumière bleue.'),
            ('wifi', 'Hors ligne', 'Tempo fonctionne sans connexion, même dans le métro.'),
            ('globe', 'Français et anglais', 'Toute l’application, y compris la saisie en langage naturel.')]
    more_html = ''.join(f'<div class="card"><div class="ico">{icon(i)}</div><h3>{t}</h3><p>{d}</p></div>' for i, t, d in more)
    rows = [('Place tes tâches dans les créneaux libres', 'n', 'n', 'y'), ('Apprend la durée réelle de tes tâches', 'n', 'n', 'y'), ('Tient compte de ton énergie selon l’heure', 'n', 'n', 'y'),
            ('Te propose où reporter ce qui n’est pas fait', 'n', 'n', 'y'), ('Rendez-vous à heure fixe', 'y', 'n', 'y'), ('Listes et sous-tâches', 'n', 'y', 'y'), ('Saisie à la voix et en langage courant', '~', '~', 'y')]
    mark = {'y': '<span class="y" aria-label="oui">✓</span>', 'n': '<span class="n" aria-label="non">–</span>', '~': '<span class="n">parfois</span>'}
    tbl = ''.join(f'<tr><td>{r[0]}</td><td>{mark[r[1]]}</td><td>{mark[r[2]]}</td><td>{mark[r[3]]}</td></tr>' for r in rows)
    faq = ''.join(f'<details><summary>{q}</summary><div class="a"><p>{a}</p></div></details>' for q, a in FAQ_HOME)
    return f'''
<section class="hero"><div class="wrap"><div class="txt">
<span class="pill"><b>Nouveau</b> Ajoute une tâche à la voix</span>
<h1>Le planning qui <em>apprend ton rythme</em></h1>
<p class="lead">Tempo transforme ta liste de choses à faire en une journée réaliste : il place chaque tâche au bon moment, apprend combien de temps elle te prend vraiment et replanifie quand ta journée déraille.</p>
<div class="ctas"><a class="btn pri" href="{L("/app/")}" data-cta>Commencer gratuitement</a><button class="btn" type="button" data-install>{icon("download")}Télécharger l’app</button></div>
<div class="proof"><span>{icon("gift")}Gratuit</span><span>{icon("lock")}Sans inscription</span><span>{icon("wifi")}Fonctionne hors ligne</span></div>
</div><div class="shots">{shot(A, "desk-week", "Le planning de la semaine dans Tempo", *D, "desk", eager=True)}{shot(A, "mob-dash", "Tempo sur téléphone", *MB, "mob", eager=True)}</div></div></section>

<section class="sec-alt" id="pourquoi"><div class="wrap">
<div class="head c"><div class="kick">À quoi sert Tempo</div><h2>Ta liste déborde, ta journée aussi</h2><p class="lead">Une liste de tâches dit quoi faire, jamais quand. Un agenda dit quand, mais ne sait rien de toi. Tempo fait les deux, et s’améliore à chaque journée.</p></div>
<div class="cards">
<div class="card"><div class="ico">{icon("list")}</div><h3>De la liste au planning</h3><p>Tu notes tes tâches, Tempo leur trouve une place entre tes rendez-vous, tes repas et ton sommeil.</p></div>
<div class="card"><div class="ico">{icon("clock")}</div><h3>Des durées qui deviennent justes</h3><p>On sous-estime presque tout. Tempo mesure, compare et corrige tes prochaines estimations.</p></div>
<div class="card"><div class="ico">{icon("bolt")}</div><h3>Le bon moment pour chaque tâche</h3><p>Le travail exigeant sur tes pics d’énergie, l’administratif dans les creux.</p></div>
<div class="card"><div class="ico">{icon("redo")}</div><h3>Rien ne tombe dans l’oubli</h3><p>Ce qui n’est pas fait est repéré et reporté là où tu as vraiment de la place.</p></div>
</div></div></section>

<section id="fonctions"><div class="wrap">{feat_html}</div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">Comment ça marche</div><h2>Trois étapes, deux minutes</h2></div>
<div class="steps">
<div class="card"><h3>Note ce que tu as à faire</h3><p>Tape une phrase, dicte-la ou importe ton agenda. Pas besoin de remplir des formulaires.</p></div>
<div class="card"><h3>Tempo propose les créneaux</h3><p>Il cherche la meilleure place selon l’importance, l’échéance, ton énergie et ton temps libre.</p></div>
<div class="card"><h3>Avance, Tempo apprend</h3><p>Lance le chrono, coche, reporte. Chaque jour, ses propositions collent mieux à ta réalité.</p></div>
</div>
<p style="text-align:center;margin-top:28px"><a href="{L("/comment-utiliser-tempo")}">Lire le guide complet →</a></p>
</div></section>

<section><div class="wrap">
<div class="head c"><div class="kick">Tout le reste</div><h2>Ce qu’il faut, sans le superflu</h2></div>
<div class="cards c3">{more_html}</div></div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">Comparaison</div><h2>Pourquoi pas un simple agenda ?</h2></div>
<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Ce dont tu as besoin</th><th scope="col">Agenda classique</th><th scope="col">Liste de tâches</th><th scope="col">Tempo</th></tr></thead><tbody>{tbl}</tbody></table></div>
</div></section>

<section id="prix"><div class="wrap"><div class="price">
<div><div class="kick">Prix</div><div class="big">0 € <small>pour toujours sur l’essentiel</small></div><p class="lead" style="margin-top:14px">Pas d’essai limité, pas de carte bancaire, pas de publicité. Tes données restent chez toi.</p></div>
<ul><li>Tâches illimitées</li><li>Suggestions de créneaux</li><li>Chrono et Pomodoro</li><li>Saisie vocale</li><li>Vues jour, semaine, mois, année</li><li>Rappels et notifications</li><li>Objectifs et habitudes</li><li>Import et export .ics</li><li>Statistiques</li><li>Hors ligne</li></ul>
</div></div></section>

<section class="sec-alt" id="faq"><div class="narrow">
<div class="head c"><div class="kick">Questions fréquentes</div><h2>Tu te demandes peut-être…</h2></div>
{faq}
<p style="margin-top:24px"><a href="{L("/faq")}">Toutes les questions →</a></p>
</div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">Guides gratuits</div><h2>Mieux s’organiser, même sans Tempo</h2></div>
<div class="cards">
<a class="card" href="{L("/organiser-sa-journee")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("sun")}</div><h3>Organiser sa journée</h3><p>La méthode en 7 étapes, avec un exemple de journée type.</p></a>
<a class="card" href="{L("/time-blocking")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("cal")}</div><h3>Le time blocking</h3><p>Planifier par blocs de temps : la méthode complète et les erreurs à éviter.</p></a>
<a class="card" href="{L("/planning-semaine-a-imprimer")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("download")}</div><h3>Planning de la semaine à imprimer</h3><p>Deux modèles A4 gratuits, datés automatiquement.</p></a>
</div></div></section>

<section class="final"><div class="wrap">
<h2>Ta prochaine journée mérite un vrai plan</h2>
<p class="lead">Ouvre Tempo, note trois tâches, regarde-le les placer. C’est gratuit et ça prend deux minutes.</p>
<div class="ctas" style="justify-content:center"><a class="btn pri" href="{L("/app/")}" data-cta>Commencer gratuitement</a><button class="btn" type="button" data-install>{icon("download")}Télécharger l’app</button></div>
<p class="note">Ordinateur, iPhone, Android. Sans inscription.</p>
</div></section>'''


# ------------------------------------------------------------------ à quoi sert Tempo
def what_body(C, L, A, icon):
    return ph(L, ['À quoi sert Tempo'], 'À quoi sert Tempo ?', 'Tempo est un planning intelligent : il transforme ta liste de tâches en emploi du temps réaliste et l’ajuste au fil de tes journées.') + f'''
<div class="narrow prose">
<h2>Le problème : une liste n’est pas un plan</h2>
<p>La plupart d’entre nous gèrent leurs journées avec deux outils qui ne se parlent pas. D’un côté, une liste de choses à faire qui ne s’arrête jamais de grandir. De l’autre, un agenda qui contient les rendez-vous mais pas le travail. Résultat : on découvre à 17 h que la journée n’avait pas assez d’heures pour tout ce qu’on avait prévu.</p>
<p>Tempo réunit les deux. Chaque tâche a une durée, une importance et éventuellement une échéance. Tempo cherche ensuite où elle tient vraiment : entre tes rendez-vous, en respectant tes repas, ton sommeil et tes moments de forme.</p>
<h2>Ce que Tempo fait pour toi</h2>
<ul>
<li><strong>Il propose les meilleurs créneaux.</strong> Pour chaque tâche, Tempo calcule les créneaux libres et les classe selon ton énergie à cette heure-là, l’importance de la tâche et son échéance.</li>
<li><strong>Il apprend tes vraies durées.</strong> Le chronomètre intégré mesure le temps passé. Si tu mets en moyenne 40 % de temps en plus que prévu pour « Faire la compta », Tempo s’en souvient la fois suivante.</li>
<li><strong>Il rattrape les journées qui déraillent.</strong> Les tâches non faites sont repérées et Tempo te propose où les reporter, avec un aperçu de la journée concernée.</li>
<li><strong>Il te prévient au bon moment.</strong> Rappels avant une tâche, la veille d’un rendez-vous, et heure de départ pour tes déplacements, avec un lien direct vers Waze ou Google Maps.</li>
<li><strong>Il garde le cap sur le long terme.</strong> Objectifs découpés en étapes, habitudes suivies jour après jour, statistiques sur ton temps réel.</li>
</ul>
<figure>{shot(A, "desk-day", "Vue journée de Tempo avec les créneaux suggérés", *D)}<figcaption>La vue journée : tes rendez-vous fixes, les tâches placées par Tempo et ton énergie heure par heure.</figcaption></figure>
<h2>Pour qui ?</h2>
<h3>Étudiants</h3><p>Réviser plusieurs matières en parallèle, rendre des devoirs à des dates différentes, garder du temps pour le sport et les amis : Tempo répartit le travail avant chaque échéance au lieu de tout laisser pour la veille.</p>
<h3>Indépendants et freelances</h3><p>Plusieurs clients, des appels à heure fixe, de la prospection et de la facturation à caser entre deux : Tempo protège tes rendez-vous et remplit les trous avec ce qui compte.</p>
<h3>Salariés</h3><p>Entre les réunions, il reste rarement de longs moments pour le travail de fond. Tempo repère les plages assez longues et y place les tâches qui demandent de la concentration.</p>
<h3>Parents</h3><p>École, activités, courses, rendez-vous médicaux, vacances scolaires de ta zone : tout est au même endroit, avec des rappels qui arrivent quand il faut.</p>
<h2>Ce que Tempo ne fait pas</h2>
<p>Tempo ne décide pas à ta place : il propose, tu valides. Il ne revend pas tes données et n’affiche pas de publicité. Et il n’a pas besoin d’un compte pour fonctionner : tout reste sur ton appareil tant que tu ne choisis pas de synchroniser.</p>
<div class="tip"><p><strong>En une phrase :</strong> Tempo sert à passer de « j’ai trop de choses à faire » à « je sais quoi faire maintenant, et le reste a sa place ».</p></div>
{cta_box(L, "Essaie avec ta vraie journée", "Note trois tâches de demain et regarde où Tempo les place. Gratuit, sans inscription.")}
</div>'''


# ------------------------------------------------------------------ guide
def guide_body(C, L, A, icon):
    toc = [('demarrer', 'Démarrer en deux minutes'), ('ajouter', 'Ajouter une tâche'), ('voix', 'Ajouter une tâche à la voix'), ('creneaux', 'Laisser Tempo choisir le créneau'), ('vues', 'Les vues : journée, semaine, mois, année'),
           ('chrono', 'Chronomètre et Pomodoro'), ('retards', 'Rattraper les retards'), ('rythme', 'Repas, sommeil et énergie'), ('trajets', 'Rendez-vous et trajets'), ('objectifs', 'Objectifs et habitudes'),
           ('import', 'Importer ton agenda'), ('installer', 'Installer l’application'), ('raccourcis', 'Raccourcis clavier')]
    tl = ''.join(f'<li><a href="#{a}">{t}</a></li>' for a, t in toc)
    return ph(L, ['Comment utiliser Tempo'], 'Comment utiliser Tempo', 'Le guide complet, de la première tâche aux réglages avancés. Compte dix minutes de lecture, ou lis seulement la partie qui t’intéresse.') + f'''
<div class="narrow prose">
<nav class="toc" aria-label="Sommaire"><b>Sommaire</b><ol>{tl}</ol></nav>
<h2 id="demarrer">1. Démarrer en deux minutes</h2>
<p>Ouvre <a href="{L("/app/")}">l’application</a>. Tempo te demande seulement ton prénom et ta zone de vacances scolaires. C’est tout : tes horaires de lever, de coucher et de repas se règlent ensuite dans les Réglages. Tu peux aussi charger un <strong>planning d’exemple</strong> pour explorer sans rien casser : ton vrai planning n’est ni modifié ni effacé.</p>
<p>Aucun compte n’est nécessaire. Tes données sont enregistrées sur ton appareil.</p>
<h2 id="ajouter">2. Ajouter une tâche</h2>
<p>Le plus rapide est la <strong>barre de saisie</strong> du tableau de bord. Écris comme tu parles :</p>
<ul>
<li>« Dentiste jeudi 14h 1h rappel la veille »</li>
<li>« Appeler la banque demain matin 15 min »</li>
<li>« Sport tous les lundi et jeudi 18h30 pendant 1h »</li>
<li>« Anniversaire de Léa le 12 mars tous les ans »</li>
<li>« Rapport trimestriel urgent #Travail »</li>
</ul>
<p>Tempo reconnaît le jour, l’heure, la durée, la répétition (quotidienne, hebdomadaire, mensuelle ou annuelle), les rappels, l’importance (« urgent », « important »), la catégorie (#Travail) et le lieu (@Lyon). Il affiche ce qu’il a compris dans la fenêtre de la tâche : tu corriges si besoin et tu valides.</p>
<p>Tu préfères un formulaire ? Le bouton <strong>+ Ajouter</strong> (ou la touche <strong>N</strong>) ouvre la fenêtre complète : titre, durée sur une roue, catégorie, importance, échéance, sous-tâches, lieu et rappels.</p>
<h2 id="voix">3. Ajouter une tâche à la voix</h2>
<p>Sur téléphone, le <strong>bouton micro</strong> rond en bas à droite est toujours visible. Sur ordinateur, il se trouve dans la barre de saisie, et la touche <strong>V</strong> le déclenche depuis n’importe quel écran. Dis ta phrase naturellement, comme ci-dessus, puis touche « Terminé ». Tempo la traite exactement comme une phrase tapée.</p>
<figure>{shot(A, "mob-voice", "Dictée vocale dans Tempo", *MB)}<figcaption>La dictée affiche ce que tu dis en direct.</figcaption></figure>
<div class="tip"><p>La dictée fonctionne dans Chrome, Edge et Safari. La reconnaissance vocale est assurée par ton navigateur (Google, Apple ou Microsoft) et demande une connexion internet. Sur Firefox, utilise le micro de ton clavier.</p></div>
<h2 id="creneaux">4. Laisser Tempo choisir le créneau</h2>
<p>Quand une tâche n’a pas d’heure, Tempo propose les <strong>meilleurs créneaux</strong> des prochains jours. Chaque proposition tient compte de :</p>
<ul><li>tes rendez-vous fixes, tes repas et ton sommeil ;</li><li>ton <strong>énergie</strong> selon l’heure (les éclairs ⚡ marquent tes pics) ;</li><li>l’importance et l’échéance de la tâche ;</li><li>la charge de chaque journée, pour ne pas en surcharger une.</li></ul>
<p>Tu choisis une proposition d’un toucher. Les tâches marquées « à heure fixe » (un rendez-vous, par exemple) ne sont jamais déplacées automatiquement.</p>
<h2 id="vues">5. Les vues : journée, semaine, mois, année</h2>
<p><strong>Journée</strong> : la frise heure par heure, ou la liste. <strong>Semaine</strong> : la vue Projecteur met en avant le jour en cours, estompe le passé, marque l’heure actuelle et fait ressortir les retards ; touche une tâche pour l’ouvrir ou un créneau vide pour en ajouter une. <strong>Mois</strong> et <strong>Année</strong> : la vue d’ensemble, avec jours fériés, vacances scolaires de ta zone et événements annuels.</p>
<figure>{shot(A, "desk-week", "Vue semaine Projecteur", *D)}<figcaption>La vue semaine Projecteur.</figcaption></figure>
<h2 id="chrono">6. Chronomètre et Pomodoro</h2>
<p>Ouvre une tâche et touche <strong>Démarrer</strong>. Le chronomètre tourne même si tu changes d’écran. Quand tu termines, Tempo compare le temps réel à ton estimation et ajuste ses prochaines propositions pour ce type de tâche.</p>
<p>Dans le champ <strong>Séquence</strong>, choisis un rythme : Pomodoro 25/5 avec une grande pause toutes les quatre sessions, 50/10, 90/20, ou crée le tien (par exemple 40 min de travail, 8 min de pause). Tempo t’envoie une notification à chaque changement de phase.</p>
<p>Les <strong>sous-tâches</strong> se cochent une à une et se réordonnent avec les flèches ou par glisser-déposer.</p>
<h2 id="retards">7. Rattraper les retards</h2>
<p>Une tâche prévue n’a pas été faite ? Elle apparaît dans la carte <strong>Tâches en retard</strong> du tableau de bord. Pour chacune : <strong>Reporter</strong> (Tempo te montre les créneaux libres avec un aperçu de la journée), <strong>Fait</strong>, <strong>Passer</strong> ou <strong>Supprimer</strong>. Tu peux aussi en sélectionner plusieurs et les reporter d’un coup.</p>
<p>Si une journée dépasse 85 % de remplissage, Tempo t’alerte et propose de l’<strong>alléger</strong>.</p>
<h2 id="rythme">8. Repas, sommeil et énergie</h2>
<p>Dans les <strong>Réglages</strong>, indique tes heures de lever et de coucher et tes repas. Tu peux modifier ces horaires pour un jour précis : une grasse matinée le dimanche, un dîner tardif le vendredi. Tempo ne place jamais de tâche sur ces moments.</p><p>Pour l’énergie, Tempo s’appuie sur la courbe la plus courante : un pic en fin de matinée, un creux après le déjeuner et un second souffle en fin d’après-midi. Les éclairs ⚡ de la vue semaine montrent ces pics.</p>
<h2 id="trajets">9. Rendez-vous et trajets</h2>
<p>Ajoute un lieu à une tâche (l’adresse se complète toute seule) et un temps de trajet. Tempo bloque ce temps avant le rendez-vous, te dit à quelle heure partir et propose d’ouvrir <strong>Waze</strong> ou <strong>Google Maps</strong> en un toucher.</p>
<h2 id="objectifs">10. Objectifs et habitudes</h2>
<p>Un objectif (« Préparer le salon pro ») se découpe en étapes avec leur durée ; Tempo les répartit avant la date visée. Les <strong>habitudes</strong> (lecture, sport, méditation) se cochent chaque jour et affichent ta régularité.</p>
<h2 id="import">11. Importer ton agenda</h2>
<p>Dans <strong>Réglages › Compte et données</strong> :</p>
<ul><li><strong>Google Agenda, Outlook, Apple Calendrier</strong> : exporte un fichier .ics et importe-le. Les répétitions et les listes de tâches sont reprises.</li><li><strong>Todoist</strong> : exporte un projet en CSV ; sous-tâches et priorités sont conservées.</li><li><strong>TickTick</strong> : Paramètres › Compte › Générer une sauvegarde, puis importe le fichier .csv.</li></ul>
<p>Les tâches sans date sont placées automatiquement dans les deux semaines qui viennent. Tu peux aussi exporter ton planning en .ics ou faire une sauvegarde complète en .json.</p>
<h2 id="installer">12. Installer l’application</h2>
<p>Tempo s’installe comme une application, sans passer par un store :</p>
<ul><li><strong>iPhone et iPad</strong> : dans Safari, bouton Partager puis « Sur l’écran d’accueil ».</li><li><strong>Android</strong> : menu ⋮ de Chrome puis « Installer l’application ».</li><li><strong>Ordinateur</strong> : dans Chrome ou Edge, icône d’installation à droite de la barre d’adresse. Sur Mac avec Safari : Fichier › Ajouter au Dock.</li></ul>
<p>Une fois installé, Tempo s’ouvre en plein écran, fonctionne hors ligne et peut t’envoyer des notifications.</p>
<h2 id="raccourcis">13. Raccourcis clavier</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Touche</th><th>Action</th></tr></thead><tbody><tr><td><strong>N</strong></td><td>Nouvelle tâche</td></tr><tr><td><strong>V</strong></td><td>Dicter une tâche</td></tr><tr><td><strong>Échap</strong></td><td>Fermer la fenêtre ouverte</td></tr><tr><td><strong>↑ ↓</strong></td><td>Faire défiler les roues (heure, durée)</td></tr></tbody></table></div>
{cta_box(L, "Prêt à essayer ?", "Le plus simple pour comprendre Tempo est de l’utiliser avec ta journée de demain.")}
</div>'''


# ------------------------------------------------------------------ FAQ
FAQ = [
    ('Général', [
        ('Qu’est-ce que Tempo ?', 'Tempo est un planning intelligent, gratuit, qui fonctionne sur ordinateur et téléphone. Il place tes tâches dans tes créneaux libres, apprend combien de temps elles te prennent vraiment et t’aide à reporter ce qui n’a pas été fait.'),
        ('Tempo est-il gratuit ?', 'Oui. Toutes les fonctions actuelles sont gratuites, sans limite de tâches et sans publicité. Si des options payantes arrivent un jour, ce qui est gratuit aujourd’hui le restera.'),
        ('Faut-il créer un compte ?', 'Non. Tempo fonctionne sans compte : tes données sont enregistrées sur ton appareil. Un compte, facultatif, permettra de synchroniser plusieurs appareils.'),
        ('Sur quels appareils fonctionne Tempo ?', 'Sur tout appareil récent avec un navigateur : iPhone, iPad, Android, Windows, Mac, Linux, Chromebook. Tu peux l’installer comme une application depuis le navigateur.'),
        ('Tempo existe-t-il sur l’App Store ou Google Play ?', 'Pas encore. Tempo s’installe directement depuis le navigateur, en un clic, et se comporte comme une application : icône, plein écran, hors ligne et notifications.'),
        ('Tempo fonctionne-t-il hors ligne ?', 'Oui. Une fois ouvert une première fois, Tempo fonctionne sans connexion. Seules la dictée vocale et la recherche d’adresse ont besoin d’internet.'),
    ]),
    ('Utilisation', [
        ('Comment Tempo choisit-il un créneau ?', 'Il cherche les moments libres (hors rendez-vous, repas et sommeil) et les classe selon ton énergie à cette heure-là, l’importance de la tâche, son échéance et la charge de chaque journée. Tu choisis parmi ses propositions.'),
        ('Comment ajouter une tâche à la voix ?', 'Touche le bouton micro (en bas à droite sur téléphone, dans la barre de saisie sur ordinateur, ou touche V) et dis par exemple « Dentiste jeudi à 14 h pendant une heure, rappel la veille ». La dictée fonctionne dans Chrome, Edge et Safari.'),
        ('Quelles phrases Tempo comprend-il ?', 'Les jours (demain, jeudi, le 12 mars, dans 3 jours), les heures (14h, 14h30, midi, ce soir), les durées (1h, 45 min, pendant 2 heures), les répétitions (tous les jours, tous les lundis, tous les mois, tous les ans), les rappels (rappel 30 min avant, la veille), l’importance (urgent), la catégorie (#Travail) et le lieu (@Lyon).'),
        ('Peut-on utiliser la méthode Pomodoro ?', 'Oui. Choisis une séquence sur une tâche : 25/5 avec grande pause, 50/10, 90/20, ou ton propre rythme. Tempo te notifie à chaque pause et à chaque reprise.'),
        ('Comment créer un anniversaire qui revient chaque année ?', 'Écris « Anniversaire de Léa le 12 mars tous les ans », ou choisis la répétition « Chaque année » dans la fenêtre de la tâche.'),
        ('Que se passe-t-il si je n’ai pas fait une tâche ?', 'Elle apparaît dans « Tâches en retard ». Tu peux la reporter (Tempo propose des créneaux avec un aperçu de la journée), la marquer comme faite, la passer ou la supprimer.'),
        ('Tempo gère-t-il les jours fériés et les vacances scolaires ?', 'Oui : les jours fériés français et les vacances scolaires de ta zone (A, B ou C) apparaissent dans les vues mois et année et sur le tableau de bord.'),
    ]),
    ('Import, données et confidentialité', [
        ('Puis-je importer mon agenda Google, Outlook ou Apple ?', 'Oui, avec un fichier .ics exporté depuis ton agenda. Les répétitions et les tâches (VTODO) sont reprises. La synchronisation automatique dans les deux sens est en préparation.'),
        ('Puis-je importer mes tâches Todoist ou TickTick ?', 'Oui, avec l’export CSV de Todoist ou la sauvegarde CSV de TickTick. Les sous-tâches, priorités, dates et répétitions sont conservées.'),
        ('Où sont stockées mes données ?', 'Sur ton appareil, dans le stockage du navigateur. Rien n’est envoyé à un serveur tant que tu n’utilises pas de compte. Pense à faire une sauvegarde (.json) depuis les réglages de temps en temps.'),
        ('Tempo utilise-t-il des cookies publicitaires ou des traceurs ?', 'Non. Tempo n’a ni publicité, ni outil de mesure d’audience tiers, ni traceur. Voir la <a href="/confidentialite">politique de confidentialité</a>.'),
        ('Comment supprimer mes données ?', 'Réglages › Compte et données › Effacer toutes mes données de cet appareil. C’est immédiat et définitif.'),
    ]),
]


def faq_ld():
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for _, qs in FAQ for q, a in qs]}


def faq_body(C, L, A, icon):
    out = ''
    for g, qs in FAQ:
        out += f'<h2>{g}</h2>' + ''.join(f'<details><summary>{q}</summary><div class="a"><p>{a.replace(chr(34) + "/confidentialite" + chr(34), chr(34) + L("/confidentialite") + chr(34))}</p></div></details>' for q, a in qs)
    return ph(L, ['FAQ'], 'Questions fréquentes', 'Tout ce qu’on nous demande sur Tempo : prix, appareils, saisie vocale, import et confidentialité.') + f'<div class="narrow prose">{out}{cta_box(L, "Ta question n’est pas là ?", "Le plus rapide est souvent d’essayer : Tempo est gratuit et ne demande pas d’inscription.")}</div>'


# ------------------------------------------------------------------ captures
SHOTS = [('desk-week', 'Vue semaine Projecteur', 'Le jour en cours en lumière, l’heure actuelle, les retards et tes pics d’énergie.', 'd'),
         ('desk-dash', 'Tableau de bord', 'La tâche en cours avec son chrono, les prochains événements et les tâches à rattraper.', 'd'),
         ('desk-day', 'Vue journée', 'Rendez-vous fixes, tâches placées par Tempo, repas et énergie heure par heure.', 'd'),
         ('desk-pomo', 'Chrono et Pomodoro', 'Une séquence de travail et de pauses adaptée à ton rythme.', 'd'),
         ('desk-nlp', 'Saisie en langage naturel', 'Une phrase suffit : Tempo remplit la date, l’heure, la durée et le rappel.', 'd'),
         ('desk-month', 'Vue mois', 'Jours fériés, vacances scolaires et charge de chaque journée.', 'd'),
         ('desk-stats', 'Statistiques', 'Temps réel par catégorie et précision de tes estimations.', 'd'),
         ('desk-goals', 'Objectifs et habitudes', 'Des objectifs découpés en étapes et des habitudes suivies chaque jour.', 'd'),
         ('mob-dash', 'Sur téléphone', 'Le tableau de bord et le bouton micro toujours accessible.', 'm'),
         ('mob-voice', 'Dictée vocale', 'Dis ta tâche, Tempo l’écrit et la comprend.', 'm'),
         ('mob-week', 'Semaine sur téléphone', 'Ta semaine en liste, jour par jour.', 'm'),
         ('mob-nlp', 'Tâche comprise', 'Tempo affiche ce qu’il a compris avant de valider.', 'm')]


def shots_body(C, L, A, icon):
    figs = ''.join(f'<figure>{shot(A, n, t, *(D if k == "d" else MB))}<figcaption><b>{t}</b>{d}</figcaption></figure>' for n, t, d, k in SHOTS)
    return ph(L, ['Captures d’écran'], 'Captures d’écran de Tempo', 'Tempo sur ordinateur et sur téléphone : vues journée, semaine et mois, chrono, saisie vocale et statistiques.') + f'<div class="wrap"><div class="gal">{figs}</div></div><div class="narrow prose" style="padding-top:0">{cta_box(L, "Envie de le voir avec tes tâches ?", "Ouvre Tempo et charge le planning d’exemple, ou commence directement avec le tien.")}</div>'


# ------------------------------------------------------------------ organiser sa journée
def day_body(C, L, A, icon):
    return ph(L, ['Guides', 'Organiser sa journée'], 'Comment organiser sa journée : la méthode en 7 étapes', 'Une méthode simple et réaliste pour finir ce qui compte sans finir épuisé, avec un exemple de journée type.', 'Lecture : 8 minutes') + f'''
<div class="narrow prose">
<p>Organiser sa journée ne consiste pas à remplir chaque minute. Il s’agit de décider <strong>à l’avance</strong> de ce qui compte, de lui réserver un moment réaliste, et de garder assez de marge pour absorber les imprévus. Voici la méthode que nous recommandons, et sur laquelle Tempo est construit.</p>
<nav class="toc" aria-label="Sommaire"><b>Les 7 étapes</b><ol><li><a href="#e1">Préparer la veille au soir</a></li><li><a href="#e2">Choisir trois priorités</a></li><li><a href="#e3">Estimer, puis ajouter 20 %</a></li><li><a href="#e4">Caler le difficile sur ton énergie</a></li><li><a href="#e5">Bloquer du temps dans l’agenda</a></li><li><a href="#e6">Prévoir des tampons</a></li><li><a href="#e7">Faire le bilan en 5 minutes</a></li></ol></nav>
<h2 id="e1">1. Préparer la veille au soir</h2>
<p>Cinq minutes en fin de journée suffisent. Tu sais encore ce qui reste en suspens, et tu évites de commencer le lendemain en réfléchissant à quoi faire. Regarde tes rendez-vous de demain, la liste de ce qui n’a pas été fait aujourd’hui et les échéances des prochains jours.</p>
<h2 id="e2">2. Choisir trois priorités, pas dix</h2>
<p>Parmi tout ce qui pourrait être fait, choisis <strong>trois tâches</strong> qui feraient de demain une bonne journée si elles étaient terminées. Pas plus. Le reste est du bonus. Une liste de quinze tâches « prioritaires » n’est pas une liste de priorités.</p>
<p>Pour choisir, pose-toi deux questions : qu’est-ce qui a une échéance proche ? Qu’est-ce qui débloque d’autres choses ou d’autres personnes ?</p>
<h2 id="e3">3. Estimer la durée, puis ajouter 20 %</h2>
<p>Nous sous-estimons presque systématiquement le temps nécessaire, même pour des tâches que nous avons déjà faites : c’est ce que les psychologues appellent l’<strong>erreur de planification</strong>. Donne une durée à chaque tâche, puis ajoute environ 20 %. Mieux encore : mesure le temps réel pendant quelques semaines pour connaître ton propre coefficient.</p>
<div class="tip"><p>Dans Tempo, le chronomètre fait ce travail pour toi : il compare tes estimations au temps réel, catégorie par catégorie, et corrige les prochaines.</p></div>
<h2 id="e4">4. Caler le difficile sur ton énergie</h2>
<p>Ton niveau de concentration varie dans la journée. Beaucoup de gens sont plus efficaces en fin de matinée, avec un creux après le déjeuner, mais ton rythme peut être différent. Place le travail exigeant (rédiger, réfléchir, apprendre) sur tes pics, et garde les creux pour les e-mails, l’administratif et les appels.</p>
<h2 id="e5">5. Bloquer du temps dans l’agenda</h2>
<p>Une tâche qui n’a pas de place dans l’agenda a peu de chances d’être faite. Réserve un <strong>bloc de temps</strong> pour chacune de tes trois priorités, comme tu le ferais pour un rendez-vous. C’est le principe du <a href="{L("/time-blocking")}">time blocking</a>.</p>
<h2 id="e6">6. Prévoir des tampons</h2>
<p>Ne remplis pas plus de 70 à 80 % de ta journée. Les interruptions, les trajets qui s’allongent et les tâches qui débordent finissent toujours par arriver. Laisse 15 minutes entre deux blocs importants et garde un créneau libre en fin d’après-midi pour rattraper.</p>
<h2 id="e7">7. Faire le bilan en 5 minutes</h2>
<p>En fin de journée, coche ce qui est fait, et décide pour chaque tâche restante : la reporter (et à quel moment), la déléguer ou l’abandonner. Puis reviens à l’étape 1 pour demain. C’est ce cycle court, répété chaque jour, qui rend l’organisation durable.</p>
<h2>Exemple de journée type</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Heure</th><th>Bloc</th><th>Pourquoi à ce moment</th></tr></thead><tbody>
<tr><td>7h00 – 8h30</td><td>Lever, petit-déjeuner, trajet</td><td>Routine fixe</td></tr>
<tr><td>8h30 – 8h45</td><td>Relire le plan du jour</td><td>Démarrer sans hésiter</td></tr>
<tr><td>8h45 – 10h45</td><td><strong>Priorité 1</strong> : rédiger la proposition client</td><td>Pic de concentration</td></tr>
<tr><td>10h45 – 11h00</td><td>Pause</td><td>Tampon</td></tr>
<tr><td>11h00 – 12h00</td><td><strong>Priorité 2</strong> : préparer la réunion de jeudi</td><td>Encore en forme</td></tr>
<tr><td>12h00 – 13h00</td><td>Déjeuner</td><td>Protégé</td></tr>
<tr><td>13h00 – 14h00</td><td>E-mails, appels, administratif</td><td>Creux d’après-repas</td></tr>
<tr><td>14h00 – 15h00</td><td>Rendez-vous fixe</td><td>Imposé</td></tr>
<tr><td>15h15 – 16h15</td><td><strong>Priorité 3</strong> : relire le budget</td><td>Deuxième souffle</td></tr>
<tr><td>16h15 – 17h15</td><td>Libre : rattrapage et imprévus</td><td>Tampon</td></tr>
<tr><td>17h15 – 17h30</td><td>Bilan et plan de demain</td><td>Boucler la journée</td></tr>
</tbody></table></div>
<h2>Les erreurs les plus courantes</h2>
<ul><li><strong>Planifier sans durée.</strong> « Faire le rapport » ne dit pas si cela prend 30 minutes ou 4 heures.</li><li><strong>Ignorer les rendez-vous et les trajets.</strong> Une journée avec trois réunions n’a pas huit heures de travail disponibles.</li><li><strong>Tout mettre le matin.</strong> Ton énergie n’est pas infinie : alterne exigeant et léger.</li><li><strong>Ne jamais reporter consciemment.</strong> Une tâche qui glisse de jour en jour sans décision finit par peser. Reporte-la à une date précise, ou abandonne-la.</li></ul>
<h2>Sur papier ou dans une application ?</h2>
<p>Le papier fonctionne très bien pour commencer : notre <a href="{L("/planning-semaine-a-imprimer")}">planning de la semaine à imprimer</a> est fait pour ça. Une application devient utile quand tu veux que les reports, les rappels et l’apprentissage de tes durées se fassent tout seuls. C’est exactement ce que fait Tempo : tu notes tes tâches, il les place selon ton énergie, mesure le temps réel et te propose où reporter ce qui n’est pas fait.</p>
{cta_box(L, "Applique la méthode sans effort", "Tempo prépare ta journée selon ces 7 étapes et l’ajuste quand elle déraille.")}
</div>'''


# ------------------------------------------------------------------ time blocking
def tb_body(C, L, A, icon):
    return ph(L, ['Guides', 'Time blocking'], 'Time blocking : la méthode complète pour planifier par blocs de temps', 'Ce que c’est, comment le mettre en place pas à pas, ses variantes et les erreurs qui le font échouer.', 'Lecture : 9 minutes') + f'''
<div class="narrow prose">
<h2>Qu’est-ce que le time blocking ?</h2>
<p>Le <strong>time blocking</strong> (planification par blocs de temps) consiste à découper sa journée en plages réservées chacune à une activité précise : « 9 h – 11 h : rédiger le rapport », « 14 h – 14 h 30 : e-mails ». Au lieu de piocher dans une liste au fil de l’eau, tu décides à l’avance <strong>quand</strong> chaque chose sera faite.</p>
<p>La méthode a été popularisée notamment par l’auteur Cal Newport, qui planifie ainsi chaque minute de ses journées de travail. Mais son principe est ancien : traiter son temps comme un budget, et le dépenser volontairement.</p>
<h2>Pourquoi ça marche</h2>
<ul><li><strong>Moins de décisions.</strong> Tu ne te demandes plus « qu’est-ce que je fais maintenant ? » : la réponse est dans l’agenda.</li><li><strong>Plus de concentration.</strong> Un bloc dédié à une seule tâche limite les changements de contexte, coûteux pour l’attention.</li><li><strong>Un plan réaliste.</strong> Placer les tâches dans le temps révèle tout de suite si la journée est surchargée.</li><li><strong>Le travail important est protégé.</strong> Un bloc réservé est plus difficile à grignoter par les réunions et les sollicitations.</li></ul>
<h2>Mettre en place le time blocking, étape par étape</h2>
<h3>1. Pose d’abord ce qui est fixe</h3><p>Rendez-vous, réunions, trajets, repas, enfants à récupérer : tout ce qui ne bouge pas va dans l’agenda en premier.</p>
<h3>2. Liste les tâches et donne-leur une durée</h3><p>Sans durée, impossible de bloquer du temps. Sois honnête et ajoute une marge : environ 20 % en plus est un bon point de départ.</p>
<h3>3. Place les tâches importantes sur tes meilleures heures</h3><p>Réserve tes moments de forme pour le travail profond. Les blocs de 60 à 120 minutes conviennent bien à la plupart des tâches exigeantes.</p>
<h3>4. Regroupe les petites tâches</h3><p>E-mails, appels, factures : rassemble-les dans un ou deux blocs « administratif » plutôt que de les laisser interrompre la journée.</p>
<h3>5. Ajoute des tampons</h3><p>15 minutes entre les gros blocs, et un bloc libre en fin de journée. Un planning sans marge casse au premier imprévu.</p>
<h3>6. Ajuste au fil de la journée</h3><p>Un bloc déborde ? Ce n’est pas un échec : déplace la suite consciemment au lieu d’abandonner le plan. C’est ce qui distingue le time blocking d’une simple liste de vœux.</p>
<figure>{shot(A, "desk-week", "Une semaine planifiée par blocs de temps dans Tempo", *D)}<figcaption>Une semaine en blocs dans Tempo : rendez-vous fixes, tâches placées et tampons.</figcaption></figure>
<h2>Les variantes</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Méthode</th><th>Principe</th><th>Idéal pour</th></tr></thead><tbody>
<tr><td><strong>Time blocking</strong></td><td>Chaque tâche a son bloc horaire</td><td>Journées variées, beaucoup de tâches</td></tr>
<tr><td><strong>Task batching</strong></td><td>Regrouper les tâches similaires dans un même bloc</td><td>E-mails, appels, administratif</td></tr>
<tr><td><strong>Day theming</strong></td><td>Un thème par jour (lundi : gestion, mardi : clients…)</td><td>Indépendants aux multiples casquettes</td></tr>
<tr><td><strong>Timeboxing</strong></td><td>Une durée maximale fixée, on s’arrête quand elle est écoulée</td><td>Tâches qui ont tendance à s’étirer</td></tr>
<tr><td><strong>Pomodoro</strong></td><td>Travail par sessions de 25 min et pauses de 5 min</td><td>Démarrer, tenir la concentration</td></tr>
</tbody></table></div>
<h2>Time blocking et Pomodoro : le bon duo</h2>
<p>Les deux se combinent très bien : le time blocking dit <em>quand</em> tu travailles sur une tâche, le Pomodoro dit <em>comment</em> tu travailles pendant ce bloc. Un bloc de 2 heures devient par exemple quatre sessions de 25 minutes avec des pauses courtes, puis une pause plus longue.</p>
<h2>Les erreurs qui font échouer la méthode</h2>
<ul><li><strong>Remplir 100 % de la journée.</strong> Vise 70 à 80 %.</li><li><strong>Des blocs trop courts pour le travail de fond.</strong> 30 minutes suffisent rarement pour entrer dans une tâche complexe.</li><li><strong>Abandonner le plan au premier débordement.</strong> Replanifie le reste de la journée en deux minutes.</li><li><strong>Ne jamais comparer prévu et réel.</strong> Sans mesure, tes estimations ne s’améliorent pas.</li></ul>
<h2>Faire du time blocking avec Tempo</h2>
<p>Le plus long, dans le time blocking, est de trouver la place de chaque tâche et de tout redéplacer quand la journée change. Tempo s’en charge : il propose un créneau pour chaque tâche selon ton énergie et tes disponibilités, mesure le temps réel avec son chrono (Pomodoro compris), et te propose où replacer ce qui a débordé.</p>
<p>Tu préfères le papier ? Notre <a href="{L("/planning-semaine-a-imprimer")}">planning de la semaine à imprimer</a> heure par heure est conçu pour le time blocking.</p>
{cta_box(L, "Ton time blocking, placé automatiquement", "Note tes tâches, Tempo construit les blocs et les ajuste au fil de la journée.")}
</div>'''


# ------------------------------------------------------------------ planning à imprimer
def print_body(C, L, A, icon):
    days = ''.join(f'<th scope="col" data-day="{i}"></th>' for i in range(7))
    simple_days = ''.join(f'<div class="day" data-day="{i}"></div>' for i in range(7))
    hours = ''.join(f'<option value="{h}"{" selected" if h == 7 else ""}>{h}h</option>' for h in (5, 6, 7, 8, 9))
    return ph(L, ['Guides', 'Planning de la semaine à imprimer'], 'Planning de la semaine à imprimer', 'Deux modèles gratuits au format A4 : un planning heure par heure pour le time blocking et un planning simple avec priorités. Les dates se remplissent toutes seules.') + f'''
<div class="wrap prose">
<div class="tools noprint"><label>Semaine du<input type="date" id="wkStart"></label><label>Première heure<select id="wkFrom">{hours}</select></label></div>
<div class="sheets">
<h2 class="noprint">Modèle 1 : semaine heure par heure (A4 paysage)</h2>
<div class="ctas noprint"><button class="btn pri" type="button" data-print="hours">Imprimer ce modèle</button></div>
<div class="sheet" data-id="hours"><h3 data-weekof></h3><div class="sub"><span>Planning de la semaine</span><span>Priorités : ______________________________</span></div>
<table><thead><tr><th></th>{days}</tr></thead><tbody id="hoursBody"></tbody></table>
<div class="wm">tempo. · planning gratuit</div></div>
<h2 class="noprint">Modèle 2 : semaine simple avec priorités (A4 portrait)</h2>
<div class="ctas noprint"><button class="btn pri" type="button" data-print="simple">Imprimer ce modèle</button></div>
<div class="sheet" data-id="simple"><h3 data-weekof></h3><div class="sub"><span>Ma semaine</span><span></span></div>
<div class="boxes"><div class="box">Mes 3 priorités</div><div class="box">À ne pas oublier</div><div class="box">Habitudes</div></div>
<div class="days" style="margin-top:12px">{simple_days}</div>
<div class="wm">tempo. · planning gratuit</div></div>
</div>
<div class="narrow" style="padding:0">
<h2>Comment utiliser ce planning</h2>
<ol><li><strong>Choisis la semaine</strong> ci-dessus : les jours se datent automatiquement.</li><li><strong>Imprime</strong> le modèle voulu. Dans la fenêtre d’impression, choisis « Enregistrer en PDF » si tu veux le garder ou l’envoyer.</li><li><strong>Inscris d’abord ce qui est fixe</strong> : rendez-vous, cours, trajets, repas.</li><li><strong>Note tes 3 priorités</strong> de la semaine et donne-leur un bloc de temps sur tes meilleures heures.</li><li><strong>Garde des cases vides</strong> : ce sont tes tampons pour les imprévus.</li></ol>
<h2>Heure par heure ou simple ?</h2>
<p>Le <strong>modèle heure par heure</strong> convient au <a href="{L("/time-blocking")}">time blocking</a> : chaque tâche reçoit un créneau précis. Le <strong>modèle simple</strong> convient si tes journées sont surtout faites de listes, avec peu de rendez-vous. Pour des conseils détaillés, lis notre guide pour <a href="{L("/organiser-sa-journee")}">organiser sa journée</a>.</p>
<h2>Et quand le papier ne suffit plus</h2>
<p>Le papier a une limite : quand une tâche déborde, il faut tout réécrire. Tempo garde la même logique de blocs, mais replace automatiquement ce qui n’a pas été fait, apprend la durée réelle de tes tâches et te rappelle tes rendez-vous.</p>
{cta_box(L, "La version qui se met à jour toute seule", "Tempo est gratuit, fonctionne sur téléphone et ordinateur, et ne demande pas d’inscription.")}
</div></div>'''


# ------------------------------------------------------------------ légal
def legal_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Mentions légales'], 'Mentions légales', 'Informations prévues par la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique.') + f'''
<div class="narrow prose">
<h2>Éditeur du site</h2>
<p>Le site et l’application Tempo sont édités par : {todo(e["name"], "Nom et prénom (ou raison sociale)")}<br>Statut : {todo(e["status"], "Particulier ou statut de l’entreprise")}<br>Adresse : {todo(e["address"], "Adresse postale")}<br>Contact : {todo(e["email"], "Adresse e-mail de contact")}<br>{("SIRET : " + e["siret"]) if e["siret"] else todo("", "SIRET (si entreprise)")}</p>
<p>Directeur de la publication : {todo(e["name"], "Nom et prénom")}.</p>
<h2>Hébergement</h2>
<p>Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis. Site : cloudflare.com.</p>
<h2>Propriété intellectuelle</h2>
<p>Les textes, le logo, l’interface et le code de Tempo sont protégés par le droit d’auteur. Toute reproduction sans autorisation est interdite, sauf courte citation avec mention de la source. Les polices Inter et Space Grotesk sont distribuées sous licence SIL Open Font License.</p>
<h2>Données personnelles</h2>
<p>Voir la <a href="{L("/confidentialite")}">politique de confidentialité</a>.</p>
<h2>Contact</h2>
<p>Pour toute question ou signalement : {todo(e["email"], "Adresse e-mail de contact")}.</p>
</div>'''


def privacy_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Confidentialité'], 'Politique de confidentialité', 'Ce que Tempo fait de tes données : le moins possible.', 'Dernière mise à jour : 13 décembre 2026') + f'''
<div class="narrow prose">
<div class="tip"><p><strong>En bref :</strong> sans compte, ton planning reste sur ton appareil et n’est envoyé nulle part. Pas de publicité, pas de traceur, pas de revente de données.</p></div>
<h2>Responsable du traitement</h2>
<p>{todo(e["name"], "Nom de l’éditeur")}, joignable à {todo(e["email"], "adresse e-mail de contact")}.</p>
<h2>Utilisation sans compte</h2>
<p>Tes tâches, catégories, réglages et statistiques sont enregistrés uniquement dans le stockage local de ton navigateur, sur ton appareil. Ils ne nous sont pas transmis. Si tu effaces les données de ton navigateur ou utilises « Effacer toutes mes données », elles sont supprimées définitivement : pense à faire une sauvegarde.</p>
<h2>Utilisation avec un compte (facultatif)</h2>
<p>Si tu crées un compte pour synchroniser plusieurs appareils, nous conservons ton adresse e-mail, ton prénom et une copie de ton planning, afin de te fournir le service (base légale : exécution du contrat). Ces données sont hébergées par Cloudflare. Elles sont conservées tant que ton compte existe et supprimées à sa fermeture. La connexion avec Google, si tu la choisis, nous transmet uniquement ton nom et ton adresse e-mail vérifiée.</p>
<h2>Services tiers utilisés ponctuellement</h2>
<ul><li><strong>Recherche d’adresse</strong> : quand tu saisis un lieu, le texte tapé est envoyé au service d’adresses de l’IGN (Géoplateforme, data.geopf.fr) pour proposer des adresses.</li><li><strong>Dictée vocale</strong> : quand tu utilises le micro, l’audio est traité par le service de reconnaissance vocale de ton navigateur (Google pour Chrome, Apple pour Safari, Microsoft pour Edge), selon leurs propres règles. Tempo ne reçoit que le texte reconnu et n’enregistre pas l’audio.</li><li><strong>Waze et Google Maps</strong> : uniquement si tu touches le bouton correspondant, l’adresse du rendez-vous leur est transmise pour calculer l’itinéraire.</li></ul>
<h2>Cookies et mesure d’audience</h2>
<p>Tempo n’utilise aucun cookie publicitaire ni outil de mesure d’audience. Seuls des cookies techniques sont déposés si tu te connectes à un compte, pour sécuriser la connexion et maintenir ta session. Aucun bandeau de consentement n’est donc nécessaire.</p>
<h2>Journaux techniques</h2>
<p>Comme tout site web, l’hébergeur enregistre temporairement des données techniques (adresse IP, date, page demandée) pour assurer la sécurité et le bon fonctionnement du service.</p>
<h2>Tes droits</h2>
<p>Tu disposes d’un droit d’accès, de rectification, d’effacement, de portabilité et d’opposition sur tes données. Sans compte, tu exerces ces droits directement dans l’application (export .json, effacement). Avec un compte, écris à {todo(e["email"], "adresse e-mail de contact")}. Tu peux aussi saisir la CNIL (cnil.fr).</p>
</div>'''


def terms_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Conditions d’utilisation'], 'Conditions générales d’utilisation', 'Les règles simples qui encadrent l’utilisation de Tempo.', 'Dernière mise à jour : 13 décembre 2026') + f'''
<div class="narrow prose">
<h2>1. Objet</h2><p>Les présentes conditions encadrent l’utilisation du site et de l’application Tempo, un service de planification édité par {todo(e["name"], "nom de l’éditeur")}. Utiliser Tempo vaut acceptation de ces conditions.</p>
<h2>2. Accès au service</h2><p>Tempo est accessible gratuitement depuis un navigateur récent. Il fonctionne sans compte. Nous faisons notre possible pour qu’il soit disponible en permanence, mais l’accès peut être interrompu pour maintenance ou pour des raisons indépendantes de notre volonté.</p>
<h2>3. Compte</h2><p>La création d’un compte est facultative. Tu t’engages à fournir une adresse e-mail valide et à garder tes accès confidentiels. Tu peux fermer ton compte à tout moment.</p>
<h2>4. Tes données</h2><p>Tu restes propriétaire de ton contenu (tâches, notes, catégories). Sans compte, il est stocké uniquement sur ton appareil et tu es responsable de ses sauvegardes ; l’application propose un export complet. Le traitement des données personnelles est décrit dans la <a href="{L("/confidentialite")}">politique de confidentialité</a>.</p>
<h2>5. Bon usage</h2><p>Tu t’engages à ne pas utiliser Tempo de manière illicite, à ne pas tenter d’en perturber le fonctionnement et à ne pas utiliser les fonctions d’invitation ou de partage pour envoyer des messages non sollicités.</p>
<h2>6. Responsabilité</h2><p>Tempo est un outil d’aide à l’organisation : les suggestions de créneaux, durées et heures de départ sont indicatives. Tu restes seul juge de ton emploi du temps. Nous ne pouvons être tenus responsables d’un rendez-vous manqué, d’une perte de données due à l’effacement du navigateur ou d’une indisponibilité temporaire du service.</p>
<h2>7. Propriété intellectuelle</h2><p>Le nom Tempo, le logo, l’interface et le code sont protégés. Ils ne peuvent être copiés ou réutilisés sans autorisation.</p>
<h2>8. Évolution du service et des conditions</h2><p>Tempo évolue régulièrement. Ces conditions peuvent être modifiées ; la date de mise à jour figure en haut de cette page. Si des options payantes sont proposées un jour, elles feront l’objet de conditions de vente distinctes, et ce qui est gratuit aujourd’hui le restera.</p>
<h2>9. Droit applicable</h2><p>Ces conditions sont soumises au droit français. En cas de litige, une solution amiable sera recherchée en priorité ; à défaut, les tribunaux français sont compétents. Contact : {todo(e["email"], "adresse e-mail de contact")}.</p>
</div>'''


def notfound_body(C, L, A, icon):
    return f'''<section class="final" style="min-height:60vh"><div class="wrap"><div class="kick">Erreur 404</div><h1>Cette page n’existe pas</h1><p class="lead">Elle a peut-être été déplacée. Your page may have moved.</p>
<div class="ctas" style="justify-content:center"><a class="btn pri" href="{L("/app/")}">Ouvrir Tempo</a><a class="btn" href="{L("/")}">Accueil</a><a class="btn" href="{L("/en/")}">English</a></div></div></section>'''


APP_LD = {'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Tempo', 'applicationCategory': 'ProductivityApplication', 'operatingSystem': 'Web, iOS, Android, Windows, macOS, Linux',
          'description': 'Planning intelligent gratuit : place tes tâches au meilleur moment, apprend leur durée réelle et replanifie ta journée.', 'inLanguage': ['fr', 'en'],
          'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}}


def pages():
    return [
        {'path': '/', 'alt': '/en/', 'home': True, 'prio': 1.0, 'title': 'Tempo · Planning intelligent gratuit qui organise ta journée', 'og': 'Tempo · le planning qui apprend ton rythme',
         'desc': 'Tempo place tes tâches au meilleur moment selon ton énergie, apprend leur durée réelle et replanifie ta journée. Gratuit, sans inscription, sur ordinateur et mobile.',
         'ld': [APP_LD, {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ_HOME]}], 'body': home_body},
        {'path': '/a-quoi-sert-tempo', 'alt': '/en/what-is-tempo', 'prio': 0.8, 'title': 'À quoi sert Tempo ? Le planning qui transforme ta liste en journée', 'desc': 'Tempo transforme ta liste de tâches en emploi du temps réaliste : créneaux suggérés, durées apprises, retards replanifiés. Pour étudiants, indépendants, salariés et parents.', 'body': what_body},
        {'path': '/comment-utiliser-tempo', 'alt': '/en/how-to-use-tempo', 'prio': 0.8, 'title': 'Comment utiliser Tempo : le guide complet du planning intelligent', 'desc': 'Ajouter une tâche en une phrase ou à la voix, laisser Tempo choisir le créneau, Pomodoro, retards, trajets, import Google, Outlook, Todoist : le mode d’emploi complet.', 'body': guide_body},
        {'path': '/faq', 'alt': '/en/faq', 'prio': 0.7, 'title': 'FAQ Tempo : prix, appareils, saisie vocale, import et confidentialité', 'desc': 'Les réponses aux questions sur Tempo : gratuit, sans compte, hors ligne, iPhone et Android, dictée vocale, import Google Agenda, Outlook, Todoist et TickTick.', 'ld': [faq_ld()], 'body': faq_body},
        {'path': '/captures', 'alt': '/en/screenshots', 'prio': 0.6, 'title': 'Captures d’écran de Tempo sur ordinateur et mobile', 'desc': 'Découvre Tempo en images : vue semaine Projecteur, tableau de bord, chrono Pomodoro, saisie vocale, statistiques et objectifs, sur ordinateur et téléphone.', 'body': shots_body},
        {'path': '/organiser-sa-journee', 'alt': '/en/how-to-plan-your-day', 'prio': 0.8, 'title': 'Comment organiser sa journée : méthode en 7 étapes et exemple', 'desc': 'Organiser sa journée efficacement : préparer la veille, 3 priorités, estimer avec marge, caler le difficile sur son énergie, bloquer du temps. Avec un exemple de journée type.',
         'ld': [{'@context': 'https://schema.org', '@type': 'Article', 'headline': 'Comment organiser sa journée : la méthode en 7 étapes', 'inLanguage': 'fr', 'datePublished': '2026-12-13', 'author': {'@type': 'Organization', 'name': 'Tempo'}}], 'body': day_body},
        {'path': '/time-blocking', 'alt': '/en/time-blocking', 'prio': 0.8, 'title': 'Time blocking : la méthode pour planifier par blocs de temps', 'desc': 'Le time blocking expliqué : définition, mise en place étape par étape, variantes (timeboxing, task batching, Pomodoro), exemple et erreurs à éviter.',
         'ld': [{'@context': 'https://schema.org', '@type': 'Article', 'headline': 'Time blocking : la méthode complète pour planifier par blocs de temps', 'inLanguage': 'fr', 'datePublished': '2026-12-13', 'author': {'@type': 'Organization', 'name': 'Tempo'}}], 'body': tb_body},
        {'path': '/planning-semaine-a-imprimer', 'alt': '/en/printable-weekly-planner', 'prio': 0.8, 'title': 'Planning de la semaine à imprimer gratuit (A4, PDF)', 'desc': 'Planning hebdomadaire gratuit à imprimer en A4 : heure par heure pour le time blocking ou simple avec priorités. Dates remplies automatiquement, enregistrable en PDF.', 'body': print_body},
        {'path': '/mentions-legales', 'alt': '/en/legal-notice', 'prio': 0.2, 'title': 'Mentions légales · Tempo', 'desc': 'Mentions légales du site et de l’application Tempo : éditeur, hébergeur, propriété intellectuelle.', 'body': legal_body},
        {'path': '/confidentialite', 'alt': '/en/privacy', 'prio': 0.3, 'title': 'Politique de confidentialité · Tempo', 'desc': 'Sans compte, ton planning reste sur ton appareil. Pas de publicité ni de traceur. Détail des données traitées par Tempo et de tes droits.', 'body': privacy_body},
        {'path': '/cgu', 'alt': '/en/terms', 'prio': 0.2, 'title': 'Conditions générales d’utilisation · Tempo', 'desc': 'Les conditions d’utilisation du site et de l’application Tempo : accès, compte, données, responsabilité, droit applicable.', 'body': terms_body},
        {'path': '/404', 'file': '404.html', 'noindex': True, 'title': 'Page introuvable · Tempo', 'desc': 'Cette page n’existe pas.', 'body': notfound_body},
    ]
