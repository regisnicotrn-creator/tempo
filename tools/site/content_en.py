# Tempo · site content in English.
LANG = 'en'
HOME = '/en/'
HOME_LABEL = 'Tempo, home'
SKIP = 'Skip to content'
MENU = 'Menu'
OPEN = 'Open Tempo'
OTHER_LANG_LABEL = 'Version française'
TAGLINE = 'The smart planner that learns your rhythm and organises your day for you.'
MADE = 'Made in France'

NAV = [('/en/what-is-tempo', 'What is Tempo'), ('/en/how-to-use-tempo', 'Guide'), ('/en/screenshots', 'Screenshots'), ('/en/faq', 'FAQ')]
FOOTER = [
    ('Product', [('/en/what-is-tempo', 'What is Tempo'), ('/en/how-to-use-tempo', 'How to use Tempo'), ('/en/screenshots', 'Screenshots'), ('/en/faq', 'FAQ'), ('/app/', 'Open the app')]),
    ('Free guides', [('/en/how-to-plan-your-day', 'How to plan your day'), ('/en/time-blocking', 'The time blocking method'), ('/en/printable-weekly-planner', 'Printable weekly planner')]),
    ('Information', [('/en/legal-notice', 'Legal notice'), ('/en/privacy', 'Privacy'), ('/en/terms', 'Terms of use')]),
]

EDITOR = {'name': '', 'status': '', 'address': '', 'email': '', 'siret': ''}


def todo(v, label):
    return v if v else f'<span class="todo">{label}: to be completed</span>'


def shot(A, name, alt, w, h, cls='', eager=False):
    return f'<img src="{A("shots/en-" + name + ".webp")}" alt="{alt}" width="{w}" height="{h}"{" class=" + chr(34) + cls + chr(34) if cls else ""}{"" if eager else " loading=" + chr(34) + "lazy" + chr(34)} decoding="async">'


D = (1440, 900)
MB = (780, 1688)


def cta_box(L, title, text):
    return f'<div class="cta-box"><h3>{title}</h3><p>{text}</p><div class="ctas"><a class="btn pri" href="{L("/app/")}" data-cta>Try Tempo for free</a><button class="btn" type="button" data-install>Download the app</button></div></div>'


def ph(L, crumbs, h1, lead, meta=''):
    cr = ' › '.join([f'<a href="{L("/en/")}">Home</a>'] + crumbs)
    return f'<div class="ph"><div class="narrow"><nav class="crumbs" aria-label="Breadcrumb">{cr}</nav><h1>{h1}</h1><p class="lead">{lead}</p>{f"<p class=meta>{meta}</p>" if meta else ""}</div></div>'


FAQ_HOME = [
    ('Is Tempo really free?', 'Yes. Every feature on this page is free, with unlimited tasks and no ads.'),
    ('Do I need an account?', 'No. Open Tempo and start. Your data stays on your device. An optional account will let you sync several devices.'),
    ('Does Tempo work on my phone?', 'Yes, on iPhone, Android, computers and tablets. You can install it like an app in one click, without an app store, and it works offline.'),
    ('What makes it “smart”?', 'Tempo compares how long you planned for each task with the real time measured by its timer, takes your energy at each hour into account and looks for the best free slot. When a task wasn’t done, it suggests where to move it.'),
]


