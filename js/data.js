// All the German in the game lives here: vocabulary and story.
// To add a lesson, add words to WORDS and a chapter to CHAPTERS.

// id: [article, singular, plural ('' if rarely used), English, example, example in English]
const WORDS = {
  bahnhof: ['der', 'Bahnhof', 'Bahnhöfe', 'train station', 'Der Bahnhof ist klein.', 'The station is small.'],
  oma: ['die', 'Oma', 'Omas', 'grandma', 'Meine Oma heißt Hilde.', 'My grandma is called Hilde.'],
  haus: ['das', 'Haus', 'Häuser', 'house', 'Das Haus ist gelb.', 'The house is yellow.'],
  kirche: ['die', 'Kirche', 'Kirchen', 'church', 'Die Kirche ist alt.', 'The church is old.'],
  tisch: ['der', 'Tisch', 'Tische', 'table', 'Der Tisch ist leer.', 'The table is empty.'],
  brot: ['das', 'Brot', 'Brote', 'bread', 'Das Brot ist frisch.', 'The bread is fresh.'],
  kuchen: ['der', 'Kuchen', 'Kuchen', 'cake', 'Der Kuchen ist lecker.', 'The cake is tasty.'],
  apfel: ['der', 'Apfel', 'Äpfel', 'apple', 'Der Apfel ist rot.', 'The apple is red.'],
  baeckerei: ['die', 'Bäckerei', 'Bäckereien', 'bakery', 'Die Bäckerei ist offen.', 'The bakery is open.'],
  broetchen: ['das', 'Brötchen', 'Brötchen', 'bread roll', 'Das Brötchen ist warm.', 'The bread roll is warm.'],
  markt: ['der', 'Markt', 'Märkte', 'market', 'Der Markt ist heute offen.', 'The market is open today.'],
  erdbeere: ['die', 'Erdbeere', 'Erdbeeren', 'strawberry', 'Die Erdbeere ist süß.', 'The strawberry is sweet.'],
  blume: ['die', 'Blume', 'Blumen', 'flower', 'Die Blume ist schön.', 'The flower is beautiful.'],
  geschenk: ['das', 'Geschenk', 'Geschenke', 'present', 'Das Geschenk ist für Oma.', 'The present is for Grandma.'],
  uhr: ['die', 'Uhr', 'Uhren', 'clock, watch', 'Die Uhr ist kaputt.', 'The clock is broken.'],
  gitarre: ['die', 'Gitarre', 'Gitarren', 'guitar', 'Lena spielt Gitarre.', 'Lena plays guitar.'],
  zug: ['der', 'Zug', 'Züge', 'train', 'Der Zug kommt um halb vier.', 'The train comes at half past three.'],
  gleis: ['das', 'Gleis', 'Gleise', 'platform, track', 'Der Zug steht auf Gleis zwei.', 'The train is on platform two.'],
  koffer: ['der', 'Koffer', 'Koffer', 'suitcase', 'Der Koffer ist schwer.', 'The suitcase is heavy.'],
  reise: ['die', 'Reise', 'Reisen', 'journey', 'Die Reise war lang.', 'The journey was long.'],
  geburtstag: ['der', 'Geburtstag', 'Geburtstage', 'birthday', 'Heute ist mein Geburtstag.', 'Today is my birthday.'],
  // Found by exploring the town
  baum: ['der', 'Baum', 'Bäume', 'tree', 'Der Baum ist sehr groß.', 'The tree is very big.'],
  bank: ['die', 'Bank', 'Bänke', 'bench', 'Die Bank steht im Park.', 'The bench is in the park.'],
  brunnen: ['der', 'Brunnen', 'Brunnen', 'fountain', 'Der Brunnen ist alt.', 'The fountain is old.'],
  fahrrad: ['das', 'Fahrrad', 'Fahrräder', 'bicycle', 'Das Fahrrad ist blau.', 'The bicycle is blue.'],
  katze: ['die', 'Katze', 'Katzen', 'cat', 'Die Katze schläft.', 'The cat is sleeping.'],
  hund: ['der', 'Hund', 'Hunde', 'dog', 'Der Hund ist lieb.', 'The dog is friendly.'],
  briefkasten: ['der', 'Briefkasten', 'Briefkästen', 'letterbox', 'Der Briefkasten ist gelb.', 'The letterbox is yellow.'],
  ente: ['die', 'Ente', 'Enten', 'duck', 'Die Ente schwimmt.', 'The duck is swimming.'],
  boot: ['das', 'Boot', 'Boote', 'boat', 'Das Boot ist rot.', 'The boat is red.'],
  bruecke: ['die', 'Brücke', 'Brücken', 'bridge', 'Die Brücke ist aus Holz.', 'The bridge is made of wood.'],
  fluss: ['der', 'Fluss', 'Flüsse', 'river', 'Der Fluss ist kalt.', 'The river is cold.'],
  schild: ['das', 'Schild', 'Schilder', 'sign', 'Das Schild ist gelb.', 'The sign is yellow.'],
};

