// Fetters 4 and 5 (the affective lower fetters) and the step to the
// non-returner. Merged into data/dialog.js; same format and markup.

const L = (de, en) => ({ de, en });
const STS = 'https://www.simplytheseen.com/';

export const tags = {
  // Fetter 4
  'f4-objekte': { fetter: 4, kind: 'miss', class: 'B', map: ['egotot'], label: L('Sinnlichkeit in den Dingen gesucht', 'Sensuality located in the things') },
  'f4-sankappa': { fetter: 4, kind: 'insight', label: L('Sinnlichkeit ist das Begehren nach den eigenen Vorstellungen (AN 6.63)', 'Sensuality is passion for one’s own resolves (AN 6.63)') },
  'f4-koerper-feind': { fetter: 4, kind: 'miss', class: 'B', map: ['egotot'], label: L('Der Körper als Feind', 'The body as the enemy') },
  'f4-schon-frei': { fetter: 4, kind: 'miss', class: 'C', map: ['niemand'], label: L('„Kein Selbst begehrt, also bin ich frei davon“', '“No self desires, so I am free of it”') },
  'f4-askese': { fetter: 4, kind: 'miss', class: 'D', map: ['stufen'], label: L('Selbstquälerei als richtiger, nur zu harter Weg', 'Self-mortification as the right path, just too hard') },
  'f4-mitte': { fetter: 4, kind: 'insight', label: L('Beide Extreme drehen sich um die Sinnesobjekte (SN 56.11)', 'Both extremes revolve around sense objects (SN 56.11)') },
  'f4-askese-historisch': { fetter: 4, kind: 'miss', class: 'G', label: L('Mittlerer Weg nur historisch gelesen', 'Middle way read only historically') },
  'f4-nur-einsicht': { fetter: 4, kind: 'partial', label: L('Gegen Sinnlichkeit nur tiefere Einsicht', 'Against sensuality only deeper insight') },
  'f4-anderes-glueck': { fetter: 4, kind: 'insight', label: L('Ohne ein Glück abseits der Sinnlichkeit bleibt man verführbar (MN 14)', 'Without a pleasure apart from sensuality one stays temptable (MN 14)') },
  'f4-wille': { fetter: 4, kind: 'miss', class: 'D', map: ['stufen'], label: L('Sinnlichkeit durch Willenskraft besiegen', 'Defeating sensuality by willpower') },
  'f4-natuerlich': { fetter: 4, kind: 'miss', class: 'C', map: ['einverstanden'], label: L('„Anziehung ist natürlich, also kein Thema“', '“Attraction is natural, so not an issue”') },
  'f4-meiden': { fetter: 4, kind: 'partial', label: L('Schönes nur meiden', 'Merely avoiding the beautiful') },
  'f4-asubha': { fetter: 4, kind: 'insight', label: L('Weise Aufmerksamkeit auf das Unattraktive (SN 46.51)', 'Appropriate attention to unattractiveness (SN 46.51)') },
  'f4-ekel': { fetter: 4, kind: 'miss', class: 'F', label: L('Ernüchterung mit Abscheu verwechselt', 'Disenchantment confused with disgust') },
  'f4-ort-essen': { fetter: 4, kind: 'open', label: L('Begehren: Essen und Trinken', 'Desire: food and drink') },
  'f4-ort-neues': { fetter: 4, kind: 'open', label: L('Begehren: Neues, Informationen', 'Desire: novelty, information') },
  'f4-ort-komfort': { fetter: 4, kind: 'open', label: L('Begehren: Bequemlichkeit', 'Desire: comfort') },
  'f4-ort-sexualitaet': { fetter: 4, kind: 'open', label: L('Begehren: Sexualität', 'Desire: sexuality') },
  'f4-ort-asket': { fetter: 4, kind: 'open', label: L('„Ich bin eher asketisch“', '“I am rather ascetic”') },

  // Fetter 5
  'f5-nur-hass': { fetter: 5, kind: 'partial', label: L('Fessel nur als offener Hass gelesen', 'Fetter read only as open hatred') },
  'f5-patigha': { fetter: 5, kind: 'insight', label: L('Übelwollen und Abneigung bis zur leisen Gereiztheit', 'Ill will and aversion down to faint irritation') },
  'f5-jedes-nein': { fetter: 5, kind: 'miss', class: 'C', map: ['einverstanden'], label: L('Jedes Nein für Übelwollen gehalten', 'Every no taken for ill will') },
  'f5-unterscheiden': { fetter: 5, kind: 'insight', label: L('Unterscheiden ist Weisheit, Übelwollen ist ein Wunsch', 'Discerning is wisdom, ill will is a wish') },
  'f5-aeusserlich': { fetter: 5, kind: 'miss', class: 'G', label: L('Übelwollen an der Lautstärke gemessen', 'Ill will measured by volume') },
  'f5-passiv': { fetter: 5, kind: 'miss', class: 'F', map: ['einverstanden'], label: L('Sägegleichnis als Aufruf zur Passivität', 'Saw simile as a call to passivity') },
  'f5-saege': { fetter: 5, kind: 'insight', label: L('Der Geist schlägt nicht in Hass um (MN 21)', 'The mind does not turn to hate (MN 21)') },
  'f5-unterdrueckt': { fetter: 5, kind: 'miss', class: 'F', map: ['bypass'], label: L('Hass weggelächelt', 'Hatred smiled away') },
  'f5-gleichgueltig': { fetter: 5, kind: 'miss', class: 'F', map: ['depers'], label: L('Gleichgültigkeit für Freiheit von Übelwollen gehalten', 'Indifference taken for freedom from ill will') },
  'f5-gabe': { fetter: 5, kind: 'insight', label: L('Eine nicht angenommene Beleidigung bleibt beim Absender (SN 7.2)', 'An insult not accepted stays with the sender (SN 7.2)') },
  'f5-schlagfertig': { fetter: 5, kind: 'partial', class: 'E', map: ['spirmat'], label: L('Gelassenheit als Überlegenheit', 'Composure as superiority') },
  'f5-ort-kritik': { fetter: 5, kind: 'open', label: L('Abneigung: gegen Kritik', 'Aversion: towards criticism') },
  'f5-ort-institution': { fetter: 5, kind: 'open', label: L('Abneigung: gegen Behörden, Institutionen', 'Aversion: towards authorities, institutions') },
  'f5-ort-nachrichten': { fetter: 5, kind: 'open', label: L('Abneigung: bei Nachrichten und Politik', 'Aversion: at news and politics') },
  'f5-ort-stoerung': { fetter: 5, kind: 'open', label: L('Abneigung: gegen Störungen', 'Aversion: towards disturbances') },
  'f5-ort-selbst': { fetter: 5, kind: 'open', label: L('Abneigung: gegen mich selbst', 'Aversion: towards myself') },
  'f45-nur-einsicht': { fetter: 5, kind: 'partial', label: L('Fessel 4 und 5 durch Einsicht allein', 'Fetters 4 and 5 by insight alone') },
  'f45-weg': { fetter: 5, kind: 'insight', label: L('Versenkung und Einsicht für die niederen Fesseln (MN 52, MN 64)', 'Absorption and insight for the lower fetters (MN 52, MN 64)') },
  'f45-unterdruecken': { fetter: 5, kind: 'miss', class: 'B', map: ['egotot'], label: L('Triebe absterben lassen', 'Letting the drives die off') },
};