def home_body(C, L, A, icon):
    feats = [
        ('rev', 'Quick entry', 'Type it or say it, Tempo understands', 'Type “Dentist Thursday 2pm 1h remind me the day before” or tap the mic and say it. Tempo fills in the day, time, duration, repeat and reminder. You check, you confirm.',
         ['Dates, times, durations and repeats in plain language', 'Mic button always under your thumb on mobile, V key on desktop', 'Or let Tempo pick the best slot by itself'],
         f'<div class="duo">{shot(A, "mob-voice", "Voice input in Tempo on mobile", *MB)}{shot(A, "mob-nlp", "Task filled in automatically from a sentence", *MB)}</div>'),
        ('', 'Your week at a glance', 'The Spotlight view', 'Today is highlighted, the past fades out, the current time is marked and late tasks stand out. Lightning bolts show your energy peaks: that’s where Tempo places demanding work.',
         ['Click an empty slot to add a task', 'Meals, sleep and public holidays built in', 'Day, week, month and year'],
         shot(A, 'desk-week', 'Tempo week view with today highlighted', *D)),
        ('rev', 'Timer and Pomodoro', 'Tempo learns how long things really take you', 'Start the timer when you begin. Tempo compares it with your estimate, learns your real gap for each type of task and adjusts its next suggestions. Your plans become realistic, week after week.',
         ['Pomodoro 25/5, 50/10, 90/20 or your own rhythm', 'A notification at every break', 'Checkable subtasks with their own duration'],
         shot(A, 'desk-pomo', 'Timer and Pomodoro sequence on a task', *D)),
        ('', 'When the day goes off track', 'Catch up in one tap', 'A task didn’t get done? Tempo shows you free slots over the next few days, with a preview of that day, and you choose. Or move it, complete it or drop it, one by one.',
         ['Smart rescheduling based on your free time', 'Warning when a day is overloaded, with a “Lighten” button', 'Departure reminder for appointments, with Waze or Google Maps'],
         shot(A, 'desk-dash', 'Tempo dashboard with the current task and late tasks', *D)),
    ]
    feat_html = ''.join(f'''<div class="feat {r}"><div class="txt"><div class="kick">{k}</div><h2>{t}</h2><p class="lead">{d}</p><ul>{"".join(f"<li>{x}</li>" for x in li)}</ul></div><figure>{fig}</figure></div>''' for r, k, t, d, li, fig in feats)
    more = [('target', 'Goals and habits', 'Break a goal into dated steps, track your habits day after day.'),
            ('chart', 'Useful statistics', 'Real time per category, accuracy of your estimates, consistency.'),
            ('import', 'One-click import', 'Google Calendar, Outlook, Apple (.ics), Todoist and TickTick: no starting from scratch.'),
            ('sun', 'Easy on the eyes', 'Dark, light, pastel and blue-light filter themes.'),
            ('wifi', 'Offline', 'Tempo works without a connection, even on the underground.'),
            ('globe', 'English and French', 'The whole app, including natural-language input.')]
    more_html = ''.join(f'<div class="card"><div class="ico">{icon(i)}</div><h3>{t}</h3><p>{d}</p></div>' for i, t, d in more)
    rows = [('Places your tasks in free slots', 'n', 'n', 'y'), ('Learns how long your tasks really take', 'n', 'n', 'y'), ('Considers your energy at each hour', 'n', 'n', 'y'),
            ('Suggests where to move what wasn’t done', 'n', 'n', 'y'), ('Fixed-time appointments', 'y', 'n', 'y'), ('Lists and subtasks', 'n', 'y', 'y'), ('Voice and plain-language entry', '~', '~', 'y')]
    mark = {'y': '<span class="y" aria-label="yes">✓</span>', 'n': '<span class="n" aria-label="no">–</span>', '~': '<span class="n">sometimes</span>'}
    tbl = ''.join(f'<tr><td>{r[0]}</td><td>{mark[r[1]]}</td><td>{mark[r[2]]}</td><td>{mark[r[3]]}</td></tr>' for r in rows)
    faq = ''.join(f'<details><summary>{q}</summary><div class="a"><p>{a}</p></div></details>' for q, a in FAQ_HOME)
    return f'''
<section class="hero"><div class="wrap"><div class="txt">
<span class="pill"><b>New</b> Add a task by voice</span>
<h1>The planner that <em>learns your rhythm</em></h1>
<p class="lead">Tempo turns your to-do list into a realistic day: it puts every task at the right time, learns how long it really takes you and reschedules when your day goes off track.</p>
<div class="ctas"><a class="btn pri" href="{L("/app/")}" data-cta>Start for free</a><button class="btn" type="button" data-install>{icon("download")}Download the app</button></div>
<div class="proof"><span>{icon("gift")}Free</span><span>{icon("lock")}No sign-up</span><span>{icon("wifi")}Works offline</span></div>
</div><div class="shots">{shot(A, "desk-week", "The weekly planner in Tempo", *D, "desk", eager=True)}{shot(A, "mob-dash", "Tempo on a phone", *MB, "mob", eager=True)}</div></div></section>

<section class="sec-alt" id="why"><div class="wrap">
<div class="head c"><div class="kick">What Tempo is for</div><h2>Your list overflows, and so does your day</h2><p class="lead">A to-do list tells you what to do, never when. A calendar tells you when, but knows nothing about you. Tempo does both, and gets better every day.</p></div>
<div class="cards">
<div class="card"><div class="ico">{icon("list")}</div><h3>From list to schedule</h3><p>You write down your tasks, Tempo finds them a place between appointments, meals and sleep.</p></div>
<div class="card"><div class="ico">{icon("clock")}</div><h3>Estimates that get accurate</h3><p>We underestimate almost everything. Tempo measures, compares and corrects your next estimates.</p></div>
<div class="card"><div class="ico">{icon("bolt")}</div><h3>The right time for each task</h3><p>Demanding work on your energy peaks, admin in the dips.</p></div>
<div class="card"><div class="ico">{icon("redo")}</div><h3>Nothing falls through the cracks</h3><p>Whatever isn’t done is spotted and moved to where you actually have room.</p></div>
</div></div></section>

<section id="features"><div class="wrap">{feat_html}</div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">How it works</div><h2>Three steps, two minutes</h2></div>
<div class="steps">
<div class="card"><h3>Write down what you need to do</h3><p>Type a sentence, say it or import your calendar. No forms to fill in.</p></div>
<div class="card"><h3>Tempo suggests the slots</h3><p>It finds the best place based on importance, deadline, your energy and your free time.</p></div>
<div class="card"><h3>Get going, Tempo learns</h3><p>Start the timer, tick, reschedule. Every day, its suggestions fit your reality better.</p></div>
</div>
<p style="text-align:center;margin-top:28px"><a href="{L("/en/how-to-use-tempo")}">Read the full guide →</a></p>
</div></section>

<section><div class="wrap">
<div class="head c"><div class="kick">Everything else</div><h2>What you need, nothing you don’t</h2></div>
<div class="cards c3">{more_html}</div></div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">Comparison</div><h2>Why not just a calendar?</h2></div>
<div class="scroll"><table class="tbl"><thead><tr><th scope="col">What you need</th><th scope="col">Regular calendar</th><th scope="col">To-do list</th><th scope="col">Tempo</th></tr></thead><tbody>{tbl}</tbody></table></div>
</div></section>

<section id="pricing"><div class="wrap"><div class="price">
<div><div class="kick">Pricing</div><div class="big">€0 <small>forever for the essentials</small></div><p class="lead" style="margin-top:14px">No limited trial, no credit card, no ads. Your data stays with you.</p></div>
<ul><li>Unlimited tasks</li><li>Slot suggestions</li><li>Timer and Pomodoro</li><li>Voice input</li><li>Day, week, month, year views</li><li>Reminders and notifications</li><li>Goals and habits</li><li>.ics import and export</li><li>Statistics</li><li>Offline</li></ul>
</div></div></section>

<section class="sec-alt" id="faq"><div class="narrow">
<div class="head c"><div class="kick">FAQ</div><h2>You might be wondering…</h2></div>
{faq}
<p style="margin-top:24px"><a href="{L("/en/faq")}">All questions →</a></p>
</div></section>

<section class="sec-alt"><div class="wrap">
<div class="head c"><div class="kick">Free guides</div><h2>Get organised, even without Tempo</h2></div>
<div class="cards">
<a class="card" href="{L("/en/how-to-plan-your-day")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("sun")}</div><h3>How to plan your day</h3><p>The 7-step method, with a sample daily schedule.</p></a>
<a class="card" href="{L("/en/time-blocking")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("cal")}</div><h3>Time blocking</h3><p>Planning in blocks of time: the complete method and the mistakes to avoid.</p></a>
<a class="card" href="{L("/en/printable-weekly-planner")}" style="text-decoration:none;color:inherit"><div class="ico">{icon("download")}</div><h3>Printable weekly planner</h3><p>Two free A4 templates, dated automatically.</p></a>
</div></div></section>

<section class="final"><div class="wrap">
<h2>Your next day deserves a real plan</h2>
<p class="lead">Open Tempo, write down three tasks, watch it place them. It’s free and takes two minutes.</p>
<div class="ctas" style="justify-content:center"><a class="btn pri" href="{L("/app/")}" data-cta>Start for free</a><button class="btn" type="button" data-install>{icon("download")}Download the app</button></div>
<p class="note">Computer, iPhone, Android. No sign-up.</p>
</div></section>'''