// Step kinds:
//  say   {say, en}                               the character speaks
//  pick  {pick: prompt, a: [[text, why-wrong or null if right, English]]}
//  build {build: English, w: 'target sentence', x: [extra tiles], alt: [other right orders], note}
//  art   {art: wordId}                           choose der / die / das
//  learn {learn: [wordIds]}                      add words to the wordbook
//  tip   {tip: title, text}                      one short grammar note
// {name} becomes the player's name.
const CHAPTERS = [
  {
    who: 'krause', goal: 'Talk to the stationmaster', title: 'Am Bahnhof',
    steps: [
      { say: 'Guten Tag! Willkommen in Kleinbach.', en: 'Hello! Welcome to Kleinbach.' },
      { pick: 'Greet him back.', a: [
        ['Guten Tag!', null, 'Hello! / Good day!'],
        ['Tschüss!', 'Tschüss means “bye”. You only just got here.', 'Bye!'],
        ['Gute Nacht!', 'Gute Nacht is only for bedtime.', 'Good night!']] },
      { say: 'Wie heißen Sie?', en: 'What is your name?' },
      { pick: 'Tell him your name.', a: [
        ['Ich heiße {name}.', null, 'My name is {name}.'],
        ['Du heißt {name}.', 'That says “Your name is {name}”. For yourself, use ich heiße.', 'Your name is {name}.'],
        ['Ich bin müde.', 'That means “I am tired”. Maybe true, but not what he asked.', 'I am tired.']] },
      { tip: 'Sie or du?', text: 'Both mean “you”. Say Sie to adults you don’t know, such as a stationmaster. Say du to family, friends and children.' },
      { say: 'Freut mich! Was machen Sie hier?', en: 'Nice to meet you! What are you doing here?' },
      { build: 'I am visiting my grandma.', w: 'Ich besuche meine Oma', x: ['mein'], note: 'It is die Oma, so “my” gets an -e: meine Oma.' },
      { say: 'Ah, Hilde! Das gelbe Haus, rechts von der Kirche.', en: 'Ah, Hilde! The yellow house, to the right of the church.' },
      { pick: 'Where does Grandma live?', a: [
        ['To the right of the church', null],
        ['To the left of the church', 'Left is links. He said rechts.'],
        ['Behind the station', 'Behind is hinter. He said rechts von der Kirche.']] },
      { learn: ['bahnhof', 'oma', 'haus', 'kirche'] },
      { say: 'Auf Wiedersehen!', en: 'Goodbye!' },
    ],
  },
  {
    who: 'oma', goal: 'Find Grandma’s yellow house', title: 'Bei Oma Hilde',
    steps: [
      { say: 'Hallo, mein Schatz! Wie geht es dir?', en: 'Hello, my darling! How are you?' },
      { pick: 'Answer, and ask her back.', a: [
        ['Gut, danke! Und dir?', null, 'Good, thanks! And you?'],
        ['Gut, danke! Und Ihnen?', 'Ihnen is the formal “you”. She is your grandma, so say dir.', 'Good, thanks! And you? (formal)'],
        ['Ja, bitte!', 'That means “Yes, please!” She asked how you are.', 'Yes, please!']] },
      { say: 'Mir geht es super! Ich werde heute achtzig.', en: 'I’m doing great! I’m turning eighty today.' },
      { pick: 'How old is Grandma today?', a: [
        ['80', null],
        ['18', '18 is achtzehn. The ending -zig marks the tens: achtzig is 80.'],
        ['88', '88 is achtundachtzig, literally “eight and eighty”.']] },
      { say: 'Um vier Uhr ist die Party. Aber der Tisch ist leer!', en: 'The party is at four o’clock. But the table is empty!' },
      { say: 'Ich brauche ein Brot, einen Kuchen und sechs Äpfel.', en: 'I need a loaf of bread, a cake and six apples.' },
      { learn: ['tisch', 'brot', 'kuchen', 'apfel'] },
      { tip: 'Every noun has a gender', text: 'German nouns are der, die or das. There is often no logic to it, so learn the article with the word. In this game der is blue, die is red and das is green.' },
      { art: 'brot' },
      { art: 'kuchen' },
      { build: 'I am going to the bakery.', w: 'Ich gehe zur Bäckerei', x: ['zum'], note: 'Zur is short for zu der, used with die words. Words ending in -ei, like Bäckerei, are always die.' },
      { say: 'Danke, mein Schatz! Bis später!', en: 'Thank you, my darling! See you later!' },
    ],
  },
  {
    who: 'vogel', goal: 'Buy bread and a cake at the bakery', title: 'In der Bäckerei',
    steps: [
      { say: 'Guten Morgen! Was möchten Sie?', en: 'Good morning! What would you like?' },
      { pick: 'Order a loaf of bread politely.', a: [
        ['Ich hätte gern ein Brot, bitte.', null, 'I’d like a loaf of bread, please.'],
        ['Ich will Brot!', 'She would understand, but “I want bread!” sounds rude. Ich hätte gern is the polite way.', 'I want bread!'],
        ['Ich bin ein Brot.', 'You just said “I am a loaf of bread”.', 'I am a loaf of bread.']] },
      { say: 'Gern. Sonst noch etwas?', en: 'Of course. Anything else?' },
      { build: 'Yes, a cake, please.', w: 'Ja einen Kuchen bitte', x: ['ein'], alt: ['Ja bitte einen Kuchen'], note: 'It is der Kuchen, but the thing you want or buy changes: ein becomes einen. This happens only with der words.' },
      { say: 'Den Schokoladenkuchen oder den Käsekuchen?', en: 'The chocolate cake or the cheesecake?' },
      { pick: 'You choose. Two answers are right.', a: [
        ['Den Schokoladenkuchen, bitte.', null, 'The chocolate cake, please.'],
        ['Den Käsekuchen, bitte.', null, 'The cheesecake, please.'],
        ['Die Schokoladenkuchen, bitte.', 'For one cake it is den: der Kuchen turns into den Kuchen when you order it.', 'The chocolate cakes, please.']] },
      { say: 'Das macht zusammen achtzehn Euro fünfzig.', en: 'That comes to eighteen euros fifty.' },
      { pick: 'How much do you pay?', a: [
        ['18,50 €', null],
        ['80,50 €', 'That would be achtzig Euro fünfzig. Listen for -zehn (teens) or -zig (tens).'],
        ['18,15 €', '15 is fünfzehn. She said fünfzig, which is 50.']] },
      { say: 'Danke! Schönen Tag noch!', en: 'Thank you! Have a nice day!' },
      { pick: 'Wish her the same.', a: [
        ['Danke, gleichfalls!', null, 'Thanks, you too!'],
        ['Guten Appetit!', 'That is what you say before eating.', 'Enjoy your meal!'],
        ['Nein, danke.', 'That means “No, thank you”.', 'No, thank you.']] },
      { learn: ['baeckerei', 'broetchen'] },
    ],
  },
  {
    who: 'yilmaz', goal: 'Buy six apples at the market', title: 'Auf dem Markt',
    steps: [
      { say: 'Frische Äpfel! Süße Erdbeeren! Guten Tag!', en: 'Fresh apples! Sweet strawberries! Hello!' },
      { build: 'How much do the apples cost?', w: 'Wie viel kosten die Äpfel', x: ['kostet'], note: 'One apple kostet, several apples kosten.' },
      { say: 'Sechs Äpfel kosten zwei Euro zwanzig.', en: 'Six apples cost two euros twenty.' },
      { pick: 'What is the price?', a: [
        ['2,20 €', null],
        ['2,12 €', '12 is zwölf. Zwanzig is 20.'],
        ['12,20 €', 'That would be zwölf Euro zwanzig. He said zwei Euro.']] },
      { say: 'Wie viele Äpfel möchten Sie?', en: 'How many apples would you like?' },
      { pick: 'Buy what Grandma asked for.', a: [
        ['Sechs Äpfel, bitte.', null, 'Six apples, please.'],
        ['Sieben Äpfel, bitte.', 'Sieben is seven. Grandma asked for sechs.', 'Seven apples, please.'],
        ['Sechs Apfel, bitte.', 'Nearly. More than one apple is Äpfel, with dots on the A.', '']] },
      { pick: 'Fill the gap: Ich nehme ___ Apfel.', a: [
        ['den', null, 'I’ll take the apple.'],
        ['der', 'Der Apfel is right when the apple does something. When you take it, der becomes den.', ''],
        ['das', 'Apfel is a der word, so it can’t be das.', '']] },
      { learn: ['markt', 'erdbeere', 'blume', 'geschenk'] },
      { say: 'Und die Blumen sind ein Geschenk für Hilde!', en: 'And the flowers are a present for Hilde!' },
      { pick: 'Thank him.', a: [
        ['Das ist sehr nett. Vielen Dank!', null, 'That is very kind. Many thanks!'],
        ['Das ist sehr teuer!', 'Teuer means “expensive”, but the flowers are free.', 'That is very expensive!'],
        ['Entschuldigung!', 'That means “Excuse me” or “Sorry”.', 'Excuse me!']] },
      { say: 'Lena kennt Hilde auch. Sie ist im Park.', en: 'Lena knows Hilde too. She is in the park.' },
    ],
  },
  {
    who: 'lena', goal: 'Cross the bridge and invite Lena', title: 'Im Park',
    steps: [
      { say: 'Hi! Ich bin Lena. Und wer bist du?', en: 'Hi! I’m Lena. And who are you?' },
      { pick: 'Introduce yourself.', a: [
        ['Ich bin {name}. Freut mich!', null, 'I’m {name}. Nice to meet you!'],
        ['Sie sind {name}.', 'That says “You are {name}”. For yourself, use ich bin.', 'You are {name}.'],
        ['Mir geht es gut.', 'That means “I’m doing well”. She asked who you are.', 'I’m doing well.']] },
      { say: 'Was machst du heute?', en: 'What are you doing today?' },
      { build: 'Today I am going to a party.', w: 'Heute gehe ich auf eine Party', x: ['einer'], alt: ['Ich gehe heute auf eine Party'], note: 'The verb always comes second. If you start with heute, ich moves behind the verb: Heute gehe ich.' },
      { say: 'Cool! Wann ist die Party?', en: 'Cool! When is the party?' },
      { pick: 'Tell her: at four o’clock.', a: [
        ['Um vier Uhr.', null, 'At four o’clock.'],
        ['Am vier Uhr.', 'Am is for days, like am Montag. Clock times take um.', ''],
        ['Vier Stunden.', 'That means the party lasts four hours.', 'Four hours.']] },
      { build: 'Are you coming along?', w: 'Kommst du mit', x: ['kommen'], note: 'Mitkommen means “come along”. It splits in two, and mit goes to the end.' },
      { say: 'Ja, gern! Ich bringe meine Gitarre mit.', en: 'Yes, I’d love to! I’ll bring my guitar.' },
      { learn: ['uhr', 'gitarre'] },
      { art: 'uhr' },
      { say: 'Kommt dein Onkel Karl auch? Frag am Bahnhof!', en: 'Is your uncle Karl coming too? Ask at the station!' },
    ],
  },
  {
    who: 'krause', goal: 'Ask about the train at the station', title: 'Der Zug aus Hamburg', train: true,
    steps: [
      { say: 'Guten Tag! Wie kann ich helfen?', en: 'Hello! How can I help?' },
      { build: 'When does the train from Hamburg arrive?', w: 'Wann kommt der Zug aus Hamburg an', x: ['den'], note: 'Ankommen means “arrive”. Like mitkommen it splits: kommt … an.' },
      { say: 'Der Zug kommt um halb vier an, auf Gleis zwei.', en: 'The train arrives at half past three, on platform two.' },
      { pick: 'What time does it arrive?', a: [
        ['3:30', null],
        ['4:30', 'Careful! Halb vier is half way to four, so 3:30. 4:30 is halb fünf.'],
        ['4:00', '4:00 is just vier Uhr. He said halb vier.']] },
      { pick: 'Which platform?', a: [
        ['2', null],
        ['3', 'Three is drei. He said zwei.'],
        ['12', 'Twelve is zwölf. He said zwei.']] },
      { learn: ['zug', 'gleis'] },
      { art: 'zug' },
      { say: 'Da kommt der Zug!', en: 'Here comes the train!' },
    ],
  },
  {
    who: 'karl', goal: 'Meet Uncle Karl on the platform', title: 'Onkel Karl ist da',
    steps: [
      { say: 'Ach, {name}! Du bist aber groß!', en: 'Oh, {name}! How tall you are!' },
      { pick: 'Greet your uncle.', a: [
        ['Hallo, Onkel Karl! Wie war die Reise?', null, 'Hello, Uncle Karl! How was the journey?'],
        ['Hallo! Wie heißen Sie?', 'You know him already, and Sie is too formal for an uncle.', 'Hello! What is your name?'],
        ['Tschüss, Onkel Karl!', 'He has only just arrived. Tschüss means “bye”.', 'Bye, Uncle Karl!']] },
      { say: 'Lang! Und ich habe Hunger.', en: 'Long! And I am hungry.' },
      { pick: 'What is wrong with Uncle Karl?', a: [
        ['He is hungry', null],
        ['He is tired', 'Tired is müde. German says “I have hunger”: ich habe Hunger.'],
        ['He is cold', 'He would say mir ist kalt. Hunger means just what it looks like.']] },
      { learn: ['reise', 'koffer'] },
      { say: 'Mein Koffer ist schwer. Hilfst du mir?', en: 'My suitcase is heavy. Will you help me?' },
      { pick: 'Say yes.', a: [
        ['Ja, ich helfe dir.', null, 'Yes, I’ll help you.'],
        ['Ja, ich helfe dich.', 'Nearly. Helfen always takes dir, not dich.', ''],
        ['Ja, ich bin ein Koffer.', 'You are not a suitcase.', 'Yes, I am a suitcase.']] },
      { say: 'Danke! Wo wohnt Hilde?', en: 'Thanks! Where does Hilde live?' },
      { build: 'Go straight ahead and then right.', w: 'Geh geradeaus und dann rechts', x: ['links'], note: 'Geradeaus is straight ahead, links is left and rechts is right.' },
      { say: 'Gut. Bis gleich!', en: 'Good. See you in a moment!' },
    ],
  },
  {
    who: 'oma', goal: 'Bring everything to Grandma', title: 'Die Party',
    steps: [
      { say: 'Da bist du ja! Was hast du alles?', en: 'There you are! What have you got?' },
      { pick: 'Fill the gap: Ich habe ___ Kuchen.', a: [
        ['einen', null, 'I have a cake.'],
        ['ein', 'Der Kuchen is the thing you have, so ein becomes einen.', ''],
        ['eine', 'Eine goes with die words. It is der Kuchen.', '']] },
      { art: 'apfel' },
      { art: 'blume' },
      { say: 'Oh, die Blumen sind schön! Für wen sind sie?', en: 'Oh, the flowers are beautiful! Who are they for?' },
      { build: 'The flowers are for you.', w: 'Die Blumen sind für dich', x: ['dir'], note: 'After für, “you” is dich: für dich.' },
      { learn: ['geburtstag'] },
      { build: 'Happy birthday!', w: 'Alles Gute zum Geburtstag', x: ['zur'], note: 'It is der Geburtstag, so zu dem becomes zum.' },
      { say: 'Danke, mein Schatz! Das ist mein schönster Geburtstag!', en: 'Thank you, my darling! This is my loveliest birthday!' },
    ],
  },
];

// Small talk when you visit someone who isn't your current goal.
const CHAT = {
  krause: ['Der Zug ist pünktlich. Fast immer.', 'The train is on time. Almost always.'],
  oma: ['Hast du Hunger, mein Schatz?', 'Are you hungry, my darling?'],
  vogel: ['Das Brot ist noch warm!', 'The bread is still warm!'],
  yilmaz: ['Heute ist alles frisch!', 'Everything is fresh today!'],
  lena: ['Das Wetter ist so schön!', 'The weather is so lovely!'],
  karl: ['Gibt es bald Kuchen?', 'Will there be cake soon?'],
};

if (typeof module !== 'undefined') module.exports = { WORDS, CHAPTERS, CHAT };