export const nodes = {
  'stufe-strom': {
    fetter: 4, kind: 'info',
    title: L('Zwischenhalt: der Stromeintritt', 'Stopover: stream-entry'),
    text: L(
`Mit den ersten drei Fesseln fällt alles, was eine *Ansicht* ist. Die nächsten beiden sind anderer Art: Sinnenbegehren und Übelwollen sind Neigungen des Herzens. Der Einmalwiederkehrer hat sie geschwächt, zusammen mit Gier, Hass und Verblendung; der Nichtwiederkehrer hat sie aufgegeben (MN 22).

Hier entscheidet sich die Frage, die dich seit dem Anfang begleitet: Genügt Einsicht, oder braucht es Übung?`,
`With the first three fetters, everything that is a *view* falls away. The next two are of a different kind: sensual desire and ill will are tendencies of the heart. The once-returner has weakened them, together with passion, aversion and delusion; the non-returner has abandoned them (MN 22).

This is where the question that has accompanied you from the start is decided: is insight enough, or is practice needed?`),
    next: 'f4-was',
  },

  // ── Fessel 4: kāma-rāga ─────────────────────────────────────────────────
  'f4-was': {
    fetter: 4, kind: 'question',
    title: L('Wo sitzt das Begehren?', 'Where does desire sit?'),
    text: L(
`Die vierte Fessel heißt *kāma-rāga*, Begehren nach Sinnlichem. Gemeint sind die fünf Stränge der Sinnlichkeit: Formen, Töne, Gerüche, Geschmäcke und Berührungen, die angenehm und begehrenswert sind.`,
`The fourth fetter is called *kāma-rāga*, desire for the sensual. It refers to the five strings of sensuality: forms, sounds, smells, tastes and touches that are pleasing and desirable.`),
    q: L('Wo sitzt das Sinnenbegehren, das hier gemeint ist?', 'Where does the sensual desire meant here sit?'),
    variants: [
      { when: { visit: 2, has: ['f4-askese'] },
        lead: L(`Du hattest die Selbstquälerei für den richtigen, nur zu harten Weg gehalten. Wenn sie das wäre, säße das Problem in den Dingen, die man meiden muss. Stimmt das?`, `You took self-mortification to be the right path, only too hard. If it were, the problem would lie in the things one has to avoid. Is that so?`) },
      { when: { visit: 2 },
        lead: L(`Zurück zur Ausgangsfrage der vierten Fessel. Beim letzten Mal: „{last}“.`, `Back to the opening question of the fourth fetter. Last time: “{last}”.`) },
    ],
    exit: 'f4-einsicht',
    options: [
      { id: 'a', verdict: 'miss', tags: ['f4-objekte'], next: 'f4-mittelweg',
        text: L('In den schönen Dingen der Welt. Darum muss man sie meiden.', 'In the beautiful things of the world. That is why one has to avoid them.'),
        fb: L(
`Daneben. Eine Lehrrede sagt es ausdrücklich: Nicht die schönen Dinge der Welt sind die Sinnlichkeit eines Menschen, sondern das Begehren, das sich an seine Vorstellungen heftet; die Schönheiten bleiben, wie sie sind (AN 6.63). Wer das Problem in den Dingen sucht, kämpft gegen die Welt statt gegen die Bindung. Auf der Karte führt das zu „Das Ego töten“.`,
`Off the mark. A discourse says it explicitly: it is not the beautiful things of the world that are a person’s sensuality, but the passion attached to their resolves; the beautiful things remain as they are (AN 6.63). Whoever looks for the problem in the things fights the world instead of the bond. On the map this leads to “Killing the ego”.`) },
      { id: 'b', verdict: 'right', tags: ['f4-sankappa'],
        next: [{ when: { unvisited: ['f4-einsicht'] }, to: 'f4-einsicht' }, { to: 'f4-mittelweg' }],
        text: L('Im Begehren, das sich an die eigenen Vorstellungen heftet. Die Dinge selbst bleiben, wie sie sind.', 'In the passion that attaches to one’s own resolves. The things themselves remain as they are.'),
        fb: L(
`Genau so steht es in AN 6.63: Das Begehren nach den eigenen Vorstellungen ist die Sinnlichkeit, nicht die schönen Dinge, die bleiben, wie sie sind. Das verschiebt die Arbeit nach innen. Es geht nicht darum, die Welt zu meiden, sondern zu sehen, wie Begehren aus dem Vorstellen entsteht.`,
`That is exactly what AN 6.63 says: passion for one’s own resolves is sensuality, not the beautiful things, which remain as they are. This moves the work inwards. It is not about avoiding the world but about seeing how desire arises from imagining.`) },
      { id: 'c', verdict: 'miss', tags: ['f4-koerper-feind'], next: 'f4-mittelweg',
        text: L('Im Körper und seinen Trieben. Sie sind das Hindernis.', 'In the body and its drives. They are the obstacle.'),
        fb: L(
`Daneben. Der Körper ist im Kanon Gegenstand der Achtsamkeit, nicht der Feind. Wer ihn bekämpft, landet bei dem Extrem, das der Buddha in seiner ersten Rede ebenso ablehnt wie den Genuss: der Selbstquälerei (SN 56.11).`,
`Off the mark. In the canon the body is an object of mindfulness, not the enemy. Whoever fights it ends up at the extreme the Buddha rejects in his first discourse just as much as indulgence: self-mortification (SN 56.11).`) },
      { id: 'd', verdict: 'miss', tags: ['f4-schon-frei'],
        next: [{ when: { unvisited: ['f4-einsicht'] }, to: 'f4-einsicht' }, { to: 'f4-mittelweg' }],
        text: L('Eigentlich nirgends. Wer erkannt hat, dass kein Selbst begehrt, ist frei davon.', 'Really nowhere. Whoever has recognised that no self desires is free of it.'),
        fb: L(
`Daneben. Das überspringt die Reihenfolge der Fesseln: Die Persönlichkeitsansicht fällt beim Stromeintritt, das Sinnenbegehren erst beim Nichtwiederkehrer. Zwischen Erkennen und Freisein liegt also ein Weg. Wie lang er sein kann, zeigt die Geschichte von Mahānāma.`,
`Off the mark. This skips the order of the fetters: identity view falls at stream-entry, sensual desire only with the non-returner. So between recognising and being free there lies a path. How long it can be is shown by the story of Mahānāma.`) },
    ],
  },

  'f4-mittelweg': {
    fetter: 4, kind: 'question',
    title: L('Zwei Extreme', 'Two extremes'),
    text: L(
`In seiner ersten Lehrrede nennt der Buddha zwei Extreme, denen ein Hausloser nicht folgen soll: die Hingabe an den Sinnengenuss und die Hingabe an die Selbstquälerei. Der mittlere Weg ist der edle achtfache Pfad (SN 56.11).`,
`In his first discourse the Buddha names two extremes that one gone forth should not pursue: devotion to sensual pleasure and devotion to self-mortification. The middle way is the noble eightfold path (SN 56.11).`),
    q: L('Wenn das Begehren das Problem ist: Warum lehnt der Buddha auch die Selbstquälerei ab?', 'If desire is the problem, why does the Buddha also reject self-mortification?'),
    variants: [
      { when: { visit: 2 },
        lead: L(`Noch einmal die beiden Extreme. Beim letzten Mal: „{last}“.`, `The two extremes once more. Last time: “{last}”.`) },
    ],
    exit: 'f4-einsicht',
    options: [
      { id: 'a', verdict: 'miss', tags: ['f4-askese'], next: 'f4-was',
        text: L('Weil sie im Prinzip richtig ist, aber für die meisten zu hart.', 'Because it is right in principle, but too hard for most people.'),
        fb: L(
`Daneben. Der Buddha hat die Askese bis an die Grenze geübt und sie dann verworfen, nicht weil sie zu hart war, sondern weil sie nicht zum Ziel führte. Wer sie für den richtigen Weg hält, sucht das Problem noch immer außen. Zurück zur Frage, wo das Begehren sitzt.`,
`Off the mark. The Buddha practised austerities to the limit and then rejected them, not because they were too hard but because they did not lead to the goal. Whoever takes them for the right path is still looking for the problem outside. Back to the question of where desire sits.`) },
      { id: 'b', verdict: 'right', tags: ['f4-mitte'], next: 'f4-einsicht',
        text: L('Beide Extreme hängen am selben: Das eine sucht Glück in den Sinnesobjekten, das andere kämpft gegen sie. Beide drehen sich um die Objekte.', 'Both extremes hang on the same thing: one seeks happiness in sense objects, the other fights them. Both revolve around the objects.'),
        fb: L(
`Ja. Genuss und Kampf sind zwei Formen derselben Fixierung. Der achtfache Pfad ist kein Kompromiss zwischen ihnen, sondern eine andere Richtung: Er setzt an Ansicht, Absicht, Handeln und Sammlung an (SN 56.11).`,
`Yes. Indulgence and struggle are two forms of the same fixation. The eightfold path is not a compromise between them but a different direction: it works on view, intention, action and concentration (SN 56.11).`) },
      { id: 'c', verdict: 'miss', tags: ['f4-askese-historisch'], next: 'f4-einsicht',
        text: L('Das war eine Abgrenzung gegen die Asketen seiner Zeit, für uns heute ohne Bedeutung.', 'That was a distinction from the ascetics of his time, meaningless for us today.'),
        fb: L(
`Daneben. Die Selbstquälerei hat heute andere Formen: Fastenkuren als Läuterung, Retreats als Härtetest, Verzicht als Leistung. Der Satz aus SN 56.11 bleibt aktuell, wo immer der Kampf gegen das Begehren selbst zum Antrieb wird (Klasse G).`,
`Off the mark. Self-mortification takes other forms today: fasting as purification, retreats as endurance tests, renunciation as achievement. The sentence in SN 56.11 stays current wherever the fight against desire itself becomes the drive (class G).`) },
    ],
  },

  'f4-einsicht': {
    fetter: 4, kind: 'question',
    title: L('Mahānāma', 'Mahānāma'),
    text: L(
`Der Laienanhänger Mahānāma klagt dem Buddha: Er kennt die Lehre seit Langem, und trotzdem überfallen ihn manchmal Gier, Hass und Verblendung (MN 14).`,
`The lay follower Mahānāma complains to the Buddha: he has known the teaching for a long time, and still greed, hatred and delusion sometimes overwhelm him (MN 14).`),
    q: L('Was fehlt jemandem, der die Nachteile der Sinnlichkeit klar gesehen hat und trotzdem von ihr angezogen wird?', 'What does someone lack who has clearly seen the drawbacks of sensuality and is still drawn to it?'),
    options: [
      { id: 'a', verdict: 'partial', tags: ['f4-nur-einsicht'], next: 'f4-nahrung',
        text: L('Noch tiefere Einsicht. Er hat es nicht wirklich gesehen.', 'Still deeper insight. He has not really seen it.'),
        fb: L(
`Halb. Einsicht ist nötig, aber MN 14 sagt etwas anderes: Mahānāma *hat* die Nachteile mit rechter Weisheit gesehen. Was ihm fehlt, ist kein weiteres Sehen, sondern eine Erfahrung, die das Herz anders nährt.`,
`Half right. Insight is necessary, but MN 14 says something else: Mahānāma *has* seen the drawbacks with right discernment. What he lacks is not more seeing but an experience that nourishes the heart differently.`) },
      { id: 'b', verdict: 'right', tags: ['f4-anderes-glueck'], next: 'f4-nahrung',
        text: L('Eine Freude und ein Wohl abseits der Sinnlichkeit oder etwas noch Friedvolleres. Solange das fehlt, bleibt er verführbar.', 'A rapture and pleasure apart from sensuality, or something more peaceful still. As long as that is missing, he remains temptable.'),
        fb: L(
`Genau. Der Buddha sagt Mahānāma: Wer die Nachteile der Sinnlichkeit gesehen hat, aber noch keine Freude und kein Wohl abseits von ihr erreicht hat, kann noch von ihr verführt werden (MN 14). Gemeint ist die Freude der Versenkung. Hier trennt sich der Kanon am deutlichsten von einer Lehre, die nur auf Einsicht setzt.`,
`Exactly. The Buddha tells Mahānāma: whoever has seen the drawbacks of sensuality but has not yet attained a rapture and pleasure apart from it can still be tempted by it (MN 14). What is meant is the joy of absorption. Here the canon parts most clearly from a teaching that relies on insight alone.`) },
      { id: 'c', verdict: 'miss', tags: ['f4-wille'], next: 'f4-nahrung',
        text: L('Mehr Willenskraft.', 'More willpower.'),
        fb: L(
`Daneben. Willenskraft unterdrückt, sie ersetzt nicht. Wer nur verzichtet, ohne etwas Besseres zu kennen, lebt im Mangel, und der Mangel zieht zurück zum Begehrten. Auf der Karte: „Erleuchtung als Leistungssport“.`,
`Off the mark. Willpower suppresses; it does not replace. Whoever only renounces without knowing anything better lives in lack, and lack pulls back towards what is desired. On the map: “Awakening as competitive sport”.`) },
      { id: 'd', verdict: 'miss', tags: ['f4-natuerlich'], next: 'f4-nahrung',
        text: L('Nichts. Anziehung ist natürlich und muss nicht überwunden werden.', 'Nothing. Attraction is natural and need not be overcome.'),
        fb: L(
`Daneben. „Natürlich“ beschreibt, was ist, nicht was befreit. Der Kanon bestreitet nicht, dass Begehren natürlich ist, sondern dass es ans Ziel führt. Wer daraus ein Einverständnis mit allem macht, steht auf der Karte bei „Mit allem einverstanden sein“ (Klasse C).`,
`Off the mark. “Natural” describes what is, not what liberates. The canon does not deny that desire is natural, only that it leads to the goal. Whoever turns this into agreeing with everything stands on the map at “Agreeing with everything” (class C).`) },
    ],
  },

  'f4-nahrung': {
    fetter: 4, kind: 'question',
    title: L('Was das Begehren nährt', 'What feeds desire'),
    text: L(
`SN 46.51 fragt bei jedem Hindernis, was es nährt und was es aushungert. Beim Sinnenbegehren heißt das nährende Thema „Schönheit“, sofern man es unweise beachtet.`,
`SN 46.51 asks of each hindrance what feeds it and what starves it. For sensual desire the feeding theme is “beauty”, when attended to inappropriately.`),
    q: L('Was entzieht dem Sinnenbegehren die Nahrung?', 'What deprives sensual desire of its food?'),
    options: [
      { id: 'a', verdict: 'partial', tags: ['f4-meiden'], next: 'f4-pruefstein',
        text: L('Das Schöne meiden: Augen zu, Rückzug.', 'Avoiding the beautiful: eyes closed, withdrawal.'),
        fb: L(
`Halb. Die Zügelung der Sinne gehört zum Pfad. Aber sie schützt nur, sie löst nicht. Das Gegenmittel in SN 46.51 ist eine andere Art der Aufmerksamkeit, nicht der Rückzug allein.`,
`Half right. Restraint of the senses belongs to the path. But it only protects; it does not dissolve. The remedy in SN 46.51 is a different kind of attention, not withdrawal alone.`) },
      { id: 'b', verdict: 'right', tags: ['f4-asubha'], next: 'f4-pruefstein',
        text: L('Weise Aufmerksamkeit auf das Unattraktive (*asubha*) als Gegengewicht zum Thema der Schönheit.', 'Appropriate attention to unattractiveness (*asubha*) as a counterweight to the theme of beauty.'),
        fb: L(
`So steht es in SN 46.51. Das Unattraktive ist kein Urteil über die Welt, sondern ein Gegengewicht: Es zeigt die andere Seite dessen, was das Begehren ausblendet. Ziel ist Ernüchterung, nicht Ekel.`,
`That is SN 46.51. Unattractiveness is not a verdict on the world but a counterweight: it shows the other side of what desire blanks out. The aim is disenchantment, not disgust.`) },
      { id: 'c', verdict: 'miss', tags: ['f4-ekel'], next: 'f4-pruefstein',
        text: L('Ekel vor dem Körper kultivieren.', 'Cultivating disgust for the body.'),
        fb: L(
`Daneben, und eine bekannte Falle. Ekel ist Abneigung, und Abneigung ist die fünfte Fessel. Wer Sinnlichkeit durch Abscheu ersetzt, tauscht eine Fessel gegen die nächste. Die Betrachtung des Unattraktiven zielt auf Ernüchterung, nicht auf Abscheu.`,
`Off the mark, and a known trap. Disgust is aversion, and aversion is the fifth fetter. Whoever replaces sensuality with disgust swaps one fetter for the next. Contemplating unattractiveness aims at disenchantment, not at revulsion.`) },
    ],
  },

  'f4-pruefstein': {
    fetter: 4, kind: 'question',
    title: L('Wo zieht es dich hin?', 'Where are you drawn?'),
    text: L(`Eine Beobachtung, keine Prüfungsfrage.`, `An observation, not a test question.`),
    q: L('Wo zeigt sich Sinnenbegehren bei dir am deutlichsten?', 'Where does sensual desire show most clearly in you?'),
    options: [
      { id: 'essen', verdict: 'open', tags: ['f4-ort-essen'], next: 'f4-bilanz',
        text: L('Beim Essen und Trinken.', 'With food and drink.'),
        fb: L(`Ein dankbares Übungsfeld, weil es täglich wiederkehrt. Beobachte den Moment vor dem ersten Bissen: Wie viel des Genusses ist Vorstellung (AN 6.63), und wie viel ist Geschmack? Das ist kein Aufruf zum Verzicht, sondern zum Hinsehen.`, `A rewarding field of practice because it returns daily. Watch the moment before the first bite: how much of the enjoyment is imagination (AN 6.63), and how much is taste? This is not a call to renounce but to look.`) },
      { id: 'neues', verdict: 'open', tags: ['f4-ort-neues'], next: 'f4-bilanz',
        text: L('Bei Neuem: Informationen, Nachrichten, das nächste Buch.', 'With novelty: information, news, the next book.'),
        fb: L(`Genau genommen umfasst *kāma* die fünf Sinnesstränge, nicht die Gedankenobjekte. Der Hunger nach Neuem gehört eher in die Nähe der neunten Fessel, der Unruhe. Es lohnt sich, das auseinanderzuhalten: Er wird nicht durch Ernüchterung über das Schöne gestillt, sondern durch Stille.`, `Strictly speaking *kāma* covers the five strings of the senses, not mental objects. The hunger for novelty belongs closer to the ninth fetter, restlessness. It is worth keeping them apart: it is not stilled by disenchantment with beauty but by stillness.`) },
      { id: 'komfort', verdict: 'open', tags: ['f4-ort-komfort'], next: 'f4-bilanz',
        text: L('Bei Bequemlichkeit und Wärme.', 'With comfort and warmth.'),
        fb: L(`Bequemlichkeit fällt kaum auf, weil sie keine Lust zeigt, nur Ausweichen vor dem Unangenehmen. Sie ist die stille Seite des Begehrens. Prüfstein: Was geschieht, wenn sie fehlt?`, `Comfort hardly stands out because it shows no lust, only avoidance of the unpleasant. It is the quiet side of desire. Touchstone: what happens when it is missing?`) },
      { id: 'sexualitaet', verdict: 'open', tags: ['f4-ort-sexualitaet'], next: 'f4-bilanz',
        text: L('Bei Sexualität.', 'With sexuality.'),
        fb: L(`Hier ist das Begehren am stärksten an den Körper gebunden und zugleich am stärksten an Vorstellungen. MN 14 gilt hier besonders: Ohne eine Freude, die nicht aus dem Sinnlichen kommt, bleibt jeder Verzicht ein Kampf.`, `Here desire is most strongly bound to the body and at the same time most strongly to images. MN 14 applies especially: without a joy that does not come from the sensual, every renunciation remains a fight.`) },
      { id: 'asket', verdict: 'open', tags: ['f4-ort-asket'], next: 'f4-bilanz',
        text: L('Kaum. Ich lebe eher asketisch.', 'Hardly. I live rather ascetically.'),
        fb: L(`Vielleicht. Dann lohnt sich die Gegenprobe aus SN 56.11: Ist die Askese ein Zeichen, dass das Begehren schwächer geworden ist, oder eine Form, mit ihm zu kämpfen? Und gibt es Stolz auf den Verzicht? Der wäre schon Dünkel, die achte Fessel.`, `Perhaps. Then the counter-check from SN 56.11 is worthwhile: is the asceticism a sign that desire has grown weaker, or a way of fighting it? And is there pride in the renunciation? That would already be conceit, the eighth fetter.`) },
    ],
  },

  'f4-bilanz': {
    fetter: 4, kind: 'summary',
    title: L('Zwischenstand: vierte Fessel', 'Interim result: fourth fetter'),
    text: L(`Was sich beim Sinnenbegehren gezeigt hat.`, `What emerged regarding sensual desire.`),
    next: 'f5-was',
  },

  // ── Fessel 5: vyāpāda ───────────────────────────────────────────────────
  'f5-was': {
    fetter: 5, kind: 'question',
    title: L('Was ist Übelwollen?', 'What is ill will?'),
    text: L(
`Die fünfte Fessel heißt *vyāpāda*, Übelwollen; in anderen Listen *paṭigha*, Widerstand oder Abneigung. Auch sie fällt erst beim Nichtwiederkehrer.`,
`The fifth fetter is called *vyāpāda*, ill will; in other lists *paṭigha*, resistance or aversion. It too falls only with the non-returner.`),
    q: L('Was gehört zur fünften Fessel?', 'What belongs to the fifth fetter?'),
    variants: [
      { when: { visit: 2, has: ['f5-jedes-nein'] },
        lead: L(`Du hast gesagt, schon ein klares Nein zu Unrecht sei Übelwollen. Der Buddha selbst sagt Sāti ein sehr klares Nein (MN 38). Lies die Frage mit diesem Beispiel im Kopf.`, `You said that even a clear no to injustice is ill will. The Buddha himself gives Sāti a very clear no (MN 38). Read the question with that example in mind.`) },
      { when: { visit: 2 },
        lead: L(`Zurück zur Ausgangsfrage der fünften Fessel. Beim letzten Mal: „{last}“.`, `Back to the opening question of the fifth fetter. Last time: “{last}”.`) },
    ],
    exit: 'f5-saege',
    options: [
      { id: 'a', verdict: 'partial', tags: ['f5-nur-hass'], next: 'f5-saege',
        text: L('Offener Hass und Rachsucht.', 'Open hatred and vindictiveness.'),
        fb: L(`Teilweise. Das gehört dazu, ist aber nur das grobe Ende. *Paṭigha* reicht bis zur leisen Gereiztheit über ein Geräusch oder einen Satz. Gerade die feinen Formen bemerkt man kaum.`, `Partly. That belongs to it, but it is only the coarse end. *Paṭigha* reaches down to faint irritation at a noise or a sentence. It is precisely the subtle forms that one hardly notices.`) },
      { id: 'b', verdict: 'right', tags: ['f5-patigha'], next: 'f5-zorn',
        text: L('Der Wunsch, dass jemand Schaden nimmt, und die Abneigung bis hin zur leisen Gereiztheit.', 'The wish that someone come to harm, and aversion down to faint irritation.'),
        fb: L(`Genau. Die Fessel umfasst beide Enden. SN 46.51 nennt als Nahrung der Abneigung das „Thema der Gereiztheit“: Was gereizt beachtet wird, nährt den Groll.`, `Exactly. The fetter covers both ends. SN 46.51 names the “theme of irritation” as the food of ill will: what is attended to with irritation feeds resentment.`) },
      { id: 'c', verdict: 'miss', tags: ['f5-jedes-nein'], next: 'f5-zorn',
        text: L('Jedes Nein, auch das Nein zu Unrecht.', 'Every no, including the no to injustice.'),
        fb: L(`Daneben. Hier wird Unterscheiden mit Übelwollen verwechselt. Wer jedes Nein für eine Fessel hält, landet beim Einverständnis mit allem (Klasse C). Ob ein Nein ohne Übelwollen möglich ist, fragt die nächste Frage.`, `Off the mark. Discerning is confused with ill will here. Whoever takes every no for a fetter ends up agreeing with everything (class C). Whether a no without ill will is possible is the next question.`) },
    ],
  },

  'f5-zorn': {
    fetter: 5, kind: 'question',
    title: L('Nein ohne Übelwollen?', 'No without ill will?'),
    text: L(
`Der Buddha weist Sāti scharf zurecht (MN 38) und fordert die Kālāmas auf, Unheilsames aufzugeben (AN 3.65).`,
`The Buddha rebukes Sāti sharply (MN 38) and calls on the Kālāmas to abandon what is unwholesome (AN 3.65).`),
    q: L('Ist ein klares Nein zu Unrecht Übelwollen?', 'Is a clear no to injustice ill will?'),
    variants: [
      { when: { visit: 2, has: ['f5-passiv'] },
        lead: L(`Du hattest das Sägegleichnis als Aufruf zur Passivität gelesen. Dann wäre jedes Nein schon zu viel. Stimmt das?`, `You read the saw simile as a call to passivity. Then every no would already be too much. Is that so?`) },
      { when: { visit: 2 },
        lead: L(`Noch einmal die Frage nach dem Nein. Beim letzten Mal: „{last}“.`, `The question of the no once more. Last time: “{last}”.`) },
    ],
    exit: 'f5-gabe',
    options: [
      { id: 'a', verdict: 'miss', tags: ['f5-jedes-nein'], next: 'f5-was',
        text: L('Ja. Wer frei ist, sagt zu nichts mehr Nein.', 'Yes. Whoever is free says no to nothing any more.'),
        fb: L(`Daneben. Dann hätte der Buddha Sāti nicht zurechtweisen dürfen. Zurück zur Frage, was die fünfte Fessel umfasst.`, `Off the mark. Then the Buddha should not have rebuked Sāti. Back to the question of what the fifth fetter covers.`) },
      { id: 'b', verdict: 'right', tags: ['f5-unterscheiden'], next: 'f5-saege',
        text: L('Nein, wenn es ohne den Wunsch geschieht, dass der andere Schaden nimmt. Unterscheiden ist Weisheit, Übelwollen ist ein Wunsch.', 'No, if it happens without the wish that the other come to harm. Discerning is wisdom; ill will is a wish.'),
        fb: L(`Genau. Die Fessel liegt nicht im Urteil, sondern in der Absicht: Rechte Absicht heißt im achtfachen Pfad ausdrücklich Absicht des Nicht-Übelwollens. Ein Nein kann aus Wohlwollen kommen, sogar ein scharfes.`, `Exactly. The fetter lies not in the judgement but in the intention: right intention in the eightfold path is explicitly the intention of non-ill will. A no can come from goodwill, even a sharp one.`) },
      { id: 'c', verdict: 'miss', tags: ['f5-aeusserlich'], next: 'f5-saege',
        text: L('Nur wenn man dabei laut wird.', 'Only if one gets loud.'),
        fb: L(`Daneben. Übelwollen ist kein Lautstärkepegel. Es kann leise, höflich und sehr kalt sein. Die Fessel misst die Absicht, nicht das Auftreten.`, `Off the mark. Ill will is not a volume level. It can be quiet, polite and very cold. The fetter measures intention, not manner.`) },
    ],
  },

  'f5-saege': {
    fetter: 5, kind: 'question',
    title: L('Das Gleichnis von der Säge', 'The simile of the saw'),
    text: L(
`In MN 21 sagt der Buddha: Selbst wenn Räuber einen Mönch mit einer zweigriffigen Säge Glied für Glied zerteilten, wer dabei sein Herz in Zorn geraten ließe, folgte nicht seiner Weisung.`,
`In MN 21 the Buddha says: even if bandits were to carve a monk up limb by limb with a two-handled saw, whoever let his heart become angered would not be doing his bidding.`),
    q: L('Was verlangt das Gleichnis?', 'What does the simile demand?'),
    variants: [
      { when: { visit: 2 },
        lead: L(`Zum zweiten Mal das Gleichnis von der Säge. Beim letzten Mal: „{last}“.`, `The simile of the saw a second time. Last time: “{last}”.`) },
    ],
    exit: 'f5-gabe',
    options: [
      { id: 'a', verdict: 'miss', tags: ['f5-passiv'], next: 'f5-zorn',
        text: L('Dass man Gewalt geschehen lässt und sich nicht wehrt.', 'That one lets violence happen and does not resist.'),
        fb: L(`Daneben. Das Gleichnis spricht über den Zustand des Herzens in einer ausweglosen Lage, nicht über eine Pflicht, Unrecht zuzulassen. Wer es als Passivität liest, macht aus Freiheit von Hass ein Einverständnis mit allem. Zurück zur Frage nach dem Nein.`, `Off the mark. The simile speaks about the state of the heart in a hopeless situation, not about a duty to allow injustice. Whoever reads it as passivity turns freedom from hatred into agreeing with everything. Back to the question of the no.`) },
      { id: 'b', verdict: 'right', tags: ['f5-saege'], next: 'f5-gabe',
        text: L('Dass der Geist nicht in Hass umschlägt, nicht einmal dann, und Wohlwollen auch gegenüber den Tätern bleibt.', 'That the mind does not turn to hatred, not even then, and goodwill remains even towards the perpetrators.'),
        fb: L(`Ja. Die Mönche sollen so üben, dass ihr Geist unberührt bleibt, sie keine bösen Worte sprechen und ohne inneren Hass Wohlwollen bewahren, das sie danach auf die ganze Welt ausdehnen (MN 21). SN 46.51 nennt das Gegenmittel: die Befreiung des Herzens durch Wohlwollen, Mitgefühl, Mitfreude und Gleichmut.`, `Yes. The monks are to train so that their minds remain unaffected, they speak no evil words and keep goodwill without inner hate, which they then extend to the whole world (MN 21). SN 46.51 names the remedy: the release of the heart through goodwill, compassion, empathetic joy and equanimity.`) },
      { id: 'c', verdict: 'miss', tags: ['f5-unterdrueckt'], next: 'f5-gabe',
        text: L('Dass man den Hass unterdrückt und freundlich bleibt.', 'That one suppresses the hatred and stays friendly.'),
        fb: L(`Daneben. Unterdrückter Hass ist noch Hass; das Gleichnis spricht von einem Herzen, das nicht in Zorn gerät, nicht von einem Lächeln darüber. Auf der Karte: „Spirituelles Umgehen“ (Klasse F).`, `Off the mark. Suppressed hatred is still hatred; the simile speaks of a heart that does not become angered, not of a smile over it. On the map: “Spiritual bypassing” (class F).`) },
    ],
  },

  'f5-gabe': {
    fetter: 5, kind: 'question',
    title: L('Die nicht angenommene Gabe', 'The gift not accepted'),
    text: L(
`Ein Brahmane beschimpft den Buddha heftig. Der Buddha fragt ihn: Wenn du Gästen Speisen anbietest und sie nehmen sie nicht an, wem gehören sie dann? Ihm selbst, sagt der Brahmane. So ist es auch mit deinen Beschimpfungen, antwortet der Buddha: Sie bleiben bei dir (SN 7.2).`,
`A brahmin abuses the Buddha fiercely. The Buddha asks him: if you offer food to guests and they do not accept it, whose is it then? His own, says the brahmin. So it is with your abuse, replies the Buddha: it stays with you (SN 7.2).`),
    q: L('Was zeigt diese Szene?', 'What does this scene show?'),
    options: [
      { id: 'a', verdict: 'miss', tags: ['f5-gleichgueltig'], next: 'f5-pruefstein',
        text: L('Gleichgültigkeit: Den Buddha berührt nichts mehr.', 'Indifference: nothing touches the Buddha any more.'),
        fb: L(`Daneben. Der Buddha antwortet, und zwar genau. Gleichgültigkeit hätte geschwiegen oder sich abgewandt. Wer abgeschaltetes Fühlen für Freiheit von Übelwollen hält, verwechselt Gleichmut mit seinem nahen Feind (Klasse F).`, `Off the mark. The Buddha responds, and precisely. Indifference would have stayed silent or turned away. Whoever takes switched-off feeling for freedom from ill will confuses equanimity with its near enemy (class F).`) },
      { id: 'b', verdict: 'right', tags: ['f5-gabe'], next: 'f5-pruefstein',
        text: L('Eine Beleidigung, die nicht angenommen wird, bleibt beim Absender. Es gibt keinen Grund, sie in Übelwollen zu verwandeln.', 'An insult that is not accepted stays with the sender. There is no reason to turn it into ill will.'),
        fb: L(`Ja. Der Buddha nimmt die Gabe nicht an, und gerade deshalb kann er antworten, ohne zurückzuschlagen. Übelwollen entsteht erst, wenn man die Beschimpfung annimmt und weiterträgt.`, `Yes. The Buddha does not accept the gift, and precisely because of that he can respond without striking back. Ill will arises only when one accepts the abuse and carries it on.`) },
      { id: 'c', verdict: 'partial', tags: ['f5-schlagfertig'], next: 'f5-pruefstein',
        text: L('Überlegenheit: Der Buddha ist schlagfertiger als sein Gegner.', 'Superiority: the Buddha is quicker-witted than his opponent.'),
        fb: L(`Halb. Die Antwort ist geschickt, aber wer Gelassenheit als Überlegenheit genießt, hat nur das Feld gewechselt: vom Übelwollen zum Dünkel. Auf der Karte: „Spiritueller Materialismus“ (Klasse E).`, `Half right. The answer is skilful, but whoever enjoys composure as superiority has only switched fields: from ill will to conceit. On the map: “Spiritual materialism” (class E).`) },
    ],
  },

  'f5-pruefstein': {
    fetter: 5, kind: 'question',
    title: L('Wo regt sich Abneigung?', 'Where does aversion stir?'),
    text: L(`Eine Beobachtung, keine Prüfungsfrage.`, `An observation, not a test question.`),
    q: L('Wo zeigt sich Abneigung bei dir am häufigsten?', 'Where does aversion show most often in you?'),
    options: [
      { id: 'kritik', verdict: 'open', tags: ['f5-ort-kritik'], next: 'f45-weg',
        text: L('Wenn ich kritisiert werde.', 'When I am criticised.'),
        fb: L(`Hier sind Abneigung und Ich-Bild eng verflochten. SN 7.2 gibt eine Probe: Nehme ich die Kritik an, um sie zu prüfen, oder nehme ich sie an, um sie zurückzuwerfen? Nur das Zweite ist Übelwollen.`, `Here aversion and self-image are closely intertwined. SN 7.2 offers a test: do I accept the criticism in order to examine it, or in order to throw it back? Only the second is ill will.`) },
      { id: 'institution', verdict: 'open', tags: ['f5-ort-institution'], next: 'f45-weg',
        text: L('Bei Behörden und Institutionen, die nicht tun, was sie sollen.', 'With authorities and institutions that don’t do what they should.'),
        fb: L(`Ein berechtigter Widerspruch ist kein Übelwollen (siehe die Frage nach dem Nein). Prüfstein ist, was nach dem Widerspruch bleibt: eine sachliche Klärung, oder ein Groll, der weiterarbeitet, wenn der Brief längst abgeschickt ist.`, `A justified objection is not ill will (see the question about the no). The touchstone is what remains after the objection: a factual clarification, or a resentment that keeps working long after the letter has been sent.`) },
      { id: 'nachrichten', verdict: 'open', tags: ['f5-ort-nachrichten'], next: 'f45-weg',
        text: L('Bei Nachrichten und Politik.', 'At news and politics.'),
        fb: L(`Nach SN 46.51 nährt das „Thema der Gereiztheit“ die Abneigung. Nachrichten liefern es in Dauerschleife. Beobachte, ob das Wissen zu Handeln führt oder nur zu Erregung.`, `According to SN 46.51 the “theme of irritation” feeds aversion. News supplies it on a loop. Watch whether the knowledge leads to action or only to agitation.`) },
      { id: 'stoerung', verdict: 'open', tags: ['f5-ort-stoerung'], next: 'f45-weg',
        text: L('Bei Störungen: Lärm, Unterbrechungen, Dinge, die nicht funktionieren.', 'At disturbances: noise, interruptions, things that don’t work.'),
        fb: L(`Das ist die feine Form, *paṭigha*. Sie richtet sich oft gar nicht gegen jemanden, sondern gegen den Lauf der Dinge. Ein gutes Übungsfeld, weil es täglich vorkommt und wenig auf dem Spiel steht.`, `This is the subtle form, *paṭigha*. Often it is not directed against anyone but against the course of things. A good field of practice because it occurs daily and little is at stake.`) },
      { id: 'selbst', verdict: 'open', tags: ['f5-ort-selbst'], next: 'f45-weg',
        text: L('Gegen mich selbst.', 'Towards myself.'),
        fb: L(`Auch das ist Abneigung, und sie wird oft für Strenge oder Gewissenhaftigkeit gehalten. Wohlwollen schließt einen selbst ein. Wenn diese Abneigung schwer wiegt oder lange anhält, gehört sie nicht nur in die Meditation, sondern auch in ein Gespräch mit einem Menschen, dem du vertraust.`, `This too is aversion, and it is often taken for strictness or conscientiousness. Goodwill includes oneself. If this aversion weighs heavily or lasts long, it belongs not only in meditation but also in a conversation with someone you trust.`) },
    ],
  },

  'f45-weg': {
    fetter: 5, kind: 'question',
    title: L('Der Weg zum Nichtwiederkehrer', 'The path to non-return'),
    text: L(
`Schanilec liest auch Begehren und Übelwollen als Überzeugungen, die hinter gierigem und grollendem Verhalten stehen ([Simply The Seen](${STS}the-ten-fetters.html)). Dann würden sie durch Einsicht fallen wie die ersten drei.`,
`Schanilec reads desire and ill will, too, as beliefs behind greedy and resentful behaviour ([Simply The Seen](${STS}the-ten-fetters.html)). Then they would fall through insight like the first three.`),
    q: L('Wie werden nach dem Kanon die fünf niederen Fesseln aufgegeben?', 'According to the canon, how are the five lower fetters abandoned?'),
    options: [
      { id: 'a', verdict: 'partial', tags: ['f45-nur-einsicht'], next: 'f5-bilanz',
        text: L('Durch Einsicht allein: Wer die Überzeugung hinter Begehren und Groll durchschaut, ist sie los.', 'Through insight alone: whoever sees through the belief behind desire and resentment is free of them.'),
        fb: L(`Halb. Einsicht gehört dazu, aber der Kanon beschreibt mehr. MN 14 zeigt einen Schüler, der die Nachteile gesehen hat und trotzdem verführbar bleibt, und MN 64 nennt einen Weg über die Versenkung. Schanilecs Lesart ist hier am weitesten vom Kanon entfernt.`, `Half right. Insight is part of it, but the canon describes more. MN 14 shows a disciple who has seen the drawbacks and still remains temptable, and MN 64 names a path through absorption. Schanilec’s reading is furthest from the canon here.`) },
      { id: 'b', verdict: 'right', tags: ['f45-weg'], next: 'f5-bilanz',
        text: L('Über Versenkung und Einsicht: In der Versenkung erkennt man auch sie als gemacht und vergänglich, und ohne den Weg geht es nicht.', 'Through absorption and insight: in absorption one recognises even it as fabricated and impermanent, and without the path it cannot be done.'),
        fb: L(`Genau. In MN 52 erkennt ein Mönch die Versenkung als gemacht und gewollt, also vergänglich; daraus folgt Arahantschaft oder das Aufgeben der fünf niederen Fesseln. MN 64 sagt, ohne diesen Weg sei es so unmöglich wie Kernholz ohne Rinde. Einsicht und Sammlung sind hier zwei Hände derselben Arbeit.`, `Exactly. In MN 52 a monk recognises absorption as fabricated and intended, hence impermanent; arahantship or the abandoning of the five lower fetters follows. MN 64 says that without this path it is as impossible as heartwood without bark. Insight and concentration are two hands of the same work here.`) },
      { id: 'c', verdict: 'miss', tags: ['f45-unterdruecken'], next: 'f5-bilanz',
        text: L('Durch langes Unterdrücken, bis die Triebe absterben.', 'Through long suppression, until the drives die off.'),
        fb: L(`Daneben. Unterdrücken lässt die Neigung (*anusaya*) ruhen, es löst sie nicht. Dahinter steht das Bild vom Ich als Gegner, das man töten muss (Klasse B, „Das Ego töten“).`, `Off the mark. Suppression lets the tendency (*anusaya*) rest; it does not dissolve it. Behind it stands the image of the self as an enemy to be killed (class B, “Killing the ego”).`) },
    ],
  },

  'f5-bilanz': {
    fetter: 5, kind: 'summary',
    title: L('Zwischenstand: fünfte Fessel', 'Interim result: fifth fetter'),
    text: L(
`Was sich beim Übelwollen und beim Weg zum Nichtwiederkehrer gezeigt hat. Damit sind die fünf niederen Fesseln durchlaufen; ab hier beginnen die höheren, die erst der Arahant ganz aufgegeben hat.`,
`What emerged regarding ill will and the path to non-return. With this the five lower fetters are covered; from here the higher ones begin, which only the arahant has fully abandoned.`),
    next: 'f6-was',
  },
};