def what_body(C, L, A, icon):
    return ph(L, ['What is Tempo'], 'What is Tempo for?', 'Tempo is a smart planner: it turns your to-do list into a realistic schedule and adjusts it as your days unfold.') + f'''
<div class="narrow prose">
<h2>The problem: a list is not a plan</h2>
<p>Most of us run our days with two tools that don’t talk to each other. On one side, a to-do list that never stops growing. On the other, a calendar that holds appointments but not the actual work. The result: at 5pm you discover the day never had enough hours for everything you planned.</p>
<p>Tempo brings the two together. Every task has a duration, an importance and possibly a deadline. Tempo then looks for where it really fits: between your appointments, around your meals, your sleep and your best hours.</p>
<h2>What Tempo does for you</h2>
<ul>
<li><strong>It suggests the best slots.</strong> For each task, Tempo finds the free slots and ranks them by your energy at that hour, the task’s importance and its deadline.</li>
<li><strong>It learns your real durations.</strong> The built-in timer measures the time spent. If “Do the accounts” takes you 40% longer than planned on average, Tempo remembers next time.</li>
<li><strong>It rescues days that go off track.</strong> Unfinished tasks are spotted and Tempo suggests where to move them, with a preview of that day.</li>
<li><strong>It reminds you at the right moment.</strong> Reminders before a task, the day before an appointment, and a departure time for trips, with a direct link to Waze or Google Maps.</li>
<li><strong>It keeps the long term in sight.</strong> Goals split into steps, habits tracked day by day, statistics on your real time.</li>
</ul>
<figure>{shot(A, "desk-day", "Tempo day view with suggested slots", *D)}<figcaption>The day view: fixed appointments, tasks placed by Tempo and your energy hour by hour.</figcaption></figure>
<h2>Who is it for?</h2>
<h3>Students</h3><p>Revising several subjects at once, handing in assignments on different dates, keeping time for sport and friends: Tempo spreads the work before each deadline instead of leaving it all for the night before.</p>
<h3>Freelancers</h3><p>Several clients, calls at fixed times, prospecting and invoicing to squeeze in between: Tempo protects your appointments and fills the gaps with what matters.</p>
<h3>Employees</h3><p>Between meetings, long stretches for deep work are rare. Tempo finds the slots that are long enough and puts the tasks that need focus there.</p>
<h3>Parents</h3><p>School, activities, shopping, doctor’s appointments: everything in one place, with reminders that arrive when they should.</p>
<h2>What Tempo doesn’t do</h2>
<p>Tempo doesn’t decide for you: it suggests, you confirm. It doesn’t sell your data or show ads. And it doesn’t need an account to work: everything stays on your device unless you choose to sync.</p>
<div class="tip"><p><strong>In one sentence:</strong> Tempo takes you from “I have too much to do” to “I know what to do now, and everything else has its place”.</p></div>
{cta_box(L, "Try it with your real day", "Write down three tasks for tomorrow and see where Tempo puts them. Free, no sign-up.")}
</div>'''


def guide_body(C, L, A, icon):
    toc = [('start', 'Get started in two minutes'), ('add', 'Add a task'), ('voice', 'Add a task by voice'), ('slots', 'Let Tempo pick the slot'), ('views', 'Views: day, week, month, year'),
           ('timer', 'Timer and Pomodoro'), ('late', 'Catch up on late tasks'), ('rhythm', 'Meals, sleep and energy'), ('trips', 'Appointments and travel'), ('goals', 'Goals and habits'),
           ('import', 'Import your calendar'), ('install', 'Install the app'), ('keys', 'Keyboard shortcuts')]
    tl = ''.join(f'<li><a href="#{a}">{t}</a></li>' for a, t in toc)
    return ph(L, ['How to use Tempo'], 'How to use Tempo', 'The complete guide, from your first task to advanced settings. Ten minutes to read, or just jump to the part you need.') + f'''
<div class="narrow prose">
<nav class="toc" aria-label="Contents"><b>Contents</b><ol>{tl}</ol></nav>
<h2 id="start">1. Get started in two minutes</h2>
<p>Open <a href="{L("/app/")}">the app</a>. Tempo only asks for your first name. That’s it: your wake-up, bedtime and meal times can be set later in Settings. You can also load a <strong>sample planner</strong> to explore without breaking anything: your real planner is neither changed nor erased.</p>
<p>No account is needed. Your data is saved on your device. To use Tempo in English, pick English in Settings (it follows your browser language by default).</p>
<h2 id="add">2. Add a task</h2>
<p>The quickest way is the <strong>quick-entry bar</strong> on the dashboard. Write the way you talk:</p>
<ul>
<li>“Dentist Thursday 2pm 1h remind me the day before”</li>
<li>“Call the bank tomorrow morning 15 min”</li>
<li>“Gym every Monday and Thursday 6:30pm for 1h”</li>
<li>“Emma’s birthday March 12 every year”</li>
<li>“Quarterly report urgent #Work”</li>
</ul>
<p>Tempo recognises the day, time, duration, repeat (daily, weekly, monthly or yearly), reminders, importance (“urgent”, “important”), category (#Work) and place (@London). It shows what it understood in the task window: you correct it if needed and confirm.</p>
<p>Prefer a form? The <strong>+ Add</strong> button (or the <strong>N</strong> key) opens the full window: title, duration on a wheel, category, importance, deadline, subtasks, place and reminders.</p>
<h2 id="voice">3. Add a task by voice</h2>
<p>On a phone, the round <strong>mic button</strong> at the bottom right is always visible. On a computer, it sits in the quick-entry bar, and the <strong>V</strong> key starts it from any screen. Say your sentence naturally, as above, then tap “Done”. Tempo handles it exactly like a typed sentence.</p>
<figure>{shot(A, "mob-voice", "Voice input in Tempo", *MB)}<figcaption>Voice input shows what you say as you speak.</figcaption></figure>
<div class="tip"><p>Voice input works in Chrome, Edge and Safari. Speech recognition is provided by your browser (Google, Apple or Microsoft) and needs an internet connection. On Firefox, use your keyboard’s microphone.</p></div>
<h2 id="slots">4. Let Tempo pick the slot</h2>
<p>When a task has no time, Tempo suggests the <strong>best slots</strong> over the next few days. Each suggestion considers:</p>
<ul><li>your fixed appointments, meals and sleep;</li><li>your <strong>energy</strong> at each hour (⚡ marks your peaks);</li><li>the task’s importance and deadline;</li><li>how full each day is, so none gets overloaded.</li></ul>
<p>Pick a suggestion with one tap. Tasks marked “fixed time” (an appointment, for example) are never moved automatically.</p>
<h2 id="views">5. Views: day, week, month, year</h2>
<p><strong>Day</strong>: the hour-by-hour timeline, or the list. <strong>Week</strong>: the Spotlight view highlights today, fades the past, marks the current time and makes late tasks stand out; tap a task to open it or an empty slot to add one. <strong>Month</strong> and <strong>Year</strong>: the big picture, with public holidays and yearly events.</p>
<figure>{shot(A, "desk-week", "Spotlight week view", *D)}<figcaption>The Spotlight week view.</figcaption></figure>
<h2 id="timer">6. Timer and Pomodoro</h2>
<p>Open a task and tap <strong>Start</strong>. The timer keeps running even if you switch screens. When you finish, Tempo compares the real time with your estimate and adjusts its next suggestions for that type of task.</p>
<p>In the <strong>Sequence</strong> field, choose a rhythm: Pomodoro 25/5 with a long break every four sessions, 50/10, 90/20, or create your own (for example 40 minutes of work, 8 minutes of break). Tempo sends a notification at each phase change.</p>
<p><strong>Subtasks</strong> can be ticked one by one and reordered with the arrows or by drag and drop.</p>
<h2 id="late">7. Catch up on late tasks</h2>
<p>A planned task didn’t get done? It appears in the <strong>Late tasks</strong> card on the dashboard. For each one: <strong>Reschedule</strong> (Tempo shows free slots with a preview of the day), <strong>Done</strong>, <strong>Skip</strong> or <strong>Delete</strong>. You can also select several and reschedule them at once.</p>
<p>If a day is more than 85% full, Tempo warns you and offers to <strong>lighten</strong> it.</p>
<h2 id="rhythm">8. Meals, sleep and energy</h2>
<p>In <strong>Settings</strong>, enter your wake-up time, bedtime and meals. You can change them for a specific day: a lie-in on Sunday, a late dinner on Friday. Tempo never places a task on those times.</p>
<p>For energy, Tempo uses the most common curve: a peak in late morning, a dip after lunch and a second wind in late afternoon. The ⚡ marks in the week view show these peaks.</p>
<h2 id="trips">9. Appointments and travel</h2>
<p>Add a place to a task and a travel time. Tempo blocks that time before the appointment, tells you when to leave and offers to open <strong>Waze</strong> or <strong>Google Maps</strong> in one tap.</p>
<h2 id="goals">10. Goals and habits</h2>
<p>A goal (“Prepare the trade show”) is split into steps with their durations; Tempo spreads them before the target date. <strong>Habits</strong> (reading, sport, meditation) are ticked each day and show your consistency.</p>
<h2 id="import">11. Import your calendar</h2>
<p>In <strong>Settings › Account and data</strong>:</p>
<ul><li><strong>Google Calendar, Outlook, Apple Calendar</strong>: export an .ics file and import it. Repeats and to-do lists are kept.</li><li><strong>Todoist</strong>: export a project as CSV; subtasks and priorities are kept.</li><li><strong>TickTick</strong>: Settings › Account › Generate backup, then import the .csv file.</li></ul>
<p>Undated tasks are placed automatically over the next two weeks. You can also export your planner as .ics or make a full .json backup.</p>
<h2 id="install">12. Install the app</h2>
<p>Tempo installs like an app, without an app store:</p>
<ul><li><strong>iPhone and iPad</strong>: in Safari, Share button then “Add to Home Screen”.</li><li><strong>Android</strong>: Chrome’s ⋮ menu then “Install app”.</li><li><strong>Computer</strong>: in Chrome or Edge, the install icon on the right of the address bar. On a Mac with Safari: File › Add to Dock.</li></ul>
<p>Once installed, Tempo opens full screen, works offline and can send you notifications.</p>
<h2 id="keys">13. Keyboard shortcuts</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Key</th><th>Action</th></tr></thead><tbody><tr><td><strong>N</strong></td><td>New task</td></tr><tr><td><strong>V</strong></td><td>Dictate a task</td></tr><tr><td><strong>Esc</strong></td><td>Close the open window</td></tr><tr><td><strong>↑ ↓</strong></td><td>Scroll the wheels (time, duration)</td></tr></tbody></table></div>
{cta_box(L, "Ready to try?", "The easiest way to understand Tempo is to use it with tomorrow’s plans.")}
</div>'''


FAQ = [
    ('General', [
        ('What is Tempo?', 'Tempo is a free smart planner that works on computers and phones. It places your tasks in your free slots, learns how long they really take you and helps you reschedule what didn’t get done.'),
        ('Is Tempo free?', 'Yes. All current features are free, with unlimited tasks and no ads. If paid options ever arrive, what is free today will stay free.'),
        ('Do I need an account?', 'No. Tempo works without an account: your data is saved on your device. An optional account will let you sync several devices.'),
        ('Which devices does Tempo work on?', 'Any recent device with a browser: iPhone, iPad, Android, Windows, Mac, Linux, Chromebook. You can install it like an app from the browser.'),
        ('Is Tempo on the App Store or Google Play?', 'Not yet. Tempo installs directly from the browser, in one click, and behaves like an app: icon, full screen, offline and notifications.'),
        ('Does Tempo work offline?', 'Yes. Once opened the first time, Tempo works without a connection. Only voice input and address search need the internet.'),
    ]),
    ('Using Tempo', [
        ('How does Tempo pick a slot?', 'It looks for free time (outside appointments, meals and sleep) and ranks it by your energy at that hour, the task’s importance, its deadline and how full each day is. You choose from its suggestions.'),
        ('How do I add a task by voice?', 'Tap the mic button (bottom right on a phone, in the quick-entry bar on a computer, or press V) and say, for example, “Dentist Thursday at 2pm for one hour, remind me the day before”. Voice input works in Chrome, Edge and Safari.'),
        ('What sentences does Tempo understand?', 'Days (tomorrow, Thursday, March 12, in 3 days), times (2pm, 2:30pm, noon, tonight), durations (1h, 45 min, for 2 hours), repeats (every day, every Monday, every month, every year), reminders (remind me 30 min before, the day before), importance (urgent), category (#Work) and place (@London).'),
        ('Can I use the Pomodoro technique?', 'Yes. Choose a sequence on a task: 25/5 with a long break, 50/10, 90/20, or your own rhythm. Tempo notifies you at every break and every restart.'),
        ('How do I create a birthday that repeats every year?', 'Type “Emma’s birthday March 12 every year”, or choose the “Every year” repeat in the task window.'),
        ('What happens if I don’t do a task?', 'It appears in “Late tasks”. You can reschedule it (Tempo suggests slots with a preview of the day), mark it done, skip it or delete it.'),
        ('Does Tempo know about public holidays?', 'Yes: French public holidays and school holidays are built in for now, shown in the month and year views and on the dashboard.'),
    ]),
    ('Import, data and privacy', [
        ('Can I import my Google, Outlook or Apple calendar?', 'Yes, with an .ics file exported from your calendar. Repeats and tasks (VTODO) are kept. Automatic two-way sync is in the works.'),
        ('Can I import my Todoist or TickTick tasks?', 'Yes, with Todoist’s CSV export or TickTick’s CSV backup. Subtasks, priorities, dates and repeats are kept.'),
        ('Where is my data stored?', 'On your device, in the browser’s storage. Nothing is sent to a server unless you use an account. Remember to make a backup (.json) from Settings from time to time.'),
        ('Does Tempo use advertising cookies or trackers?', 'No. Tempo has no ads, no third-party analytics and no trackers. See the <a href="/en/privacy">privacy policy</a>.'),
        ('How do I delete my data?', 'Settings › Account and data › Erase all my data from this device. It’s immediate and permanent.'),
    ]),
]


def faq_ld():
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for _, qs in FAQ for q, a in qs]}


def faq_body(C, L, A, icon):
    out = ''
    for g, qs in FAQ:
        out += f'<h2>{g}</h2>' + ''.join(f'<details><summary>{q}</summary><div class="a"><p>{a.replace(chr(34) + "/en/privacy" + chr(34), chr(34) + L("/en/privacy") + chr(34))}</p></div></details>' for q, a in qs)
    return ph(L, ['FAQ'], 'Frequently asked questions', 'Everything people ask about Tempo: price, devices, voice input, import and privacy.') + f'<div class="narrow prose">{out}{cta_box(L, "Question not listed?", "The quickest answer is often to try it: Tempo is free and needs no sign-up.")}</div>'


SHOTS = [('desk-week', 'Spotlight week view', 'Today highlighted, the current time, late tasks and your energy peaks.', 'd'),
         ('desk-dash', 'Dashboard', 'The current task with its timer, upcoming events and tasks to catch up on.', 'd'),
         ('desk-day', 'Day view', 'Fixed appointments, tasks placed by Tempo, meals and energy hour by hour.', 'd'),
         ('desk-pomo', 'Timer and Pomodoro', 'A sequence of work and breaks that fits your rhythm.', 'd'),
         ('desk-nlp', 'Natural-language input', 'One sentence is enough: Tempo fills in the date, time, duration and reminder.', 'd'),
         ('desk-month', 'Month view', 'Public holidays and how full each day is.', 'd'),
         ('desk-stats', 'Statistics', 'Real time per category and accuracy of your estimates.', 'd'),
         ('desk-goals', 'Goals and habits', 'Goals split into steps and habits tracked every day.', 'd'),
         ('mob-dash', 'On your phone', 'The dashboard and the always-available mic button.', 'm'),
         ('mob-voice', 'Voice input', 'Say your task, Tempo writes it and understands it.', 'm'),
         ('mob-week', 'Week on your phone', 'Your week as a list, day by day.', 'm'),
         ('mob-nlp', 'Task understood', 'Tempo shows what it understood before you confirm.', 'm')]


def shots_body(C, L, A, icon):
    figs = ''.join(f'<figure>{shot(A, n, t, *(D if k == "d" else MB))}<figcaption><b>{t}</b>{d}</figcaption></figure>' for n, t, d, k in SHOTS)
    return ph(L, ['Screenshots'], 'Tempo screenshots', 'Tempo on computer and phone: day, week and month views, timer, voice input and statistics.') + f'<div class="wrap"><div class="gal">{figs}</div></div><div class="narrow prose" style="padding-top:0">{cta_box(L, "Want to see it with your tasks?", "Open Tempo and load the sample planner, or start right away with your own.")}</div>'


def day_body(C, L, A, icon):
    return ph(L, ['Guides', 'How to plan your day'], 'How to plan your day: the 7-step method', 'A simple, realistic method to finish what matters without finishing exhausted, with a sample daily schedule.', '8-minute read') + f'''
<div class="narrow prose">
<p>Planning your day isn’t about filling every minute. It’s about deciding <strong>in advance</strong> what matters, giving it a realistic slot, and keeping enough slack to absorb the unexpected. Here is the method we recommend, and the one Tempo is built on.</p>
<nav class="toc" aria-label="Contents"><b>The 7 steps</b><ol><li><a href="#s1">Prepare the evening before</a></li><li><a href="#s2">Pick three priorities</a></li><li><a href="#s3">Estimate, then add 20%</a></li><li><a href="#s4">Match hard work to your energy</a></li><li><a href="#s5">Block time in your calendar</a></li><li><a href="#s6">Plan buffers</a></li><li><a href="#s7">Review in 5 minutes</a></li></ol></nav>
<h2 id="s1">1. Prepare the evening before</h2>
<p>Five minutes at the end of the day is enough. You still know what’s pending, and you avoid starting tomorrow by wondering what to do. Look at tomorrow’s appointments, what didn’t get done today and the deadlines coming up.</p>
<h2 id="s2">2. Pick three priorities, not ten</h2>
<p>Out of everything you could do, pick <strong>three tasks</strong> that would make tomorrow a good day if they were finished. No more. Everything else is a bonus. A list of fifteen “priority” tasks is not a list of priorities.</p>
<p>To choose, ask yourself two questions: what has a close deadline? What unblocks other things or other people?</p>
<h2 id="s3">3. Estimate the duration, then add 20%</h2>
<p>We almost always underestimate the time needed, even for tasks we’ve done before: psychologists call it the <strong>planning fallacy</strong>. Give each task a duration, then add about 20%. Better still: measure the real time for a few weeks to learn your own gap.</p>
<div class="tip"><p>In Tempo, the timer does this for you: it compares your estimates with the real time, task by task, and corrects the next ones.</p></div>
<h2 id="s4">4. Match hard work to your energy</h2>
<p>Your focus varies through the day. Many people are most effective in late morning, with a dip after lunch, but your rhythm may differ. Put demanding work (writing, thinking, learning) on your peaks, and keep the dips for email, admin and calls.</p>
<h2 id="s5">5. Block time in your calendar</h2>
<p>A task with no place in the calendar is unlikely to get done. Reserve a <strong>block of time</strong> for each of your three priorities, as you would for an appointment. That’s the principle of <a href="{L("/en/time-blocking")}">time blocking</a>.</p>
<h2 id="s6">6. Plan buffers</h2>
<p>Don’t fill more than 70 to 80% of your day. Interruptions, longer journeys and tasks that overrun always happen. Leave 15 minutes between two big blocks and keep a free slot in late afternoon to catch up.</p>
<h2 id="s7">7. Review in 5 minutes</h2>
<p>At the end of the day, tick what’s done and decide for each remaining task: move it (and to when), delegate it or drop it. Then go back to step 1 for tomorrow. This short cycle, repeated every day, is what makes planning last.</p>
<h2>Sample daily schedule</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Time</th><th>Block</th><th>Why then</th></tr></thead><tbody>
<tr><td>7:00 – 8:30</td><td>Wake up, breakfast, commute</td><td>Fixed routine</td></tr>
<tr><td>8:30 – 8:45</td><td>Review today’s plan</td><td>Start without hesitating</td></tr>
<tr><td>8:45 – 10:45</td><td><strong>Priority 1</strong>: write the client proposal</td><td>Focus peak</td></tr>
<tr><td>10:45 – 11:00</td><td>Break</td><td>Buffer</td></tr>
<tr><td>11:00 – 12:00</td><td><strong>Priority 2</strong>: prepare Thursday’s meeting</td><td>Still fresh</td></tr>
<tr><td>12:00 – 13:00</td><td>Lunch</td><td>Protected</td></tr>
<tr><td>13:00 – 14:00</td><td>Email, calls, admin</td><td>After-lunch dip</td></tr>
<tr><td>14:00 – 15:00</td><td>Fixed appointment</td><td>Set by others</td></tr>
<tr><td>15:15 – 16:15</td><td><strong>Priority 3</strong>: review the budget</td><td>Second wind</td></tr>
<tr><td>16:15 – 17:15</td><td>Free: catch-up and surprises</td><td>Buffer</td></tr>
<tr><td>17:15 – 17:30</td><td>Review and plan tomorrow</td><td>Close the day</td></tr>
</tbody></table></div>
<h2>The most common mistakes</h2>
<ul><li><strong>Planning without durations.</strong> “Do the report” doesn’t say whether it takes 30 minutes or 4 hours.</li><li><strong>Ignoring meetings and travel.</strong> A day with three meetings doesn’t have eight hours of work available.</li><li><strong>Putting everything in the morning.</strong> Your energy isn’t infinite: alternate demanding and light work.</li><li><strong>Never consciously rescheduling.</strong> A task that slips day after day without a decision ends up weighing on you. Move it to a specific date, or drop it.</li></ul>
<h2>Paper or app?</h2>
<p>Paper works very well to start with: our <a href="{L("/en/printable-weekly-planner")}">printable weekly planner</a> is made for it. An app becomes useful when you want rescheduling, reminders and learning your durations to happen on their own. That’s exactly what Tempo does: you write down your tasks, it places them according to your energy, measures the real time and suggests where to move what wasn’t done.</p>
{cta_box(L, "Apply the method effortlessly", "Tempo prepares your day following these 7 steps and adjusts it when it goes off track.")}
</div>'''


def tb_body(C, L, A, icon):
    return ph(L, ['Guides', 'Time blocking'], 'Time blocking: the complete method to plan in blocks of time', 'What it is, how to set it up step by step, its variants and the mistakes that make it fail.', '9-minute read') + f'''
<div class="narrow prose">
<h2>What is time blocking?</h2>
<p><strong>Time blocking</strong> means splitting your day into slots, each reserved for one specific activity: “9–11am: write the report”, “2–2:30pm: email”. Instead of picking from a list as you go, you decide in advance <strong>when</strong> each thing will get done.</p>
<p>The method was popularised notably by author Cal Newport, who plans every minute of his working days this way. But the idea is old: treat your time like a budget, and spend it on purpose.</p>
<h2>Why it works</h2>
<ul><li><strong>Fewer decisions.</strong> You no longer ask “what do I do now?”: the answer is in the calendar.</li><li><strong>More focus.</strong> A block dedicated to one task limits context switching, which is costly for attention.</li><li><strong>A realistic plan.</strong> Placing tasks in time instantly shows whether the day is overloaded.</li><li><strong>Important work is protected.</strong> A reserved block is harder for meetings and requests to eat into.</li></ul>
<h2>Setting up time blocking, step by step</h2>
<h3>1. Start with what’s fixed</h3><p>Appointments, meetings, travel, meals, school pick-ups: everything that doesn’t move goes into the calendar first.</p>
<h3>2. List your tasks and give them a duration</h3><p>Without a duration, you can’t block time. Be honest and add a margin: about 20% extra is a good starting point.</p>
<h3>3. Put important tasks on your best hours</h3><p>Keep your peak moments for deep work. Blocks of 60 to 120 minutes suit most demanding tasks.</p>
<h3>4. Batch small tasks</h3><p>Email, calls, invoices: group them in one or two “admin” blocks instead of letting them interrupt the day.</p>
<h3>5. Add buffers</h3><p>15 minutes between big blocks, and a free block at the end of the day. A schedule with no slack breaks at the first surprise.</p>
<h3>6. Adjust during the day</h3><p>A block overruns? That’s not failure: move the rest consciously instead of abandoning the plan. That’s what separates time blocking from a wish list.</p>
<figure>{shot(A, "desk-week", "A week planned in blocks of time in Tempo", *D)}<figcaption>A week in blocks in Tempo: fixed appointments, placed tasks and buffers.</figcaption></figure>
<h2>The variants</h2>
<div class="scroll"><table class="tbl"><thead><tr><th>Method</th><th>Principle</th><th>Best for</th></tr></thead><tbody>
<tr><td><strong>Time blocking</strong></td><td>Each task gets its own time slot</td><td>Varied days, many tasks</td></tr>
<tr><td><strong>Task batching</strong></td><td>Group similar tasks in one block</td><td>Email, calls, admin</td></tr>
<tr><td><strong>Day theming</strong></td><td>One theme per day (Monday: management, Tuesday: clients…)</td><td>Freelancers wearing many hats</td></tr>
<tr><td><strong>Timeboxing</strong></td><td>A fixed maximum time; stop when it runs out</td><td>Tasks that tend to drag on</td></tr>
<tr><td><strong>Pomodoro</strong></td><td>Work in 25-minute sessions with 5-minute breaks</td><td>Getting started, sustaining focus</td></tr>
</tbody></table></div>
<h2>Time blocking and Pomodoro: the perfect pair</h2>
<p>The two combine very well: time blocking says <em>when</em> you work on a task, Pomodoro says <em>how</em> you work during that block. A 2-hour block becomes, for example, four 25-minute sessions with short breaks, then a longer one.</p>
<h2>Mistakes that make the method fail</h2>
<ul><li><strong>Filling 100% of the day.</strong> Aim for 70 to 80%.</li><li><strong>Blocks too short for deep work.</strong> 30 minutes is rarely enough to get into a complex task.</li><li><strong>Dropping the plan at the first overrun.</strong> Re-plan the rest of the day in two minutes.</li><li><strong>Never comparing planned and actual time.</strong> Without measuring, your estimates don’t improve.</li></ul>
<h2>Time blocking with Tempo</h2>
<p>The longest part of time blocking is finding a place for each task and moving everything when the day changes. Tempo handles it: it suggests a slot for each task based on your energy and availability, measures the real time with its timer (Pomodoro included), and suggests where to put what overran.</p>
<p>Prefer paper? Our hour-by-hour <a href="{L("/en/printable-weekly-planner")}">printable weekly planner</a> is designed for time blocking.</p>
{cta_box(L, "Your time blocks, placed automatically", "Write down your tasks, Tempo builds the blocks and adjusts them through the day.")}
</div>'''


def print_body(C, L, A, icon):
    days = ''.join(f'<th scope="col" data-day="{i}"></th>' for i in range(7))
    simple_days = ''.join(f'<div class="day" data-day="{i}"></div>' for i in range(7))
    hours = ''.join(f'<option value="{h}"{" selected" if h == 7 else ""}>{h % 12 or 12}{"am" if h < 12 else "pm"}</option>' for h in (5, 6, 7, 8, 9))
    return ph(L, ['Guides', 'Printable weekly planner'], 'Printable weekly planner', 'Two free A4 templates: an hour-by-hour planner for time blocking and a simple planner with priorities. The dates fill in automatically.') + f'''
<div class="wrap prose">
<div class="tools noprint"><label>Week of<input type="date" id="wkStart"></label><label>First hour<select id="wkFrom">{hours}</select></label></div>
<div class="sheets">
<h2 class="noprint">Template 1: hour-by-hour week (A4 landscape)</h2>
<div class="ctas noprint"><button class="btn pri" type="button" data-print="hours">Print this template</button></div>
<div class="sheet" data-id="hours"><h3 data-weekof></h3><div class="sub"><span>Weekly planner</span><span>Priorities: ______________________________</span></div>
<table><thead><tr><th></th>{days}</tr></thead><tbody id="hoursBody"></tbody></table>
<div class="wm">tempo. · free planner</div></div>
<h2 class="noprint">Template 2: simple week with priorities (A4 portrait)</h2>
<div class="ctas noprint"><button class="btn pri" type="button" data-print="simple">Print this template</button></div>
<div class="sheet" data-id="simple"><h3 data-weekof></h3><div class="sub"><span>My week</span><span></span></div>
<div class="boxes"><div class="box">My 3 priorities</div><div class="box">Don’t forget</div><div class="box">Habits</div></div>
<div class="days" style="margin-top:12px">{simple_days}</div>
<div class="wm">tempo. · free planner</div></div>
</div>
<div class="narrow" style="padding:0">
<h2>How to use this planner</h2>
<ol><li><strong>Choose the week</strong> above: the days are dated automatically.</li><li><strong>Print</strong> the template you want. In the print window, choose “Save as PDF” to keep it or send it.</li><li><strong>Write down what’s fixed first</strong>: appointments, classes, travel, meals.</li><li><strong>Note your 3 priorities</strong> for the week and give each a block of time on your best hours.</li><li><strong>Keep some boxes empty</strong>: they are your buffers for the unexpected.</li></ol>
<h2>Hour by hour or simple?</h2>
<p>The <strong>hour-by-hour template</strong> suits <a href="{L("/en/time-blocking")}">time blocking</a>: each task gets a precise slot. The <strong>simple template</strong> suits days made mostly of lists, with few appointments. For detailed advice, read our guide on <a href="{L("/en/how-to-plan-your-day")}">how to plan your day</a>.</p>
<h2>When paper isn’t enough</h2>
<p>Paper has a limit: when a task overruns, you have to rewrite everything. Tempo keeps the same block logic, but automatically moves what wasn’t done, learns how long your tasks really take and reminds you of your appointments.</p>
{cta_box(L, "The version that updates itself", "Tempo is free, works on phone and computer, and needs no sign-up.")}
</div></div>'''


def legal_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Legal notice'], 'Legal notice', 'Information required by French law no. 2004-575 of 21 June 2004 on confidence in the digital economy.') + f'''
<div class="narrow prose">
<h2>Publisher</h2>
<p>The Tempo website and app are published by: {todo(e["name"], "Full name (or company name)")}<br>Status: {todo(e["status"], "Individual or company status")}<br>Address: {todo(e["address"], "Postal address")}<br>Contact: {todo(e["email"], "Contact email")}<br>{("SIRET: " + e["siret"]) if e["siret"] else todo("", "SIRET (if a company)")}</p>
<p>Publication director: {todo(e["name"], "Full name")}.</p>
<h2>Hosting</h2>
<p>Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, United States. Website: cloudflare.com.</p>
<h2>Intellectual property</h2>
<p>Tempo’s texts, logo, interface and code are protected by copyright. Any reproduction without permission is prohibited, except short quotations with the source credited. The Inter and Space Grotesk fonts are distributed under the SIL Open Font License.</p>
<h2>Personal data</h2>
<p>See the <a href="{L("/en/privacy")}">privacy policy</a>.</p>
<h2>Contact</h2>
<p>For any question or report: {todo(e["email"], "Contact email")}.</p>
</div>'''


def privacy_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Privacy'], 'Privacy policy', 'What Tempo does with your data: as little as possible.', 'Last updated: 13 December 2026') + f'''
<div class="narrow prose">
<div class="tip"><p><strong>In short:</strong> without an account, your planner stays on your device and is sent nowhere. No ads, no trackers, no selling of data.</p></div>
<h2>Data controller</h2>
<p>{todo(e["name"], "Publisher name")}, reachable at {todo(e["email"], "contact email")}.</p>
<h2>Using Tempo without an account</h2>
<p>Your tasks, categories, settings and statistics are stored only in your browser’s local storage, on your device. They are not sent to us. If you clear your browser data or use “Erase all my data”, they are permanently deleted: remember to make a backup.</p>
<h2>Using Tempo with an account (optional)</h2>
<p>If you create an account to sync several devices, we keep your email address, your first name and a copy of your planner, in order to provide the service (legal basis: performance of a contract). This data is hosted by Cloudflare. It is kept as long as your account exists and deleted when you close it. Signing in with Google, if you choose it, only gives us your name and verified email address.</p>
<h2>Third-party services used occasionally</h2>
<ul><li><strong>Address search</strong>: when you type a place, the text is sent to the French national mapping agency’s address service (IGN Géoplateforme, data.geopf.fr) to suggest addresses.</li><li><strong>Voice input</strong>: when you use the mic, the audio is processed by your browser’s speech recognition service (Google for Chrome, Apple for Safari, Microsoft for Edge), under their own rules. Tempo only receives the recognised text and doesn’t record audio.</li><li><strong>Waze and Google Maps</strong>: only when you tap the matching button, the appointment address is sent to them to calculate the route.</li></ul>
<h2>Cookies and analytics</h2>
<p>Tempo uses no advertising cookies and no analytics tools. Only technical cookies are set if you sign in to an account, to secure the sign-in and keep your session. No consent banner is therefore needed.</p>
<h2>Technical logs</h2>
<p>Like any website, the host temporarily records technical data (IP address, date, page requested) to keep the service secure and running.</p>
<h2>Your rights</h2>
<p>You have the right to access, correct, erase, port and object to the processing of your data. Without an account, you exercise these rights directly in the app (.json export, erase). With an account, write to {todo(e["email"], "contact email")}. You can also contact the French data protection authority, the CNIL (cnil.fr).</p>
</div>'''


def terms_body(C, L, A, icon):
    e = EDITOR
    return ph(L, ['Terms of use'], 'Terms of use', 'The simple rules for using Tempo.', 'Last updated: 13 December 2026') + f'''
<div class="narrow prose">
<h2>1. Purpose</h2><p>These terms govern the use of the Tempo website and app, a planning service published by {todo(e["name"], "publisher name")}. Using Tempo means accepting these terms.</p>
<h2>2. Access to the service</h2><p>Tempo is available free of charge from a recent browser. It works without an account. We do our best to keep it available at all times, but access may be interrupted for maintenance or for reasons beyond our control.</p>
<h2>3. Account</h2><p>Creating an account is optional. You agree to provide a valid email address and keep your access details confidential. You can close your account at any time.</p>
<h2>4. Your data</h2><p>You remain the owner of your content (tasks, notes, categories). Without an account, it is stored only on your device and you are responsible for backing it up; the app offers a full export. The processing of personal data is described in the <a href="{L("/en/privacy")}">privacy policy</a>.</p>
<h2>5. Acceptable use</h2><p>You agree not to use Tempo unlawfully, not to try to disrupt it and not to use the invitation or sharing features to send unsolicited messages.</p>
<h2>6. Liability</h2><p>Tempo is a planning aid: suggested slots, durations and departure times are for guidance. You remain the sole judge of your schedule. We cannot be held liable for a missed appointment, data loss caused by clearing the browser, or temporary unavailability of the service.</p>
<h2>7. Intellectual property</h2><p>The Tempo name, logo, interface and code are protected. They may not be copied or reused without permission.</p>
<h2>8. Changes to the service and terms</h2><p>Tempo evolves regularly. These terms may be changed; the update date is shown at the top of this page. If paid options are ever offered, they will be covered by separate terms of sale, and what is free today will stay free.</p>
<h2>9. Governing law</h2><p>These terms are governed by French law. In the event of a dispute, an amicable solution will be sought first; failing that, the French courts have jurisdiction. Contact: {todo(e["email"], "contact email")}.</p>
</div>'''


APP_LD = {'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Tempo', 'applicationCategory': 'ProductivityApplication', 'operatingSystem': 'Web, iOS, Android, Windows, macOS, Linux',
          'description': 'Free smart planner: puts your tasks at the best time, learns how long they really take and reschedules your day.', 'inLanguage': ['en', 'fr'],
          'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}}


def pages():
    return [
        {'path': '/en/', 'alt': '/', 'home': True, 'prio': 0.9, 'title': 'Tempo · Free smart planner that organises your day', 'og': 'Tempo · the planner that learns your rhythm',
         'desc': 'Tempo puts your tasks at the best time based on your energy, learns how long they really take and reschedules your day. Free, no sign-up, on desktop and mobile.',
         'ld': [APP_LD, {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ_HOME]}], 'body': home_body},
        {'path': '/en/what-is-tempo', 'alt': '/a-quoi-sert-tempo', 'prio': 0.7, 'title': 'What is Tempo? The planner that turns your list into a day', 'desc': 'Tempo turns your to-do list into a realistic schedule: suggested slots, learned durations, late tasks rescheduled. For students, freelancers, employees and parents.', 'body': what_body},
        {'path': '/en/how-to-use-tempo', 'alt': '/comment-utiliser-tempo', 'prio': 0.7, 'title': 'How to use Tempo: the complete smart planner guide', 'desc': 'Add a task in one sentence or by voice, let Tempo pick the slot, Pomodoro, late tasks, travel, Google, Outlook and Todoist import: the complete guide.', 'body': guide_body},
        {'path': '/en/faq', 'alt': '/faq', 'prio': 0.6, 'title': 'Tempo FAQ: price, devices, voice input, import and privacy', 'desc': 'Answers to questions about Tempo: free, no account, offline, iPhone and Android, voice input, Google Calendar, Outlook, Todoist and TickTick import.', 'ld': [faq_ld()], 'body': faq_body},
        {'path': '/en/screenshots', 'alt': '/captures', 'prio': 0.5, 'title': 'Tempo screenshots on desktop and mobile', 'desc': 'See Tempo in pictures: Spotlight week view, dashboard, Pomodoro timer, voice input, statistics and goals, on computer and phone.', 'body': shots_body},
        {'path': '/en/how-to-plan-your-day', 'alt': '/organiser-sa-journee', 'prio': 0.7, 'title': 'How to plan your day: a 7-step method with an example', 'desc': 'Plan your day effectively: prepare the evening before, pick 3 priorities, estimate with a margin, match hard work to your energy, block time. With a sample schedule.',
         'ld': [{'@context': 'https://schema.org', '@type': 'Article', 'headline': 'How to plan your day: the 7-step method', 'inLanguage': 'en', 'datePublished': '2026-12-13', 'author': {'@type': 'Organization', 'name': 'Tempo'}}], 'body': day_body},
        {'path': '/en/time-blocking', 'alt': '/time-blocking', 'prio': 0.7, 'title': 'Time blocking: the method to plan your day in blocks of time', 'desc': 'Time blocking explained: definition, step-by-step setup, variants (timeboxing, task batching, Pomodoro), example and mistakes to avoid.',
         'ld': [{'@context': 'https://schema.org', '@type': 'Article', 'headline': 'Time blocking: the complete method to plan in blocks of time', 'inLanguage': 'en', 'datePublished': '2026-12-13', 'author': {'@type': 'Organization', 'name': 'Tempo'}}], 'body': tb_body},
        {'path': '/en/printable-weekly-planner', 'alt': '/planning-semaine-a-imprimer', 'prio': 0.7, 'title': 'Free printable weekly planner (A4, PDF)', 'desc': 'Free weekly planner to print on A4: hour by hour for time blocking or simple with priorities. Dates filled in automatically, can be saved as PDF.', 'body': print_body},
        {'path': '/en/legal-notice', 'alt': '/mentions-legales', 'prio': 0.1, 'title': 'Legal notice · Tempo', 'desc': 'Legal notice for the Tempo website and app: publisher, host, intellectual property.', 'body': legal_body},
        {'path': '/en/privacy', 'alt': '/confidentialite', 'prio': 0.2, 'title': 'Privacy policy · Tempo', 'desc': 'Without an account, your planner stays on your device. No ads or trackers. Details of the data Tempo processes and your rights.', 'body': privacy_body},
        {'path': '/en/terms', 'alt': '/cgu', 'prio': 0.1, 'title': 'Terms of use · Tempo', 'desc': 'Terms of use for the Tempo website and app: access, account, data, liability, governing law.', 'body': terms_body},
    ]
