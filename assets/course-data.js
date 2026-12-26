/* Lessons 1–36 and the grammar and vocabulary references.
   Classic script shared with the lesson, practice and revision views. */
const course = [
  {
    level: "A1.1", icon: "👋", title: "Hallo, ich bin …", topic: "First meetings",
    intro: "Say hello, introduce yourself, ask a name, and close a first short conversation naturally.",
    goals: ["greet someone", "say and ask a name", "ask how someone is"],
    phrases: [["Hallo! / Guten Morgen!", "Hello! / Good morning!"], ["Ich bin Noa.", "I’m Noa."], ["Ich heiße Noa.", "My name is Noa."], ["Wie heißt du?", "What’s your name?"], ["Freut mich.", "Nice to meet you."], ["Wie geht es dir?", "How are you?"], ["Gut, danke.", "Good, thanks."], ["Und dir?", "And you?"], ["Auch gut.", "Good too."], ["Tschüss! / Bis bald!", "Bye! / See you soon!"]],
    coach: "Speech focus: copy whole chunks and their melody. A greeting sounds friendlier when you look up before saying the name.",
    dialogueTitle: "A first meeting",
    dialogue: [["A", "Hallo! Ich bin Tim. Wie heißt du?", "Hello! I’m Tim. What’s your name?"], ["B", "Hallo, ich heiße Noa.", "Hello, my name is Noa."], ["A", "Freut mich, Noa. Wie geht es dir?", "Nice to meet you, Noa. How are you?"], ["B", "Gut, danke. Und dir?", "Good, thanks. And you?"], ["A", "Auch gut, danke.", "Good too, thanks."], ["B", "Super. Tschüss, Tim!", "Great. Bye, Tim!"], ["A", "Tschüss, bis bald!", "Bye, see you soon!"]],
    variations: ["Begin with Guten Morgen", "Use a different name and mood", "Meet again without the script"],
    challenge: "Hold a 45-second first meeting: greet, exchange names, ask and answer how you are, and say goodbye.",
    checks: ["I greeted first", "I exchanged names", "I asked and answered Wie geht es dir?", "I closed naturally"],
    homework: "Record the first-meeting dialogue twice—once as yourself and once with an imaginary name."
  },
  {
    level: "A1.1", icon: "🛟", title: "Ich verstehe nicht", topic: "Classroom German",
    intro: "Stay in German during class by asking for repetition, meaning, pronunciation, and confirmation.",
    goals: ["say when I do not understand", "ask for repetition or slower speech", "check a word or answer"],
    phrases: [["Ich verstehe nicht.", "I don’t understand."], ["Wie bitte?", "Pardon?"], ["Noch einmal, bitte.", "Once again, please."], ["Langsamer, bitte.", "More slowly, please."], ["Was bedeutet das?", "What does that mean?"], ["Wie heißt das auf Deutsch?", "What is that called in German?"], ["Wie spricht man das aus?", "How do you pronounce that?"], ["Ist das richtig?", "Is that correct?"], ["Ich habe eine Frage.", "I have a question."], ["Jetzt verstehe ich.", "Now I understand."]],
    coach: "Speech focus: use a clear key word—langsamer, noch einmal, bedeutet—so your partner immediately knows how to help.",
    dialogueTitle: "Asking for help in German",
    dialogue: [["A", "Heute sprechen wir über die Familie.", "Today we’re talking about family."], ["B", "Wie bitte? Noch einmal, bitte.", "Pardon? Once again, please."], ["A", "Wir sprechen über die Familie.", "We’re talking about family."], ["B", "Was bedeutet Familie?", "What does Familie mean?"], ["A", "Das bedeutet family auf Englisch.", "It means family in English."], ["B", "Ah, jetzt verstehe ich. Wie spricht man das aus?", "Ah, now I understand. How do you pronounce it?"], ["A", "Fa-mi-lie.", "Fa-mi-lie."], ["B", "Familie. Ist das richtig?", "Familie. Is that correct?"]],
    variations: ["Ask about three real objects", "Mishear one instruction", "Use only German help phrases"],
    challenge: "Complete a two-minute mini-lesson in German. Ask for meaning, repetition, pronunciation, and confirmation when you need them.",
    checks: ["I said what I needed", "I asked for repetition", "I asked about meaning or pronunciation", "I stayed in German"],
    homework: "Record the five help phrases you will use most. Say each once normally and once as a real question."
  },
  {
    level: "A1.1", icon: "🔤", title: "Wie schreibt man das?", topic: "Names & numbers",
    intro: "Spell names and exchange simple personal details such as age, phone number, and email address.",
    goals: ["spell my name", "say and understand basic numbers", "exchange contact details"],
    phrases: [["Wie schreibt man das?", "How do you spell that?"], ["Kannst du das buchstabieren?", "Can you spell that?"], ["N–O–A.", "N–O–A."], ["Wie alt bist du?", "How old are you?"], ["Ich bin dreißig Jahre alt.", "I’m thirty years old."], ["Wie ist deine Telefonnummer?", "What’s your phone number?"], ["Meine Nummer ist …", "My number is …"], ["Wie war die Nummer noch einmal?", "What was the number again?"], ["Wie ist deine E-Mail-Adresse?", "What’s your email address?"], ["Stimmt das?", "Is that correct?"]],
    coach: "Speech focus: group long numbers into pairs and leave a short pause between them; the listener repeats everything back.",
    dialogueTitle: "Exchanging contact details",
    dialogue: [["A", "Wie heißt du?", "What’s your name?"], ["B", "Ich heiße Noa Levi.", "My name is Noa Levi."], ["A", "Kannst du deinen Vornamen buchstabieren?", "Can you spell your first name?"], ["B", "Ja: N–O–A.", "Yes: N–O–A."], ["A", "Danke. Wie ist deine Telefonnummer?", "Thanks. What’s your phone number?"], ["B", "Meine Nummer ist null fünf vier, drei zwei eins, neun acht sieben.", "My number is 054, 321, 987."], ["A", "Also: null fünf vier, drei zwei eins, neun acht sieben?", "So: 054, 321, 987?"], ["B", "Ja, das stimmt.", "Yes, that’s correct."]],
    variations: ["Spell a city and first name", "Exchange imaginary phone numbers", "Add an email address"],
    challenge: "Exchange a full name, age, phone number, and email address. Spell and repeat every detail until both versions match.",
    checks: ["I spelled clearly", "I understood the key numbers", "I asked for repetition", "I confirmed the details"],
    homework: "Record your name, spelling, age, and a fictional phone number. Leave pauses so a listener could repeat every detail back."
  },
  {
    level: "A1.1", icon: "🌍", title: "Woher kommst du?", topic: "Home & languages",
    intro: "Say where you come from and live, name languages, and ask the same questions back.",
    goals: ["say where I come from", "say where I live", "talk about languages I speak or learn"],
    phrases: [["Woher kommst du?", "Where are you from?"], ["Ich komme aus Israel.", "I come from Israel."], ["Wo wohnst du?", "Where do you live?"], ["Ich wohne in Haifa.", "I live in Haifa."], ["Welche Sprachen sprichst du?", "Which languages do you speak?"], ["Ich spreche Hebräisch und Englisch.", "I speak Hebrew and English."], ["Ich lerne Deutsch.", "I’m learning German."], ["Sprichst du ein bisschen Deutsch?", "Do you speak a little German?"], ["Ja, ein bisschen.", "Yes, a little."], ["Warum lernst du Deutsch?", "Why are you learning German?"]],
    coach: "Speech focus: link preposition and place as one chunk—aus Israel, in Haifa—rather than pausing between them.",
    dialogueTitle: "Where are you from?",
    dialogue: [["A", "Woher kommst du, Noa?", "Where are you from, Noa?"], ["B", "Ich komme aus Israel. Und du?", "I come from Israel. And you?"], ["A", "Ich komme aus England, aber ich wohne in Haifa.", "I come from England, but I live in Haifa."], ["B", "Welche Sprachen sprichst du?", "Which languages do you speak?"], ["A", "Englisch und ein bisschen Deutsch. Und du?", "English and a little German. And you?"], ["B", "Ich spreche Hebräisch und Englisch. Ich lerne Deutsch.", "I speak Hebrew and English. I’m learning German."], ["A", "Super! Warum lernst du Deutsch?", "Great! Why are you learning German?"], ["B", "Zum Reisen.", "For travelling."]],
    variations: ["Use an imaginary country and city", "Add one language you want to learn", "Ask every question without prompts"],
    challenge: "Have a 90-second conversation about country, city, languages, and one simple reason for learning German.",
    checks: ["I used aus for origin", "I used in for where I live", "I named my languages", "I asked the questions back"],
    homework: "Record a 40-second introduction with your country, city, languages, and why you are learning German."
  },
  {
    level: "A1.1", icon: "👨‍👩‍👧", title: "Das ist meine Familie", topic: "Family & people",
    intro: "Introduce people close to you and ask simple questions about names, relationships, age, and where they live.",
    goals: ["name close family members", "introduce another person", "ask simple questions about someone"],
    phrases: [["Das ist meine Familie.", "This is my family."], ["Wer ist das?", "Who is that?"], ["Das ist meine Schwester.", "This is my sister."], ["Er ist mein Bruder.", "He is my brother."], ["Sie heißt Maya.", "Her name is Maya."], ["Hast du Geschwister?", "Do you have siblings?"], ["Ja, ich habe einen Bruder.", "Yes, I have a brother."], ["Nein, ich habe keine Geschwister.", "No, I don’t have siblings."], ["Wie alt ist er?", "How old is he?"], ["Wo wohnt sie?", "Where does she live?"]],
    coach: "Speech focus: learn the relationship with mein or meine as one unit—mein Bruder, meine Schwester.",
    dialogueTitle: "Talking about family",
    dialogue: [["A", "Hast du Geschwister?", "Do you have siblings?"], ["B", "Ja, ich habe eine Schwester.", "Yes, I have a sister."], ["A", "Wie heißt sie?", "What’s her name?"], ["B", "Sie heißt Maya.", "Her name is Maya."], ["A", "Wie alt ist sie?", "How old is she?"], ["B", "Sie ist fünfundzwanzig.", "She’s twenty-five."], ["A", "Und wo wohnt sie?", "And where does she live?"], ["B", "Sie wohnt in Tel Aviv.", "She lives in Tel Aviv."]],
    variations: ["Use a real or invented family", "Introduce a friend instead", "Ask one extra question about each person"],
    challenge: "Introduce three real or imaginary people, then answer questions about their names, relationships, age, and city.",
    checks: ["I used mein and meine", "I introduced three people", "I answered questions about them", "I asked about my partner’s family"],
    homework: "Choose three people and record one spoken mini-profile for each: relationship, name, age, and city."
  },
  {
    level: "A1.1", icon: "⏰", title: "Mein normaler Tag", topic: "Time & routines",
    intro: "Tell the time and describe a simple weekday from morning to evening.",
    goals: ["ask and tell the time", "name common daily actions", "describe a day in order"],
    phrases: [["Wie spät ist es?", "What time is it?"], ["Es ist sieben Uhr.", "It’s seven o’clock."], ["Wann stehst du auf?", "When do you get up?"], ["Ich stehe um sieben Uhr auf.", "I get up at seven."], ["Dann frühstücke ich.", "Then I have breakfast."], ["Um neun Uhr arbeite ich.", "I work at nine."], ["Mittags esse ich zu Hause.", "At midday I eat at home."], ["Am Abend lerne ich Deutsch.", "In the evening I learn German."], ["Und was machst du dann?", "And what do you do then?"], ["Um elf Uhr gehe ich schlafen.", "I go to sleep at eleven."]],
    coach: "Speech focus: in separable verbs, land on the final piece—Ich stehe um sieben Uhr AUF.",
    dialogueTitle: "A normal weekday",
    dialogue: [["A", "Wann stehst du normalerweise auf?", "When do you normally get up?"], ["B", "Ich stehe um sieben Uhr auf.", "I get up at seven."], ["A", "Und was machst du dann?", "And what do you do then?"], ["B", "Dann frühstücke ich. Um acht Uhr fahre ich zur Arbeit.", "Then I have breakfast. At eight I go to work."], ["A", "Wann lernst du Deutsch?", "When do you learn German?"], ["B", "Am Abend, um acht Uhr.", "In the evening, at eight."], ["A", "Und wann gehst du schlafen?", "And when do you go to sleep?"], ["B", "Meistens um elf Uhr.", "Usually at eleven."]],
    variations: ["Change every time", "Describe a weekend day", "Put five action cards in order"],
    challenge: "Describe a full day with five actions and times. Your partner interrupts with three Wann? questions.",
    checks: ["I told the time clearly", "I used five daily actions", "My day had a clear order", "I answered Wann? questions"],
    homework: "Record tomorrow’s routine in six short sentences from waking up to going to sleep."
  },
  {
    level: "A1.1", icon: "🍎", title: "Was isst du gern?", topic: "Food & preferences",
    intro: "Talk about food and drink, say what you like, and make a simple café order.",
    goals: ["name food and drink I like", "ask about preferences", "order one drink and one food item"],
    phrases: [["Was isst du gern?", "What do you like to eat?"], ["Ich esse gern Brot und Käse.", "I like eating bread and cheese."], ["Was trinkst du gern?", "What do you like to drink?"], ["Ich trinke lieber Tee.", "I prefer drinking tea."], ["Magst du Kaffee?", "Do you like coffee?"], ["Ja, sehr gern.", "Yes, very much."], ["Nein, nicht so gern.", "No, not very much."], ["Ich hätte gern einen Kaffee.", "I’d like a coffee."], ["Ein Käsebrötchen, bitte.", "A cheese roll, please."], ["Danke, das ist alles.", "Thanks, that’s all."]],
    coach: "Speech focus: gern belongs with the activity—ich esse gern—while lieber marks the preferred option.",
    dialogueTitle: "Food and a simple order",
    dialogue: [["A", "Was trinkst du gern: Kaffee oder Tee?", "What do you like to drink: coffee or tea?"], ["B", "Ich trinke lieber Kaffee. Und du?", "I prefer coffee. And you?"], ["A", "Ich mag Tee. Was isst du gern?", "I like tea. What do you like to eat?"], ["B", "Brot und Käse.", "Bread and cheese."], ["A", "Gut, jetzt bin ich der Kellner. Guten Tag! Was möchten Sie?", "OK, now I’m the waiter. Good afternoon! What would you like?"], ["B", "Ich hätte gern einen Kaffee und ein Käsebrötchen, bitte.", "I’d like a coffee and a cheese roll, please."], ["A", "Sonst noch etwas?", "Anything else?"], ["B", "Nein, danke. Das ist alles.", "No, thanks. That’s all."]],
    variations: ["Change all food and drinks", "One person dislikes an item", "Order for two people"],
    challenge: "Discuss three food preferences, then order one drink and one food item in a complete café exchange.",
    checks: ["I said what I like", "I asked about preferences", "I ordered politely", "I understood one follow-up question"],
    homework: "Record your ideal breakfast order and then say three foods you like, dislike, or prefer."
  },
  {
    level: "A1.1", icon: "🗺️", title: "Wo ist der Supermarkt?", topic: "Places & directions",
    intro: "Name useful places, ask where something is, and follow or give a very short route.",
    goals: ["ask where a place is", "understand left, right, and straight ahead", "give a two-step route"],
    phrases: [["Entschuldigung, wo ist der Supermarkt?", "Excuse me, where is the supermarket?"], ["Der Supermarkt ist dort.", "The supermarket is over there."], ["Gehen Sie geradeaus.", "Go straight ahead."], ["Dann links.", "Then left."], ["Dann rechts.", "Then right."], ["Ist das weit?", "Is it far?"], ["Nein, ganz in der Nähe.", "No, very close by."], ["Neben dem Café.", "Next to the café."], ["Ich verstehe. Vielen Dank!", "I understand. Thank you very much!"], ["Gern geschehen.", "You’re welcome."]],
    coach: "Speech focus: give one direction, pause, and wait for the listener to repeat it before adding the next step.",
    dialogueTitle: "Finding the supermarket",
    dialogue: [["A", "Entschuldigung, wo ist der Supermarkt?", "Excuse me, where is the supermarket?"], ["B", "Gehen Sie hier geradeaus.", "Go straight ahead here."], ["A", "Geradeaus?", "Straight ahead?"], ["B", "Ja, dann die erste Straße links.", "Yes, then the first street on the left."], ["A", "Ist das weit?", "Is it far?"], ["B", "Nein, ganz in der Nähe. Der Supermarkt ist neben dem Café.", "No, very close by. The supermarket is next to the café."], ["A", "Jetzt verstehe ich. Vielen Dank!", "Now I understand. Thank you very much!"], ["B", "Gern geschehen.", "You’re welcome."]],
    variations: ["Ask for a different place", "Change left to right", "Use a simple map with two turns"],
    challenge: "Ask for two places and follow their routes on a map. Then switch roles and give two clear directions yourself.",
    checks: ["I asked politely", "I understood the direction words", "I repeated a direction to check", "I gave a two-step route"],
    homework: "Trace a route with your finger and record directions to one nearby place using geradeaus, links, rechts, and neben."
  },
  {
    level: "A1.1", icon: "🏡", title: "Das ist meine Wohnung", topic: "Home & rooms",
    intro: "Describe a simple home, name the rooms, and say where everyday things are.",
    goals: ["name the main rooms", "say what my home has", "locate simple objects"],
    phrases: [["Wie ist deine Wohnung?", "What is your apartment like?"], ["Meine Wohnung ist klein, aber hell.", "My apartment is small but bright."], ["Sie hat zwei Zimmer.", "It has two rooms."], ["Das ist die Küche.", "This is the kitchen."], ["Hier ist das Wohnzimmer.", "Here is the living room."], ["Wo ist das Bad?", "Where is the bathroom?"], ["Das Bad ist neben der Küche.", "The bathroom is next to the kitchen."], ["Der Tisch steht am Fenster.", "The table is by the window."], ["Ich habe keinen Balkon.", "I don’t have a balcony."], ["Mein Lieblingszimmer ist …", "My favourite room is …"]],
    coach: "Speech focus: show the listener around in order—Hier ist …, daneben ist …, dort steht …—as if you are walking together.",
    dialogueTitle: "A quick home tour",
    dialogue: [["A", "Wie ist deine Wohnung?", "What is your apartment like?"], ["B", "Sie ist klein, aber sehr hell. Sie hat zwei Zimmer.", "It’s small but very bright. It has two rooms."], ["A", "Was ist dein Lieblingszimmer?", "What’s your favourite room?"], ["B", "Die Küche. Sie ist groß.", "The kitchen. It’s large."], ["A", "Wo ist das Wohnzimmer?", "Where is the living room?"], ["B", "Neben der Küche. Dort steht auch mein Schreibtisch.", "Next to the kitchen. My desk is also there."], ["A", "Hast du einen Balkon?", "Do you have a balcony?"], ["B", "Nein, leider nicht.", "No, unfortunately not."]],
    variations: ["Describe your real home", "Invent a very small home", "Move three objects to new places"],
    challenge: "Give a one-minute spoken home tour, then answer four questions about rooms, furniture, and what you have.",
    checks: ["I named four rooms", "I used ist and hat correctly in chunks", "I located three objects", "I answered questions about my home"],
    homework: "Walk through your home and record a 45-second tour naming rooms and where four objects are."
  },
  {
    level: "A1.1", icon: "🌦️", title: "Wie ist das Wetter?", topic: "Weather & clothing",
    intro: "Talk about today’s weather, say how it feels, and choose suitable clothes for a simple plan.",
    goals: ["describe basic weather", "say whether I feel hot or cold", "choose clothes for the weather"],
    phrases: [["Wie ist das Wetter heute?", "What’s the weather like today?"], ["Es ist sonnig und warm.", "It’s sunny and warm."], ["Es ist kalt und windig.", "It’s cold and windy."], ["Es regnet.", "It’s raining."], ["Wie viel Grad sind es?", "How many degrees is it?"], ["Es sind zwanzig Grad.", "It’s twenty degrees."], ["Mir ist kalt.", "I’m cold."], ["Was ziehst du an?", "What are you going to wear?"], ["Ich ziehe eine Jacke an.", "I’m putting on a jacket."], ["Nimm einen Regenschirm mit.", "Take an umbrella with you."]],
    coach: "Speech focus: weather uses es ist or es + verb—Es ist kalt, es regnet. Say these as fixed chunks.",
    dialogueTitle: "What should we wear?",
    dialogue: [["A", "Wie ist das Wetter heute?", "What’s the weather like today?"], ["B", "Es ist kalt und windig. Es sind zwölf Grad.", "It’s cold and windy. It’s twelve degrees."], ["A", "Oh, mir ist schon kalt. Was ziehst du an?", "Oh, I’m already cold. What are you going to wear?"], ["B", "Eine warme Jacke und feste Schuhe.", "A warm jacket and sturdy shoes."], ["A", "Regnet es später?", "Will it rain later?"], ["B", "Ja, wahrscheinlich.", "Yes, probably."], ["A", "Dann nehme ich einen Regenschirm mit.", "Then I’ll take an umbrella."], ["B", "Gute Idee.", "Good idea."]],
    variations: ["Plan for a hot day", "The weather changes suddenly", "Choose clothes for three seasons"],
    challenge: "Describe three different weather situations and decide what to wear or take for each one.",
    checks: ["I described weather in full chunks", "I said the temperature", "I named suitable clothes", "I reacted to a weather change"],
    homework: "Record tomorrow’s weather in four sentences, then say what you plan to wear and take with you."
  },
  {
    level: "A1.1", icon: "🛒", title: "Ich brauche ein Kilo Äpfel", topic: "At the supermarket",
    intro: "Ask where products are, request simple quantities, understand a price, and complete a basic purchase.",
    goals: ["ask for a product", "use basic quantities", "ask for and understand the total"],
    phrases: [["Entschuldigung, wo finde ich Milch?", "Excuse me, where can I find milk?"], ["Dort hinten, links.", "Back there, on the left."], ["Ich brauche ein Kilo Äpfel.", "I need one kilogram of apples."], ["Eine Flasche Wasser, bitte.", "One bottle of water, please."], ["Sonst noch etwas?", "Anything else?"], ["Ja, noch zwei Brötchen.", "Yes, two more bread rolls."], ["Wie viel kostet das?", "How much does that cost?"], ["Das macht acht Euro fünfzig.", "That comes to eight euros fifty."], ["Kann ich mit Karte zahlen?", "Can I pay by card?"], ["Ja, natürlich.", "Yes, of course."]],
    coach: "Speech focus: quantity and product belong together—ein Kilo Äpfel, eine Flasche Wasser, zwei Brötchen.",
    dialogueTitle: "A small grocery shop",
    dialogue: [["A", "Guten Tag. Was möchten Sie?", "Good afternoon. What would you like?"], ["B", "Ein Kilo Äpfel und zwei Brötchen, bitte.", "One kilogram of apples and two bread rolls, please."], ["A", "Gern. Sonst noch etwas?", "Gladly. Anything else?"], ["B", "Ja, eine Flasche Wasser. Wie viel kostet das?", "Yes, one bottle of water. How much does that cost?"], ["A", "Das macht acht Euro fünfzig.", "That comes to eight euros fifty."], ["B", "Kann ich mit Karte zahlen?", "Can I pay by card?"], ["A", "Ja, natürlich.", "Yes, of course."], ["B", "Danke schön. Auf Wiedersehen.", "Thank you very much. Goodbye."]],
    variations: ["Buy ingredients for breakfast", "One product is unavailable", "Change every quantity and price"],
    challenge: "Buy five grocery items using three different quantities, ask one location question, and complete the payment.",
    checks: ["I asked where something was", "I used three quantity phrases", "I understood the price", "I completed the payment politely"],
    homework: "Choose five items in your kitchen and record a supermarket order with quantities and a final price question."
  },
  {
    level: "A1.1", icon: "🚌", title: "Eine Fahrkarte nach Berlin", topic: "Basic transport",
    intro: "Buy a simple ticket and ask when and where a train or bus leaves.",
    goals: ["ask for a ticket", "understand departure time and platform", "check one travel detail"],
    phrases: [["Eine Fahrkarte nach Berlin, bitte.", "One ticket to Berlin, please."], ["Einfach oder hin und zurück?", "One way or return?"], ["Hin und zurück, bitte.", "Return, please."], ["Wann fährt der Zug?", "When does the train leave?"], ["Um zehn Uhr dreißig.", "At ten thirty."], ["Von welchem Gleis?", "From which platform?"], ["Von Gleis sieben.", "From platform seven."], ["Muss ich umsteigen?", "Do I have to change?"], ["Nein, der Zug fährt direkt.", "No, the train goes direct."], ["Wie viel kostet die Fahrkarte?", "How much does the ticket cost?"]],
    coach: "Speech focus: repeat the destination, time, and platform aloud before paying; travel numbers are worth checking twice.",
    dialogueTitle: "Buying a train ticket",
    dialogue: [["A", "Guten Tag. Wohin möchten Sie fahren?", "Good afternoon. Where would you like to travel?"], ["B", "Nach Berlin, bitte.", "To Berlin, please."], ["A", "Einfach oder hin und zurück?", "One way or return?"], ["B", "Hin und zurück. Wann fährt der nächste Zug?", "Return. When does the next train leave?"], ["A", "Um zehn Uhr dreißig von Gleis sieben.", "At ten thirty from platform seven."], ["B", "Also: zehn Uhr dreißig, Gleis sieben?", "So: ten thirty, platform seven?"], ["A", "Genau. Das macht vierzig Euro.", "Exactly. That comes to forty euros."], ["B", "Danke schön.", "Thank you very much."]],
    variations: ["Buy a one-way bus ticket", "The direct train is unavailable", "Change destination, time, and platform"],
    challenge: "Buy a ticket and confirm destination, journey type, departure time, platform, changes, and price.",
    checks: ["I requested the correct ticket", "I asked when and where", "I checked the travel details", "I understood the price"],
    homework: "Record a ticket-counter exchange for a real or imagined trip, including time, platform, change, and price."
  },
  {
    level: "A1.1", icon: "🎂", title: "Wann hast du Geburtstag?", topic: "Dates & birthdays",
    intro: "Say dates, ask about birthdays, and arrange a simple birthday visit.",
    goals: ["ask and say a date", "talk about a birthday", "confirm when and where to meet"],
    phrases: [["Welcher Tag ist heute?", "What day is it today?"], ["Heute ist Montag.", "Today is Monday."], ["Der wievielte ist heute?", "What’s today’s date?"], ["Heute ist der dritte Mai.", "Today is the third of May."], ["Wann hast du Geburtstag?", "When is your birthday?"], ["Am zwölften August.", "On the twelfth of August."], ["Ich feiere am Samstag.", "I’m celebrating on Saturday."], ["Hast du Zeit?", "Do you have time?"], ["Ja, gern. Um wie viel Uhr?", "Yes, gladly. At what time?"], ["Um sieben bei mir zu Hause.", "At seven at my home."]],
    coach: "Speech focus: dates come as chunks with am—am zwölften August. Repeat the whole date, not only the number.",
    dialogueTitle: "A birthday visit",
    dialogue: [["A", "Wann hast du Geburtstag?", "When is your birthday?"], ["B", "Am zwölften August. Ich feiere am Samstag.", "On the twelfth of August. I’m celebrating on Saturday."], ["A", "Schön! Machst du eine Party?", "Nice! Are you having a party?"], ["B", "Ja, eine kleine, bei mir zu Hause. Hast du Zeit?", "Yes, a small one, at my home. Do you have time?"], ["A", "Ja, gern. Um wie viel Uhr?", "Yes, gladly. At what time?"], ["B", "Um sieben Uhr.", "At seven."], ["A", "Also Samstag um sieben bei dir?", "So Saturday at seven at your place?"], ["B", "Genau. Bis Samstag!", "Exactly. See you Saturday!"]],
    variations: ["Change the birthday and party date", "The first day does not work", "Ask about two family birthdays"],
    challenge: "Exchange three important dates, then arrange a birthday visit with a confirmed day, date, time, and place.",
    checks: ["I said dates clearly", "I used am with a date", "I asked and answered Wann?", "I confirmed the visit details"],
    homework: "Record today’s day and date, then say the birthdays of three real or imaginary people."
  },
  {
    level: "A1.1", icon: "⭐", title: "Ich kann schon viel!", topic: "A1 conversation workshop",
    intro: "Bring the A1 foundations together in short conversations before moving into longer A1.2 exchanges.",
    goals: ["introduce myself with connected details", "complete basic everyday tasks", "repair a conversation in German"],
    phrases: [["Ich möchte mich kurz vorstellen.", "I’d like to introduce myself briefly."], ["Ich komme aus … und wohne in …", "I come from … and live in …"], ["In meiner Freizeit …", "In my free time …"], ["Normalerweise …", "Normally …"], ["Ich mag …, aber ich mag … nicht.", "I like …, but I don’t like …"], ["Was machst du gern?", "What do you like doing?"], ["Wie bitte? Noch einmal, bitte.", "Pardon? Once again, please."], ["Ich habe das nicht verstanden.", "I didn’t understand that."], ["Jetzt ist es klar.", "Now it’s clear."], ["Danke für das Gespräch!", "Thanks for the conversation!"]],
    coach: "Speech focus: connect short sentences with und, aber, dann, and danach. Clear connected speech matters more than speed.",
    dialogueTitle: "From introduction to a plan",
    dialogue: [["A", "Hallo! Erzähl ein bisschen über dich.", "Hello! Tell me a little about yourself."], ["B", "Gern. Ich komme aus Israel und wohne in Haifa. Ich lerne Deutsch.", "Gladly. I come from Israel and live in Haifa. I’m learning German."], ["A", "Was machst du gern in deiner Freizeit?", "What do you like doing in your free time?"], ["B", "Ich koche gern und gehe gern spazieren. Und du?", "I like cooking and going for walks. And you?"], ["A", "Ich gehe gern ins Café. Wollen wir einen Kaffee trinken?", "I like going to cafés. Shall we have a coffee?"], ["B", "Wie bitte? Langsamer, bitte.", "Pardon? More slowly, please."], ["A", "Wollen wir zusammen einen Kaffee trinken?", "Shall we have a coffee together?"], ["B", "Ja, gern. Am Samstag um drei?", "Yes, gladly. Saturday at three?"], ["A", "Das passt. Bis Samstag!", "That works. See you Saturday!"]],
    variations: ["Add family and routine details", "Solve a shopping or travel task", "Speak for three minutes without English"],
    challenge: "Complete three A1 stations: a two-minute personal conversation, one everyday transaction, and one simple plan together.",
    checks: ["I gave connected personal details", "I asked follow-up questions", "I completed an everyday task", "I used German to repair a gap"],
    homework: "Record a two-minute A1 voice note covering who you are, your routine, your likes, and one plan for the weekend."
  },
  {
    level: "A1.2", icon: "👋", title: "Wieder im Gespräch", topic: "Personal updates",
    intro: "Reconnect, share a small update, and keep a friendly conversation moving with follow-up questions.",
    goals: ["greet someone I know", "share two personal updates", "ask a follow-up or repair the conversation"],
    phrases: [["Schön, dich wiederzusehen!", "Great to see you again!"], ["Wie geht es dir heute?", "How are you today?"], ["Was gibt es Neues?", "What’s new?"], ["Im Moment arbeite ich viel.", "At the moment I work a lot."], ["Ich wohne jetzt in …", "I live in … now."], ["Und bei dir?", "And you?"], ["Ach wirklich?", "Oh, really?"], ["Das klingt interessant.", "That sounds interesting."], ["Kannst du das bitte wiederholen?", "Can you repeat that, please?"], ["Ich habe das nicht ganz verstanden.", "I didn’t quite understand that."]],
    coach: "Speech focus: react before asking the next question—Ach wirklich? and Das klingt interessant make the exchange sound natural.",
    dialogueTitle: "Catching up",
    dialogue: [["A", "Hallo Noa! Schön, dich wiederzusehen. Wie geht es dir?", "Hi Noa! Great to see you again. How are you?"], ["B", "Gut, danke. Ich wohne jetzt in Haifa.", "Good, thanks. I live in Haifa now."], ["A", "Ach wirklich? Wie gefällt es dir dort?", "Oh, really? How do you like it there?"], ["B", "Sehr gut. Die Stadt ist interessant. Und bei dir?", "Very much. The city is interesting. And you?"], ["A", "Im Moment arbeite ich viel.", "At the moment I work a lot."], ["B", "Das klingt anstrengend.", "That sounds tiring."]],
    variations: ["Change the city and current activity", "Add one honest feeling", "Use a repair phrase once"],
    challenge: "Hold a two-minute catch-up. Share two updates, react to your partner, and ask at least three real follow-up questions.",
    checks: ["I started and closed naturally", "I shared two connected details", "I reacted and asked follow-ups", "I stayed in German when I needed help"],
    homework: "Record a 45-second voice note: greeting, two things that are new, one question for Tim, and a natural closing."
  },
  {
    level: "A1.2", icon: "⏰", title: "So sieht mein Tag aus", topic: "Daily life",
    intro: "Describe a normal weekday and compare routines using times and frequency words.",
    goals: ["describe my day in order", "say how often I do something", "find one similarity and one difference"],
    phrases: [["Wie sieht dein normaler Tag aus?", "What does your normal day look like?"], ["Normalerweise stehe ich um sieben auf.", "I normally get up at seven."], ["Dann fahre ich zur Arbeit.", "Then I go to work."], ["Wie oft kochst du?", "How often do you cook?"], ["jeden Tag / meistens", "every day / usually"], ["manchmal / selten / nie", "sometimes / rarely / never"], ["Am Wochenende schlafe ich länger.", "At the weekend I sleep longer."], ["Das ist bei mir genauso.", "It’s the same for me."], ["Bei mir ist das anders.", "It’s different for me."], ["Und was machst du danach?", "And what do you do after that?"]],
    coach: "Speech focus: stress the time or frequency word—NORMALERWEISE, um SIEBEN, am WOCHENENDE—to make the timeline easy to follow.",
    dialogueTitle: "Two different mornings",
    dialogue: [["A", "Wann stehst du normalerweise auf?", "When do you normally get up?"], ["B", "Um halb sieben. Dann trinke ich Kaffee und fahre zur Arbeit.", "At half past six. Then I drink coffee and go to work."], ["A", "Arbeitest du jeden Tag im Büro?", "Do you work in the office every day?"], ["B", "Nein, ich arbeite manchmal zu Hause. Und du?", "No, I sometimes work at home. And you?"], ["A", "Bei mir ist das anders. Ich arbeite meistens abends.", "It’s different for me. I usually work in the evening."], ["B", "Ach so. Wann hast du frei?", "I see. When are you free?"]],
    variations: ["Describe a weekend instead", "Change three times", "Find two things you both do"],
    challenge: "Compare your real routines for three minutes. Ask about time, frequency, and what happens next—without reading the model.",
    checks: ["I used a clear sequence", "I used two frequency words", "I asked at least three questions", "I compared our routines"],
    homework: "Talk through tomorrow from morning to night for one minute. Record it once, listen, then record a smoother second version."
  },
  {
    level: "A1.2", icon: "🎬", title: "Hast du am Samstag Zeit?", topic: "Free time & invitations",
    intro: "Talk about interests, invite someone out, and find another plan when the first idea does not work.",
    goals: ["talk about what I enjoy", "invite and respond politely", "agree on a time and place"],
    phrases: [["Was machst du gern in deiner Freizeit?", "What do you like doing in your free time?"], ["Ich gehe gern ins Kino.", "I like going to the cinema."], ["Hast du am Samstag Zeit?", "Are you free on Saturday?"], ["Wollen wir zusammen kochen?", "Shall we cook together?"], ["Ja, gern!", "Yes, gladly!"], ["Leider kann ich da nicht.", "Unfortunately I can’t then."], ["Wie wäre es mit Sonntag?", "How about Sunday?"], ["Das passt mir gut.", "That works well for me."], ["Treffen wir uns um sechs?", "Shall we meet at six?"], ["Abgemacht!", "Agreed!"]],
    coach: "Speech focus: make invitations sound open with rising melody; make the final agreement sound certain with falling melody.",
    dialogueTitle: "Making a plan",
    dialogue: [["A", "Hast du am Samstagabend Zeit?", "Are you free on Saturday evening?"], ["B", "Ja. Was möchtest du machen?", "Yes. What would you like to do?"], ["A", "Wollen wir ins Kino gehen?", "Shall we go to the cinema?"], ["B", "Gern, aber erst später. Ich muss bis sechs arbeiten.", "Gladly, but only later. I have to work until six."], ["A", "Kein Problem. Treffen wir uns um halb acht vor dem Kino?", "No problem. Shall we meet at half past seven in front of the cinema?"], ["B", "Das passt mir gut. Abgemacht!", "That works well for me. Agreed!"]],
    variations: ["The first day does not work", "Choose a free activity", "Invite a third person"],
    challenge: "Make a complete weekend plan together. Discuss two ideas, reject one politely, and agree on the activity, day, time, and meeting place.",
    checks: ["I made a clear invitation", "I accepted or declined politely", "I suggested an alternative", "We confirmed all four details"],
    homework: "Leave a one-minute spoken invitation for Tim. Include an activity, two possible times, a place, and a question."
  },
  {
    level: "A1.2", icon: "📅", title: "Ich brauche einen Termin", topic: "Appointments",
    intro: "Arrange an appointment, handle an unavailable time, and confirm names, dates, and times clearly.",
    goals: ["ask for an appointment", "offer or reject a time", "repeat and confirm key details"],
    phrases: [["Ich brauche einen Termin.", "I need an appointment."], ["Wann passt es Ihnen?", "When suits you?"], ["Geht es am Dienstagvormittag?", "Would Tuesday morning work?"], ["Da kann ich leider nicht.", "Unfortunately I can’t then."], ["Haben Sie später noch etwas frei?", "Do you have anything free later?"], ["Am Mittwoch um Viertel nach drei.", "On Wednesday at quarter past three."], ["Wie ist Ihr Name, bitte?", "What is your name, please?"], ["Können Sie das buchstabieren?", "Can you spell that?"], ["Also: Mittwoch um 15:15 Uhr.", "So: Wednesday at 3:15 p.m."], ["Genau. Vielen Dank.", "Exactly. Thank you very much."]],
    coach: "Speech focus: say dates and times in short groups, then repeat them back. Confirmation is part of the conversation, not a test.",
    dialogueTitle: "Calling for an appointment",
    dialogue: [["A", "Guten Tag. Ich brauche einen Termin, bitte.", "Good afternoon. I need an appointment, please."], ["B", "Geht es am Dienstag um zehn Uhr?", "Would Tuesday at ten work?"], ["A", "Da kann ich leider nicht. Haben Sie etwas am Nachmittag?", "Unfortunately I can’t then. Do you have anything in the afternoon?"], ["B", "Ja, am Mittwoch um Viertel nach drei.", "Yes, on Wednesday at quarter past three."], ["A", "Das passt. Also: Mittwoch um 15:15 Uhr?", "That works. So: Wednesday at 3:15 p.m.?"], ["B", "Genau. Auf Wiederhören.", "Exactly. Goodbye."]],
    variations: ["Change the service and date", "Mishear the time and confirm it", "Reschedule an existing appointment"],
    challenge: "Book and then reschedule an appointment by phone. Confirm the date, time, name, and reason before ending the call.",
    checks: ["I stated what I needed", "I negotiated a suitable time", "I confirmed the details aloud", "I used the formal Sie register"],
    homework: "Record both sides of a 45-second appointment call. Pause naturally between the two roles and confirm every number."
  },
  {
    level: "A1.2", icon: "☕", title: "Für mich einen Kaffee", topic: "At a café",
    intro: "Order naturally, ask for a change, pay, and solve a small mistake politely.",
    goals: ["order and change an item", "ask for and understand the bill", "solve a simple problem politely"],
    phrases: [["Ich hätte gern einen Kaffee.", "I’d like a coffee."], ["Für mich bitte die Suppe.", "The soup for me, please."], ["Mit Milch, aber ohne Zucker.", "With milk, but without sugar."], ["Sonst noch etwas?", "Anything else?"], ["Nein, das ist alles.", "No, that’s all."], ["Kann ich bitte zahlen?", "Can I pay, please?"], ["Zusammen oder getrennt?", "Together or separately?"], ["Getrennt, bitte.", "Separately, please."], ["Die Rechnung stimmt nicht ganz.", "The bill isn’t quite right."], ["Entschuldigung, ich habe Tee bestellt.", "Excuse me, I ordered tea."]],
    coach: "Speech focus: soften requests with bitte and a calm melody. A polite problem can still be clear and direct.",
    dialogueTitle: "A small café mix-up",
    dialogue: [["A", "Guten Tag. Was darf es sein?", "Good afternoon. What can I get you?"], ["B", "Ich hätte gern einen Tee mit Milch und die Suppe.", "I’d like a tea with milk and the soup."], ["A", "Gern. Sonst noch etwas?", "Gladly. Anything else?"], ["B", "Nein, das ist alles, danke.", "No, that’s all, thank you."], ["A", "Hier ist Ihr Kaffee.", "Here is your coffee."], ["B", "Entschuldigung, ich habe Tee bestellt.", "Excuse me, I ordered tea."], ["A", "Oh, natürlich. Einen Moment, bitte.", "Oh, of course. One moment, please."], ["B", "Danke schön.", "Thank you very much."]],
    variations: ["Change every order item", "One item is unavailable", "The bill has one wrong item"],
    challenge: "Complete a café visit from greeting to payment. Order two items, change one detail, and resolve one surprise politely.",
    checks: ["I ordered in complete chunks", "I understood a follow-up question", "I explained the problem clearly", "I closed the exchange politely"],
    homework: "Use a real menu and record a complete order for two people. Add one special request and ask to pay separately."
  },
  {
    level: "A1.2", icon: "🛍️", title: "Kann ich das anprobieren?", topic: "Shopping",
    intro: "Ask for an item, discuss size and fit, compare two options, and decide what to buy.",
    goals: ["ask for an item and size", "say how something fits", "compare and choose"],
    phrases: [["Ich suche eine Jacke.", "I’m looking for a jacket."], ["Haben Sie die auch in Blau?", "Do you also have it in blue?"], ["Welche Größe brauchen Sie?", "What size do you need?"], ["Kann ich sie anprobieren?", "Can I try it on?"], ["Wo ist die Umkleidekabine?", "Where is the changing room?"], ["Sie ist zu groß / zu klein.", "It’s too big / too small."], ["Die Jacke passt gut.", "The jacket fits well."], ["Die blaue steht dir besser.", "The blue one suits you better."], ["Wie viel kostet sie?", "How much does it cost?"], ["Gut, ich nehme sie.", "Good, I’ll take it."]],
    coach: "Speech focus: keep pronouns clear—die Jacke → sie. Pointing can support meaning, but say the full phrase too.",
    dialogueTitle: "Choosing a jacket",
    dialogue: [["A", "Guten Tag. Kann ich Ihnen helfen?", "Good afternoon. Can I help you?"], ["B", "Ja, ich suche eine leichte Jacke in Größe M.", "Yes, I’m looking for a light jacket in size M."], ["A", "Wie finden Sie diese blaue Jacke?", "What do you think of this blue jacket?"], ["B", "Schön. Kann ich sie anprobieren?", "Nice. Can I try it on?"], ["A", "Natürlich. Die Umkleidekabine ist dort.", "Of course. The changing room is over there."], ["B", "Sie passt gut. Wie viel kostet sie?", "It fits well. How much does it cost?"], ["A", "Sie kostet 59 Euro.", "It costs 59 euros."], ["B", "Gut, ich nehme sie.", "Good, I’ll take it."]],
    variations: ["The size is wrong", "Compare two colours and prices", "Return an item politely"],
    challenge: "Role-play a purchase with two options. Ask about colour and size, try both, compare them, and make a final choice.",
    checks: ["I explained what I wanted", "I asked useful follow-up questions", "I described fit and colour", "I compared before choosing"],
    homework: "Choose two items you own and record a shop dialogue comparing their size, colour, price, and fit."
  },
  {
    level: "A1 · Prüfung", icon: "📣", title: "Eine Nachricht für Sie", topic: "Messages & announcements",
    intro: "Understand phone messages and announcements: who is calling, what changed, and what you should do.",
    goals: ["catch times, places and changes in a message", "leave a short message on a mailbox", "ask someone to call back"],
    phrases: [["Hier ist die Mailbox von Noa.", "This is Noa’s voicemail."], ["Bitte rufen Sie mich zurück.", "Please call me back."], ["Meine Nummer ist null eins sieben sechs …", "My number is 0176 …"], ["Der Termin ist nicht am Montag, sondern am Dienstag.", "The appointment isn’t on Monday but on Tuesday."], ["Der Zug hat zehn Minuten Verspätung.", "The train is ten minutes late."], ["Bitte kommen Sie zur Information.", "Please come to the information desk."], ["Ich wiederhole: …", "I repeat: …"], ["Kannst du mich heute Abend anrufen?", "Can you call me this evening?"], ["Ich bin bis 18 Uhr im Büro.", "I’m in the office until 6 pm."], ["Auf Wiederhören!", "Goodbye! (on the phone)"]],
    coach: "On the phone, slow down for numbers and say them in pairs. Repeat the most important detail at the end, just like announcements do.",
    dialogueTitle: "A message for Noa",
    dialogue: [["A", "Hallo Noa, hier ist Tim. Ich habe eine Info zum Deutschkurs.", "Hi Noa, it’s Tim. I have some news about the German class."], ["A", "Der Kurs ist morgen nicht um neun, sondern um halb zehn.", "The class tomorrow isn’t at nine but at half past nine."], ["A", "Ruf mich bitte zurück. Meine Nummer ist null eins fünf eins, vierundzwanzig, achtzehn.", "Please call me back. My number is 0151 24 18."], ["B", "Hallo Tim, hier ist Noa. Danke für die Nachricht!", "Hi Tim, it’s Noa. Thanks for the message!"], ["B", "Also morgen um halb zehn, richtig?", "So tomorrow at half past nine, right?"], ["A", "Ja, genau. Und bring bitte dein Wörterbuch mit.", "Yes, exactly. And please bring your dictionary."], ["B", "Okay, mache ich. Bis morgen!", "Okay, will do. See you tomorrow!"]],
    variations: ["Change the time and the place", "Leave the message formally with Sie", "Add a phone number and repeat it"],
    challenge: "Leave a 30-second mailbox message: who you are, what changed, a time, your number, and a request to call back.",
    checks: ["I said who is calling", "I named the change with nicht …, sondern …", "I said my number in pairs", "I asked for a call back"],
    homework: "Record two mailbox messages, one to a friend (du) and one to a doctor’s office (Sie), and play them back. Can you hear every number clearly?"
  },
  {
    level: "A1 · Prüfung", icon: "🪧", title: "Was steht auf dem Schild?", topic: "Signs & opening hours",
    intro: "Read signs, notices and opening hours, and say what you may, must or can’t do.",
    goals: ["read opening hours with von … bis, ab and nur", "understand rules with dürfen and müssen", "ask whether something is open"],
    phrases: [["Geöffnet: Montag bis Freitag, 8 bis 18 Uhr.", "Open: Monday to Friday, 8 am to 6 pm."], ["Samstag nur bis 13 Uhr.", "Saturday only until 1 pm."], ["Sonntag geschlossen.", "Closed on Sunday."], ["Montag ist Ruhetag.", "Monday is the closing day."], ["Hier darf man nicht parken.", "You may not park here."], ["Bitte nicht rauchen!", "Please don’t smoke!"], ["Kinder unter 6 Jahren zahlen nichts.", "Children under 6 pay nothing."], ["Ab Montag haben wir neue Öffnungszeiten.", "From Monday we have new opening hours."], ["Ist die Apotheke heute noch offen?", "Is the pharmacy still open today?"], ["Der Eingang ist um die Ecke.", "The entrance is around the corner."]],
    coach: "When you read a sign, find the small words first: nur, nicht, ab, bis, außer. They change the meaning more than the big words.",
    dialogueTitle: "Is it still open?",
    dialogue: [["A", "Noa, ist die Bäckerei am Sonntag offen?", "Noa, is the bakery open on Sunday?"], ["B", "Moment, ich lese das Schild. Sonntag von 8 bis 11 Uhr.", "Wait, I’m reading the sign. Sunday from 8 to 11."], ["A", "Und heute? Heute ist Montag.", "And today? Today is Monday."], ["B", "Oh, Montag ist Ruhetag. Heute ist sie geschlossen.", "Oh, Monday is the closing day. It’s closed today."], ["A", "Schade. Darf man hier parken?", "Too bad. Can you park here?"], ["B", "Nein, hier darf man nicht parken. Nur für Kunden von der Apotheke.", "No, you can’t park here. Only for pharmacy customers."], ["A", "Okay, dann gehen wir zu Fuß zum Supermarkt.", "Okay, then we’ll walk to the supermarket."]],
    variations: ["Read the sign for a different day", "Ask about a museum or a pool", "Explain one rule with dürfen and one with müssen"],
    challenge: "Tim writes three signs on paper. For each one, say in German when it is open and one thing you may or may not do.",
    checks: ["I read times with von … bis", "I noticed nur, ab and Ruhetag", "I used man darf / man darf nicht", "I asked whether a place is open"],
    homework: "Copy three real signs (shop, doctor, station). Write one true and one false sentence about each, like in the A1 exam."
  },
  {
    level: "A1 · Prüfung", icon: "✉️", title: "Liebe Anna, …", topic: "Forms & short messages",
    intro: "Fill in a form with your details and write a short message with a fitting greeting, three clear points and a sign-off.",
    goals: ["fill in personal details on a form", "choose du or Sie and the right greeting", "write three clear points in about 30 words"],
    phrases: [["Vorname, Familienname, Geburtsdatum", "First name, surname, date of birth"], ["Ich bin am 3. Mai 1994 geboren.", "I was born on 3 May 1994."], ["Liebe Anna, / Lieber Max,", "Dear Anna, / Dear Max,"], ["Sehr geehrte Damen und Herren,", "Dear Sir or Madam,"], ["Vielen Dank für deine Einladung!", "Thanks a lot for your invitation!"], ["Leider kann ich nicht kommen, denn ich bin krank.", "Unfortunately I can’t come because I’m ill."], ["Hast du am Sonntag Zeit?", "Do you have time on Sunday?"], ["Können Sie mir bitte einen neuen Termin geben?", "Could you please give me a new appointment?"], ["Viele Grüße / Liebe Grüße", "Best wishes / Love"], ["Mit freundlichen Grüßen", "Kind regards"]],
    coach: "Write short sentences you can say out loud. Read your message aloud before you finish: if you stumble, the sentence is too long.",
    dialogueTitle: "Writing together",
    dialogue: [["A", "Noa, wir schreiben eine E-Mail an die Sprachschule. Du oder Sie?", "Noa, we’re writing an email to the language school. Du or Sie?"], ["B", "Sie, natürlich. Also: Sehr geehrte Damen und Herren.", "Sie, of course. So: Sehr geehrte Damen und Herren."], ["A", "Gut. Was ist der erste Punkt?", "Good. What’s the first point?"], ["B", "Ich möchte einen Deutschkurs am Abend machen.", "I’d like to take an evening German course."], ["A", "Und dann fragst du nach dem Preis.", "And then you ask about the price."], ["B", "Was kostet der Kurs? Und am Ende: „Mit freundlichen Grüßen“ und mein Name.", "How much does the course cost? And at the end: “Mit freundlichen Grüßen” and my name."], ["A", "Perfekt. Kurz, klar und höflich!", "Perfect. Short, clear and polite!"]],
    variations: ["Write the same message to a friend with du", "Change the reason in the second point", "Read your message aloud in 30 seconds"],
    challenge: "Write two short messages: an invitation to a friend (du) and a request to an office (Sie). Each needs a greeting, three points and a sign-off.",
    checks: ["I chose du or Sie and stayed with it", "I wrote a greeting and a sign-off", "I covered all three points", "I copied names and dates correctly on the form"],
    homework: "Use the writing practice on the Test page: write one formal and one informal message and score each with the rubric."
  },
  {
    level: "A1 · Prüfung", icon: "🙋", title: "Können Sie mir bitte helfen?", topic: "Requests & questions",
    intro: "Ask questions about everyday topics and make polite requests: the two things you do in parts 2 and 3 of the A1 speaking exam.",
    goals: ["ask a W-question or yes/no question about a topic word", "make a polite request with bitte", "react to a request in words or with a gesture"],
    phrases: [["Wo kaufst du dein Brot?", "Where do you buy your bread?"], ["Was machst du am Wochenende?", "What do you do at the weekend?"], ["Hast du Geschwister?", "Do you have siblings?"], ["Gib mir bitte das Salz.", "Please pass me the salt."], ["Können Sie mir bitte helfen?", "Could you please help me?"], ["Ich hätte gern ein Glas Wasser.", "I’d like a glass of water."], ["Mach bitte das Fenster zu.", "Please close the window."], ["Ja, gern. / Hier, bitte.", "Yes, of course. / Here you are."], ["Tut mir leid, das habe ich nicht.", "Sorry, I don’t have that."], ["Wie bitte? Noch einmal, bitte.", "Pardon? Once more, please."]],
    coach: "A request needs bitte and a clear verb. Look at your partner, say the request, then wait: a smile and a gesture count as a reaction too.",
    dialogueTitle: "In the exam room",
    dialogue: [["A", "Unser Thema ist Essen. Meine Karte: Frühstück. Was isst du zum Frühstück?", "Our topic is food. My card: breakfast. What do you eat for breakfast?"], ["B", "Ich esse Brot mit Käse und trinke Tee.", "I eat bread with cheese and drink tea."], ["B", "Meine Karte: Restaurant. Gehst du oft ins Restaurant?", "My card: restaurant. Do you often go to a restaurant?"], ["A", "Nein, nicht so oft. Einmal im Monat.", "No, not that often. Once a month."], ["A", "Jetzt eine Bitte. Gib mir bitte deinen Kuli.", "Now a request. Please give me your pen."], ["B", "Hier, bitte. Und kannst du bitte das Fenster aufmachen?", "Here you are. And can you please open the window?"], ["A", "Ja, gern.", "Yes, of course."]],
    variations: ["Use a new topic: Freizeit or Wohnen", "Make the requests formal with Sie", "Answer one request with Tut mir leid …"],
    challenge: "Play the exam: draw four topic words and two picture objects. Ask four questions, answer Tim’s four questions, then make two requests and react to two.",
    checks: ["My questions used the word on the card", "I answered in full sentences", "My requests had bitte and a verb", "I reacted to every request"],
    homework: "Do Sprechen Teil 2 and Teil 3 on the Test page. Record one round and listen: was every question a real question and every request a real request?"
  },
  {
    level: "A2.1", icon: "🚉", title: "Wie komme ich zum Bahnhof?", topic: "Directions & transport",
    intro: "Ask for a route, understand public-transport instructions, and check details when the route is unclear.",
    goals: ["ask how to reach a place", "give a short route", "check a misunderstood direction"],
    phrases: [["Wie komme ich zum Bahnhof?", "How do I get to the station?"], ["Gehen Sie bis zur Ampel.", "Go as far as the traffic light."], ["Dann die zweite Straße links.", "Then the second street on the left."], ["Nehmen Sie den Bus Nummer fünf.", "Take bus number five."], ["Steigen Sie am Rathaus um.", "Change at city hall."], ["Wie viele Haltestellen sind es?", "How many stops is it?"], ["Ist das weit zu Fuß?", "Is it far on foot?"], ["Meinen Sie links oder rechts?", "Do you mean left or right?"], ["Können Sie das langsamer sagen?", "Can you say that more slowly?"], ["Jetzt habe ich es verstanden.", "Now I’ve understood it."]],
    coach: "Speech focus: chunk routes into one instruction at a time. The listener repeats each landmark before the next step.",
    dialogueTitle: "Finding the right bus",
    dialogue: [["A", "Entschuldigung, wie komme ich zum Stadtmuseum?", "Excuse me, how do I get to the city museum?"], ["B", "Nehmen Sie hier den Bus Nummer fünf.", "Take bus number five here."], ["A", "Muss ich umsteigen?", "Do I have to change?"], ["B", "Ja, am Rathaus. Dort nehmen Sie die Linie acht.", "Yes, at city hall. There you take line eight."], ["A", "Können Sie das bitte wiederholen?", "Can you repeat that, please?"], ["B", "Erst die Fünf, dann am Rathaus die Acht.", "First the five, then the eight at city hall."], ["A", "Jetzt habe ich es verstanden. Vielen Dank!", "Now I’ve understood it. Thank you very much!"], ["B", "Gern geschehen.", "You’re welcome."]],
    variations: ["Give a walking route", "Add a missed stop", "Use a simple map and new destination"],
    challenge: "Guide your partner across a map using at least four steps. Your partner must interrupt, confirm, and retell the whole route.",
    checks: ["I used clear landmarks", "I understood transport instructions", "I checked one unclear detail", "I could retell the route"],
    homework: "Explain aloud how to travel from your home to one familiar place. Include transport, one change, and three landmarks."
  },
  {
    level: "A2.1", icon: "🏠", title: "So wohne ich", topic: "Home & neighborhood",
    intro: "Describe your home and neighborhood, ask for details, and say what you like or would change.",
    goals: ["describe my home simply", "locate rooms and places", "say what I like and why"],
    phrases: [["Wie wohnst du?", "What is your living situation?"], ["Ich wohne in einer kleinen Wohnung.", "I live in a small apartment."], ["Die Wohnung hat drei Zimmer.", "The apartment has three rooms."], ["Mein Lieblingszimmer ist die Küche.", "My favourite room is the kitchen."], ["Neben dem Fenster steht ein Tisch.", "A table stands beside the window."], ["In der Nähe gibt es einen Park.", "There is a park nearby."], ["Was gefällt dir an deinem Viertel?", "What do you like about your neighborhood?"], ["Es ist ruhig und gut angebunden.", "It’s quiet and well connected."], ["Ich hätte gern einen Balkon.", "I’d like to have a balcony."], ["Komm doch mal vorbei!", "Come by sometime!"]],
    coach: "Speech focus: paint the picture from big to small—home, rooms, one room, then exact object locations.",
    dialogueTitle: "A new apartment",
    dialogue: [["A", "Du hast eine neue Wohnung, oder? Wie wohnst du jetzt?", "You have a new apartment, right? What is it like?"], ["B", "Ja, sie ist klein, aber sehr hell. Sie hat zwei Zimmer.", "Yes, it’s small but very bright. It has two rooms."], ["A", "Was gefällt dir besonders?", "What do you especially like?"], ["B", "Die Küche. Sie ist groß, und vor dem Fenster steht ein Tisch.", "The kitchen. It’s large, and a table stands in front of the window."], ["A", "Und wie ist das Viertel?", "And what is the neighborhood like?"], ["B", "Ruhig. Hier in der Nähe gibt es einen Park und viele Cafés.", "Quiet. There is a park nearby, and lots of cafés."], ["A", "Das klingt schön.", "That sounds nice."], ["B", "Komm doch am Samstag vorbei!", "Come by on Saturday!"]],
    variations: ["Describe your real home", "Design an ideal apartment", "Compare two neighborhoods"],
    challenge: "Give your partner a spoken tour of a real or imagined home, then answer five unprepared questions about it.",
    checks: ["I moved from general to specific", "I located three things", "I described the neighborhood", "I gave a preference and reason"],
    homework: "Walk through your home and record a one-minute audio tour. Describe three rooms and where five objects are."
  },
  {
    level: "A2.1", icon: "🩺", title: "Was fehlt Ihnen?", topic: "Health",
    intro: "Describe common symptoms, answer a doctor’s questions, understand simple advice, and ask for clarification.",
    goals: ["say what hurts and since when", "answer simple health questions", "understand and confirm advice"],
    phrases: [["Was fehlt Ihnen?", "What’s wrong?"], ["Ich habe starke Kopfschmerzen.", "I have a bad headache."], ["Mein Hals tut weh.", "My throat hurts."], ["Seit wann haben Sie das?", "How long have you had that?"], ["Seit zwei Tagen.", "For two days."], ["Haben Sie auch Fieber?", "Do you also have a fever?"], ["Sie sollten viel trinken.", "You should drink a lot."], ["Nehmen Sie diese Tabletten.", "Take these tablets."], ["Wie oft soll ich sie nehmen?", "How often should I take them?"], ["Könnten Sie das langsamer erklären?", "Could you explain that more slowly?"]],
    coach: "Speech focus: body part + tut weh, or plural body part + tun weh. Learn each symptom as a complete spoken chunk.",
    dialogueTitle: "At the doctor’s",
    dialogue: [["A", "Guten Morgen. Was fehlt Ihnen?", "Good morning. What’s wrong?"], ["B", "Ich habe Halsschmerzen und bin sehr müde.", "I have a sore throat and am very tired."], ["A", "Seit wann haben Sie die Schmerzen?", "How long have you had the pain?"], ["B", "Seit zwei Tagen. Heute habe ich auch Fieber.", "For two days. Today I also have a fever."], ["A", "Sie sollten zu Hause bleiben und viel trinken.", "You should stay home and drink a lot."], ["B", "Wie lange soll ich zu Hause bleiben?", "How long should I stay home?"], ["A", "Mindestens zwei Tage.", "At least two days."], ["B", "Gut, danke. Auf Wiedersehen.", "Good, thank you. Goodbye."]],
    variations: ["Change the symptoms", "Ask about medicine", "You do not understand one instruction"],
    challenge: "Complete a doctor-patient conversation. Describe three symptoms, answer when they began, and repeat the advice back to confirm it.",
    checks: ["I described symptoms clearly", "I answered since when", "I asked one follow-up", "I confirmed the advice"],
    homework: "Record a 60-second doctor dialogue using a different health problem. Include symptoms, duration, advice, and one clarification."
  },
  {
    level: "A2.1", icon: "🕰️", title: "Wie war dein Wochenende?", topic: "Past experiences",
    intro: "Tell a short story about the weekend, sequence events, and keep the listener involved with questions and reactions.",
    goals: ["say what I did in the past", "put events in a clear order", "ask about details and feelings"],
    phrases: [["Wie war dein Wochenende?", "How was your weekend?"], ["Was hast du gemacht?", "What did you do?"], ["Am Samstag bin ich nach Jerusalem gefahren.", "On Saturday I went to Jerusalem."], ["Ich habe Freunde getroffen.", "I met friends."], ["Zuerst haben wir Kaffee getrunken.", "First we drank coffee."], ["Danach sind wir spazieren gegangen.", "Afterwards we went for a walk."], ["Mit wem warst du dort?", "Who were you there with?"], ["Wie hat es dir gefallen?", "How did you like it?"], ["Es war wirklich schön.", "It was really nice."], ["Schade, dass ich nicht dabei war!", "It’s a pity I wasn’t there!"]],
    coach: "Speech focus: keep the helper early and land firmly on the final participle: Ich HABE Freunde GETROFFEN.",
    dialogueTitle: "A weekend story",
    dialogue: [["A", "Wie war dein Wochenende?", "How was your weekend?"], ["B", "Sehr schön. Am Samstag bin ich nach Akko gefahren.", "Very nice. On Saturday I went to Akko."], ["A", "Mit wem warst du dort?", "Who were you there with?"], ["B", "Mit zwei Freunden. Zuerst haben wir den Markt besucht.", "With two friends. First we visited the market."], ["A", "Und was habt ihr danach gemacht?", "And what did you do afterwards?"], ["B", "Wir haben am Meer gegessen und sind lange spazieren gegangen.", "We ate by the sea and went for a long walk."], ["A", "Wie hat es dir gefallen?", "How did you like it?"], ["B", "Sehr gut. Das Wetter war perfekt.", "Very much. The weather was perfect."]],
    variations: ["Tell a true weekend", "One event went wrong", "Ask two extra detail questions"],
    challenge: "Tell a two-minute weekend story with at least five events. Your partner reacts and asks four questions you did not prepare.",
    checks: ["I used past forms consistently", "My events had a clear order", "I added people, place, and feeling", "I answered unprepared questions"],
    homework: "Record yesterday as a six-event story. Use zuerst, dann, danach, später, and zum Schluss to make it easy to follow."
  },
  {
    level: "A2.1", icon: "🧳", title: "Ich habe reserviert", topic: "Travel & hotel",
    intro: "Check in, ask about hotel services, and solve a simple room problem without switching languages.",
    goals: ["check in and give booking details", "ask about hotel services", "report a room problem and request a solution"],
    phrases: [["Ich habe ein Zimmer reserviert.", "I’ve reserved a room."], ["Auf welchen Namen?", "Under what name?"], ["Ich bleibe drei Nächte.", "I’m staying for three nights."], ["Ist das Frühstück inklusive?", "Is breakfast included?"], ["Wie lautet das WLAN-Passwort?", "What is the Wi-Fi password?"], ["Wann muss ich auschecken?", "When do I have to check out?"], ["Die Heizung funktioniert nicht.", "The heating doesn’t work."], ["Im Bad gibt es kein warmes Wasser.", "There is no hot water in the bathroom."], ["Könnte ich ein anderes Zimmer bekommen?", "Could I get another room?"], ["Wir kümmern uns sofort darum.", "We’ll take care of it immediately."]],
    coach: "Speech focus: lead with the problem, then add one detail and one requested solution. Short sentences work best at a reception desk.",
    dialogueTitle: "A problem at reception",
    dialogue: [["A", "Guten Abend. Was kann ich für Sie tun?", "Good evening. What can I do for you?"], ["B", "Ich habe ein Zimmer reserviert, auf den Namen Noa Levi.", "I’ve reserved a room under the name Noa Levi."], ["A", "Ja, für drei Nächte. Hier ist Ihre Schlüsselkarte.", "Yes, for three nights. Here is your key card."], ["B", "Danke. Ist das Frühstück inklusive?", "Thank you. Is breakfast included?"], ["A", "Ja, von sieben bis zehn Uhr.", "Yes, from seven until ten."], ["B", "Entschuldigung, ich war gerade in meinem Zimmer. Die Heizung funktioniert nicht.", "Excuse me, I’ve just been in my room. The heating doesn’t work."], ["A", "Das tut mir leid. Wir kümmern uns sofort darum.", "I’m sorry. We’ll take care of it immediately."], ["B", "Vielen Dank.", "Thank you very much."]],
    variations: ["Ask three check-in questions", "Report a different room problem", "The hotel offers two solutions"],
    challenge: "Check in, get three pieces of information, then report a room problem and agree on a practical solution.",
    checks: ["I gave the booking details", "I asked about useful services", "I described the problem specifically", "I asked for and accepted a solution"],
    homework: "Record a hotel call before arrival. Confirm your booking, arrival time, breakfast, parking, and one special request."
  },
  {
    level: "A2.1", icon: "💼", title: "Was machst du beruflich?", topic: "Work & learning",
    intro: "Talk about work or study, daily responsibilities, what you enjoy, and what you want to do next.",
    goals: ["describe my work or studies", "talk about responsibilities", "explain a future goal"],
    phrases: [["Was machst du beruflich?", "What do you do for work?"], ["Ich arbeite als …", "I work as …"], ["Ich mache gerade eine Ausbildung.", "I’m currently doing vocational training."], ["Was sind deine Aufgaben?", "What are your responsibilities?"], ["Ich spreche oft mit Kunden.", "I often speak with customers."], ["Wie gefällt dir deine Arbeit?", "How do you like your work?"], ["Sie ist interessant, aber manchmal stressig.", "It’s interesting but sometimes stressful."], ["Was gefällt dir besonders?", "What do you especially like?"], ["Ich lerne gern neue Dinge.", "I like learning new things."], ["Später möchte ich …", "Later I’d like to …"]],
    coach: "Speech focus: do not list facts—add a contrast or reason with aber or weil, then invite the next question.",
    dialogueTitle: "Talking about work",
    dialogue: [["A", "Was machst du beruflich?", "What do you do for work?"], ["B", "Ich arbeite als Grafikdesignerin. Und du?", "I work as a graphic designer. And you?"], ["A", "Ich studiere Informatik und arbeite am Wochenende in einem Café.", "I study computer science and work in a café at weekends."], ["B", "Wie gefällt dir die Arbeit im Café?", "How do you like the work in the café?"], ["A", "Ganz gut. Sie ist manchmal stressig, aber meine Kollegen sind nett.", "Quite good. It’s sometimes stressful, but my colleagues are nice."], ["B", "Und was möchtest du später machen?", "And what would you like to do later?"], ["A", "Ich möchte als Programmierer arbeiten.", "I’d like to work as a programmer."], ["B", "Das klingt interessant.", "That sounds interesting."]],
    variations: ["Describe a past job", "Invent an unusual profession", "Compare work and study"],
    challenge: "Have a three-minute work-and-study interview. Describe tasks, schedule, one positive, one difficulty, and a future goal.",
    checks: ["I described my role and tasks", "I gave an opinion with a reason", "I talked about a future goal", "I asked relevant follow-ups"],
    homework: "Record a one-minute answer to Was machst du beruflich? Add tasks, people, schedule, your opinion, and what you want next."
  },
  {
    level: "A2.2", icon: "📞", title: "Kann ich etwas ausrichten?", topic: "Phone calls",
    intro: "Open and close a phone call, ask for someone, leave a clear message, and confirm names and numbers.",
    goals: ["manage a simple phone opening", "leave or take a message", "confirm spelling and a phone number"],
    phrases: [["Guten Tag, hier ist Noa Levi.", "Good afternoon, this is Noa Levi."], ["Kann ich bitte mit Frau Klein sprechen?", "May I speak with Ms Klein, please?"], ["Einen Moment, bitte.", "One moment, please."], ["Sie ist leider nicht da.", "Unfortunately she isn’t here."], ["Kann ich etwas ausrichten?", "Can I take a message?"], ["Sagen Sie ihr bitte, dass …", "Please tell her that …"], ["Können Sie den Namen buchstabieren?", "Can you spell the name?"], ["Wie war die Nummer noch einmal?", "What was the number again?"], ["Sie soll mich bitte zurückrufen.", "She should call me back, please."], ["Vielen Dank. Auf Wiederhören.", "Thank you. Goodbye."]],
    coach: "Speech focus: without gestures, names and numbers need extra space. Group the number, repeat it, and ask for confirmation.",
    dialogueTitle: "Leaving a message",
    dialogue: [["A", "Praxis Wagner, guten Tag.", "Wagner practice, good afternoon."], ["B", "Guten Tag, hier ist Noa Levi. Kann ich mit Frau Wagner sprechen?", "Good afternoon, this is Noa Levi. May I speak with Ms Wagner?"], ["A", "Sie ist leider nicht da. Kann ich etwas ausrichten?", "Unfortunately she isn’t here. Can I take a message?"], ["B", "Ja, sagen Sie ihr bitte, dass ich morgen nicht kommen kann.", "Yes, please tell her that I can’t come tomorrow."], ["A", "Gern. Wie war Ihr Name noch einmal?", "Gladly. What was your name again?"], ["B", "Noa Levi. Mein Vorname: N–O–A.", "Noa Levi. My first name: N–O–A."], ["A", "Danke. Frau Wagner ruft Sie zurück.", "Thank you. Ms Wagner will call you back."], ["B", "Vielen Dank. Auf Wiederhören.", "Thank you. Goodbye."]],
    variations: ["Leave a new message", "Confirm a six-digit number", "The connection is bad"],
    challenge: "Handle two phone calls: leave one complete message, then take a message and repeat every detail back accurately.",
    checks: ["I identified myself clearly", "My message included who, what, and when", "I checked spelling and numbers", "I closed the call naturally"],
    homework: "Record a 45-second voicemail with your name, reason, key detail, callback number, and a polite ending."
  },
  {
    level: "A2.2", icon: "🎉", title: "Was soll ich mitbringen?", topic: "Invitations & celebrations",
    intro: "Invite someone, respond warmly, discuss what to bring, and coordinate help for a small celebration.",
    goals: ["give and respond to an invitation", "offer help and discuss what to bring", "handle a late arrival or change"],
    phrases: [["Ich feiere am Samstag meinen Geburtstag.", "I’m celebrating my birthday on Saturday."], ["Hast du Lust zu kommen?", "Would you like to come?"], ["Danke für die Einladung!", "Thanks for the invitation!"], ["Ich komme sehr gern.", "I’d love to come."], ["Was soll ich mitbringen?", "What should I bring?"], ["Bring bitte etwas zu trinken mit.", "Please bring something to drink."], ["Brauchst du noch Hilfe?", "Do you still need help?"], ["Ich komme wahrscheinlich etwas später.", "I’ll probably come a little later."], ["Kein Problem. Sag einfach Bescheid.", "No problem. Just let me know."], ["Ich freue mich schon!", "I’m looking forward to it!"]],
    coach: "Speech focus: sound warm before discussing logistics—Danke für die Einladung! first, details second.",
    dialogueTitle: "Planning a birthday evening",
    dialogue: [["A", "Ich feiere am Samstag meinen Geburtstag. Hast du Lust zu kommen?", "I’m celebrating my birthday on Saturday. Would you like to come?"], ["B", "Ja, sehr gern! Um wie viel Uhr geht es los?", "Yes, I’d love to! What time does it start?"], ["A", "Um sieben bei mir zu Hause.", "At seven at my home."], ["B", "Super. Was soll ich mitbringen?", "Great. What should I bring?"], ["A", "Vielleicht etwas zu trinken. Ich koche schon.", "Perhaps something to drink. I’m already cooking."], ["B", "Gern. Ich komme wahrscheinlich etwas später, gegen halb acht.", "Gladly. I’ll probably come a little later, around half past seven."], ["A", "Kein Problem. Sag einfach Bescheid.", "No problem. Just let me know."], ["B", "Mache ich. Ich freue mich schon!", "I will. I’m looking forward to it!"]],
    variations: ["Decline and explain why", "Offer two kinds of help", "Change the place at short notice"],
    challenge: "Plan a small celebration together. Invite, confirm the details, divide three jobs, and solve one last-minute change.",
    checks: ["I responded warmly", "I asked for practical details", "I offered or requested help", "I handled a change calmly"],
    homework: "Record an invitation and then your own reply. Include who, what, when, where, what to bring, and one question."
  },
  {
    level: "A2.2", icon: "⚖️", title: "Welche Option ist besser?", topic: "Comparing & choosing",
    intro: "Compare two options, say what matters to you, and reach a shared decision.",
    goals: ["compare price, quality, and convenience", "state what matters most", "agree on a choice together"],
    phrases: [["Welche Option findest du besser?", "Which option do you find better?"], ["Ich finde das Hotel am Meer besser.", "I find the hotel by the sea better."], ["Es ist günstiger als das andere.", "It’s cheaper than the other one."], ["Beide sind gleich weit entfernt.", "Both are equally far away."], ["Das eine ist so ruhig wie das andere.", "One is as quiet as the other."], ["Was ist dir wichtiger?", "What is more important to you?"], ["Mir ist die Lage am wichtigsten.", "The location is most important to me."], ["Einerseits ist es günstig, andererseits ist es weit weg.", "On one hand it’s cheap; on the other it’s far away."], ["Dann nehmen wir die erste Option.", "Then we’ll take the first option."], ["Das ist eine gute Wahl.", "That’s a good choice."]],
    coach: "Speech focus: compare one feature at a time, pause, and let your partner respond before adding the next feature.",
    dialogueTitle: "Choosing a place to stay",
    dialogue: [["A", "Welches Hotel findest du besser?", "Which hotel do you find better?"], ["B", "Das Hotel am Bahnhof. Es ist günstiger und zentraler.", "The hotel at the station. It’s cheaper and more central."], ["A", "Stimmt, aber das Zimmer ist kleiner.", "True, but the room is smaller."], ["B", "Was ist dir wichtiger: die Größe oder die Lage?", "What’s more important to you: size or location?"], ["A", "Die Lage. Wir bleiben sowieso nur zwei Nächte.", "The location. We’re only staying two nights anyway."], ["B", "Dann nehmen wir das Hotel am Bahnhof.", "Then we’ll take the hotel at the station."], ["A", "Einverstanden. Das ist eine gute Wahl.", "Agreed. That’s a good choice."]],
    variations: ["Compare two apartments", "Choose between train and car", "Each person prefers a different option"],
    challenge: "Compare two real options using four criteria. Ask what matters, disagree once politely, and make one shared choice.",
    checks: ["I made clear comparisons", "I asked about priorities", "I gave a reason for my preference", "We reached a shared decision"],
    homework: "Choose two places, products, or plans and record a one-minute comparison ending with a clear decision and reason."
  },
  {
    level: "A2.2", icon: "💬", title: "Was hältst du davon?", topic: "Opinions & reasons",
    intro: "Give a simple opinion, ask why, agree or disagree politely, and support an idea with an example.",
    goals: ["state an opinion with a reason", "ask for clarification or an example", "agree or disagree politely"],
    phrases: [["Was hältst du davon?", "What do you think of that?"], ["Ich denke, dass das eine gute Idee ist.", "I think that’s a good idea."], ["Meiner Meinung nach ist das zu teuer.", "In my opinion that’s too expensive."], ["Ich finde es gut, weil es praktisch ist.", "I find it good because it’s practical."], ["Da stimme ich dir zu.", "I agree with you there."], ["Da bin ich nicht ganz deiner Meinung.", "I don’t completely agree with you there."], ["Warum meinst du das?", "Why do you think that?"], ["Kannst du ein Beispiel geben?", "Can you give an example?"], ["Das kommt darauf an.", "That depends."], ["Jetzt verstehe ich deinen Punkt.", "Now I understand your point."]],
    coach: "Speech focus: disagree with the idea, not the person. Start with partial agreement or a calm Da bin ich nicht ganz deiner Meinung.",
    dialogueTitle: "Learning online or in class?",
    dialogue: [["A", "Was findest du besser: online lernen oder im Kurs?", "What do you find better: learning online or in a class?"], ["B", "Ich finde einen Kurs besser, weil man direkt sprechen kann.", "I find a class better because you can speak directly."], ["A", "Da stimme ich dir zu. Aber online ist flexibler.", "I agree with you there. But online is more flexible."], ["B", "Das stimmt. Man kann lernen, wann man Zeit hat.", "That’s true. You can learn when you have time."], ["A", "Also ist vielleicht eine Mischung am besten.", "So perhaps a mixture is best."], ["B", "Ja, zwei Tage online und einmal zusammen.", "Yes, two days online and once together."], ["A", "Das klingt nach einem guten Plan.", "That sounds like a good plan."]],
    variations: ["Discuss city or country life", "Discuss cooking or eating out", "Change your mind after an example"],
    challenge: "Discuss a familiar choice for four minutes. Give two reasons, disagree politely, ask for an example, and summarize your common ground.",
    checks: ["I gave reasons, not only opinions", "I invited my partner’s view", "I disagreed politely", "I reacted to an example"],
    homework: "Record one minute on a familiar choice. Give your view, two reasons, the other side, and a short conclusion."
  },
  {
    level: "A2.2", icon: "🗓️", title: "Lass uns das zusammen planen", topic: "Planning together",
    intro: "Use the three core Goethe A2 speaking moves: suggest, respond, and agree on practical details together.",
    goals: ["make and respond to suggestions", "negotiate time, place, and jobs", "summarize a complete plan"],
    phrases: [["Was wollen wir am Wochenende machen?", "What do we want to do at the weekend?"], ["Wie wäre es mit einem Ausflug?", "How about an excursion?"], ["Das ist eine gute Idee.", "That’s a good idea."], ["Leider geht es am Samstag nicht.", "Unfortunately Saturday doesn’t work."], ["Wann und wo treffen wir uns?", "When and where shall we meet?"], ["Wer bringt was mit?", "Who will bring what?"], ["Ich kümmere mich um das Essen.", "I’ll take care of the food."], ["Du könntest die Tickets kaufen.", "You could buy the tickets."], ["Fehlt noch etwas?", "Is anything still missing?"], ["Also, so machen wir es.", "So that’s what we’ll do."]],
    coach: "Speech focus: every suggestion needs a response. Build the plan as a chain: idea → reaction → detail → confirmation.",
    dialogueTitle: "Planning a day trip",
    dialogue: [["A", "Was wollen wir am Sonntag machen?", "What do we want to do on Sunday?"], ["B", "Wie wäre es mit einem Ausflug nach Haifa?", "How about an excursion to Haifa?"], ["A", "Gute Idee. Fahren wir mit dem Zug?", "Good idea. Shall we go by train?"], ["B", "Ja. Treffen wir uns um neun am Bahnhof?", "Yes. Shall we meet at nine at the station?"], ["A", "Das passt. Ich kaufe die Tickets.", "That works. I’ll buy the tickets."], ["B", "Super. Dann kümmere ich mich um Essen und Wasser.", "Great. Then I’ll take care of food and water."], ["A", "Fehlt noch etwas?", "Is anything still missing?"], ["B", "Nein. Also: Sonntag um neun am Bahnhof.", "No. So: Sunday at nine at the station."], ["A", "Genau, so machen wir es.", "Exactly, that’s what we’ll do."]],
    variations: ["Plan a birthday picnic", "The budget is only 100 shekels", "Weather forces a new plan"],
    challenge: "Complete a Goethe-style planning task in four minutes. Agree on what, when, where, transport, cost, and who does what.",
    checks: ["I made more than one suggestion", "I responded to my partner’s ideas", "We divided the practical jobs", "I summarized the final plan"],
    homework: "Choose any weekend activity and record both sides of a planning conversation. End by summarizing all six practical details."
  },
  {
    level: "A2.2", icon: "🌟", title: "Der Gesprächsparcours", topic: "A2 conversation workshop",
    intro: "Bring the course together in a sequence of short, realistic conversations with less support each round.",
    goals: ["handle familiar everyday exchanges", "talk about my life and experiences", "plan something and repair misunderstandings"],
    phrases: [["Lass mich kurz überlegen.", "Let me think for a moment."], ["Wie meinst du das genau?", "What exactly do you mean?"], ["Kannst du ein Beispiel geben?", "Can you give an example?"], ["Ich glaube, ich habe dich falsch verstanden.", "I think I misunderstood you."], ["Was ich sagen wollte, ist …", "What I wanted to say is …"], ["Bei mir ist das ähnlich.", "It’s similar for me."], ["Und was denkst du darüber?", "And what do you think about it?"], ["Also, wir haben Folgendes geplant: …", "So, we’ve planned the following: …"], ["Sind wir uns einig?", "Do we agree?"], ["Das Gespräch hat Spaß gemacht.", "I enjoyed the conversation."]],
    coach: "Speech focus: fluency is not speed. Pause, use a repair phrase, and continue; staying in the conversation is the goal.",
    dialogueTitle: "Planning after sharing news",
    dialogue: [["A", "Wie war deine Woche?", "How was your week?"], ["B", "Ziemlich gut. Ich habe viel gearbeitet, aber gestern war ich am Meer.", "Quite good. I worked a lot, but yesterday I was at the sea."], ["A", "Das klingt schön. Wollen wir am Wochenende auch etwas draußen machen?", "That sounds nice. Shall we also do something outdoors at the weekend?"], ["B", "Gern. Wie wäre es mit einem Picknick?", "Gladly. How about a picnic?"], ["A", "Gute Idee, aber am Samstag soll es regnen.", "Good idea, but it’s supposed to rain on Saturday."], ["B", "Dann treffen wir uns am Sonntag. Ich kümmere mich um das Essen.", "Then we’ll meet on Sunday. I’ll take care of the food."], ["A", "Perfekt. Ich bringe Getränke mit. Wo treffen wir uns?", "Perfect. I’ll bring drinks. Where shall we meet?"], ["B", "Um elf am Parkeingang. Sind wir uns einig?", "At eleven at the park entrance. Do we agree?"], ["A", "Ja, so machen wir es.", "Yes, that’s what we’ll do."]],
    variations: ["Add a café problem", "Tell a past travel story first", "Change the plan after a misunderstanding"],
    challenge: "Complete three stations: a two-minute personal interview, a two-minute everyday problem, and a four-minute plan together. Use German to repair every gap.",
    checks: ["I answered and asked questions", "I told a connected past story", "I solved an everyday problem", "I planned together and repaired gaps"],
    homework: "Record a final two-minute voice note about what you can now do in German, your best class moment, and your next speaking goal."
  }
];

const grammarTopics = [
  ["sein, heißen und Präsensendungen", "Most present-tense verbs use *-e* with *ich*, *-st* with *du*, *-t* with *er/sie/es* and *ihr*, and *-en* with *wir*, *sie* and *Sie*. *sein* is irregular; *heißen* follows the regular pattern but *du heißt* loses the extra s sound.", [
    ["Ich bin Noa. Du bist Tim.", "I am Noa. You are Tim."], ["Ich lerne Deutsch. Du lernst Deutsch.", "I learn German. You learn German."], ["Er lernt Deutsch. Wir lernen Deutsch.", "He learns German. We learn German."], ["Wie heißt du?", "What is your name?"]
  ]],
  ["nicht, kein und höfliche Bitten", "Use *nicht* to negate a verb, adjective, or whole idea. Use *kein* before a noun that would otherwise have *ein/eine*. Add *bitte* to make a short request polite.", [
    ["Ich verstehe nicht.", "I don’t understand."], ["Ich habe kein Wörterbuch.", "I don’t have a dictionary."], ["Noch einmal, bitte.", "Once again, please."], ["Können Sie das wiederholen?", "Can you repeat that?"]
  ]],
  ["W-Fragen und man", "In a W-question, the question word comes first and the conjugated verb second. *man* uses the *er/sie/es* verb form.", [
    ["Wie schreibt man das?", "How do you write that?"], ["Wie alt bist du?", "How old are you?"], ["Wo wohnst du?", "Where do you live?"]
  ]],
  ["wo, woher, aus und in", "Use *woher* with *aus* for origin, and *wo* with *in* for the place where someone lives.", [
    ["Woher kommst du?", "Where are you from?"], ["Ich komme aus Israel.", "I come from Israel."], ["Ich wohne in Haifa.", "I live in Haifa."]
  ]],
  ["mein, meine, er und sie", "A case shows the job of a noun. Here the person after *ist* is nominative: *mein Bruder, meine Schwester*. In the accusative, masculine *mein* changes to *meinen*: *Ich sehe meinen Bruder*.", [
    ["Er ist mein Bruder.", "He is my brother."], ["Sie ist meine Schwester.", "She is my sister."], ["Ich sehe meinen Bruder.", "I see my brother."]
  ]],
  ["trennbare Verben", "With a separable verb, the conjugated stem stays in second position and the prefix moves to the end.", [
    ["Ich stehe um sieben Uhr auf.", "I get up at seven."], ["Dann kaufe ich ein.", "Then I go shopping."], ["Wann fängst du an?", "When do you start?"]
  ]],
  ["gern, lieber und nicht gern", "Place *gern* after the verb to say you enjoy something. *lieber* compares two preferences; *nicht gern* expresses dislike.", [
    ["Ich esse gern Brot.", "I like eating bread."], ["Ich trinke lieber Tee.", "I prefer drinking tea."], ["Ich koche nicht gern.", "I don’t like cooking."]
  ]],
  ["wo und der formelle Imperativ", "Use *wo ist …?* to ask for a place. In a formal command, put the verb first and *Sie* directly after it.", [
    ["Wo ist der Supermarkt?", "Where is the supermarket?"], ["Gehen Sie geradeaus.", "Go straight ahead."], ["Biegen Sie links ab.", "Turn left."]
  ]],
  ["Ort: in, auf und neben", "Ask *Wo?* for a fixed location and use the dative: *der* becomes *dem*, and *die* becomes *der*. Ask *Wohin?* for movement to a destination and use the accusative.", [
    ["Der Tisch steht in der Küche.", "The table is in the kitchen."], ["Das Buch liegt auf dem Tisch.", "The book is on the table."], ["Der Stuhl steht neben dem Fenster.", "The chair is beside the window."]
  ]],
  ["das unpersönliche es und werden", "German weather expressions use *es*: *es ist* plus an adjective, or *es* with a weather verb. *werden* describes a change: *Es wird warm* means that it is becoming warm.", [
    ["Es ist sonnig und warm.", "It is sunny and warm."], ["Es regnet.", "It is raining."], ["Es schneit heute.", "It is snowing today."], ["Morgen wird es wärmer.", "Tomorrow it will become warmer."]
  ]],
  ["Akkusativ und Plural", "The nominative names who acts; the accusative names the direct object. After *brauchen*, masculine *ein* becomes *einen*, while feminine *eine* and neuter *ein* stay unchanged. Plural nouns have no *ein*; use the plural article *die*, a possessive, a number, or no article.", [
    ["Ich brauche einen Apfel.", "I need an apple."], ["Ich brauche eine Flasche Wasser.", "I need a bottle of water."], ["Ich brauche ein Kilo Kartoffeln.", "I need a kilo of potatoes."], ["Ich kaufe die Äpfel.", "I am buying the apples."]
  ]],
  ["möchten und nach", "*möchten* is a polite modal verb: conjugate it in position two and place another verb at the end when needed. *nach* always takes the dative, though cities and most countries show no article ending.", [
    ["Ich möchte eine Fahrkarte.", "I would like a ticket."], ["Eine Fahrkarte nach Berlin, bitte.", "A ticket to Berlin, please."], ["Wann möchten Sie fahren?", "When would you like to travel?"]
  ]],
  ["Datum mit am", "Use *am* plus an ordinal date. Most dates 1–19 end in *-ten*; dates from 20 onward end in *-sten*.", [
    ["Mein Geburtstag ist am dritten Mai.", "My birthday is on the third of May."], ["Wir treffen uns am zwölften August.", "We are meeting on the twelfth of August."], ["Die Party ist am einundzwanzigsten Juni.", "The party is on the twenty-first of June."]
  ]],
  ["Verbposition im Hauptsatz", "The conjugated verb stays in second position. *und* and *aber* keep normal order; if *dann* comes first, the verb follows it.", [
    ["Ich wohne in Haifa und ich lerne Deutsch.", "I live in Haifa and I learn German."], ["Ich koche gern, aber ich backe nicht gern.", "I like cooking, but I don’t like baking."], ["Dann fahre ich nach Hause.", "Then I travel home."]
  ]],
  ["kennen, wissen und Zeitangaben", "Use *kennen* for being familiar with a person, place, or thing. Use *wissen* for knowing a fact, often followed by a W-clause. A time expression may come first, but the conjugated verb remains second.", [
    ["Kennst du Haifa?", "Do you know Haifa?"], ["Ich kenne die Stadt gut.", "I know the city well."], ["Weißt du, wo das Café ist?", "Do you know where the café is?"], ["Im Moment arbeite ich viel.", "At the moment I work a lot."]
  ]],
  ["Häufigkeitswörter", "Words such as *normalerweise, oft, manchmal* and *nie* usually sit near the conjugated verb. When one comes first, the verb remains second.", [
    ["Normalerweise stehe ich um sieben auf.", "I normally get up at seven."], ["Ich koche oft am Abend.", "I often cook in the evening."], ["Am Sonntag arbeite ich nie.", "I never work on Sunday."]
  ]],
  ["Modalverben und Satzklammer", "In a statement, the conjugated modal verb goes in second position. In a yes/no question, it goes first. The other verb stays as an infinitive at the end.", [
    ["Wollen wir zusammen kochen?", "Shall we cook together?"], ["Ich kann am Samstag kommen.", "I can come on Saturday."], ["Möchtest du ins Kino gehen?", "Would you like to go to the cinema?"]
  ]],
  ["formelles Sie, am und um", "Formal *Sie* is capitalized and takes the plural verb form. *Ihnen* is its dative form, used here because *passen* takes the dative: the person the time suits. Use *am* for days and *um* for clock times.", [
    ["Wann passt es Ihnen?", "When suits you?"], ["Geht es am Dienstag?", "Does Tuesday work?"], ["Der Termin ist um zehn Uhr.", "The appointment is at ten o’clock."]
  ]],
  ["ich hätte gern", "Use *ich hätte gern* as a polite fixed phrase when ordering. The ordered item is the direct object, so it takes the accusative: *ein Kaffee* becomes *einen Kaffee*.", [
    ["Ich hätte gern einen Kaffee.", "I would like a coffee."], ["Für mich bitte die Suppe.", "The soup for me, please."], ["Wir hätten gern die Rechnung.", "We would like the bill."]
  ]],
  ["Akkusativpronomen und dürfen", "A direct object can be replaced by an accusative pronoun: *ihn* for masculine, *sie* for feminine, *es* for neuter, and *sie* for plural. *dürfen* asks permission; the modal comes first in a yes/no question and second in a statement, and the other verb goes to the end.", [
    ["Die Jacke? Ich probiere sie an.", "The jacket? I’ll try it on."], ["Der Pullover? Ich nehme ihn.", "The sweater? I’ll take it."], ["Das Hemd? Ich kaufe es.", "The shirt? I’ll buy it."], ["Darf ich sie anprobieren?", "May I try it on?"]
  ]],
  ["nicht …, sondern … und trennbare Verben", "Use *nicht …, sondern …* to correct information: the part with *nicht* is wrong, the part after *sondern* is right. Messages are full of separable verbs: in a sentence or request the prefix goes to the end (*Rufen Sie mich zurück. Ich hole dich ab.*).", [
    ["Der Kurs ist nicht heute, sondern morgen.", "The class isn’t today but tomorrow."], ["Rufen Sie mich bitte zurück.", "Please call me back."], ["Ich hole dich um acht ab.", "I’ll pick you up at eight."], ["Der Zug fährt nicht von Gleis 3, sondern von Gleis 5.", "The train doesn’t leave from platform 3 but from platform 5."]
  ]],
  ["dürfen, müssen und man", "With *man* (one, people in general) the verb takes the *er/sie/es* form: *man darf, man muss, man kann*. The modal verb is in position two and the main verb goes to the end. *Nicht dürfen* means it is forbidden; *nicht müssen* means it is not necessary.", [
    ["Hier darf man nicht rauchen.", "You may not smoke here."], ["Man muss vorher anrufen.", "You have to call beforehand."], ["Am Sonntag muss man nicht arbeiten.", "On Sunday you don’t have to work."], ["Darf man hier fotografieren?", "Can you take photos here?"]
  ]],
  ["du oder Sie: dein und Ihr", "Use *du* with friends and family, and *Sie* with offices, strangers and people you don’t know well. Stay with one form: *du* goes with *dein, dir* and *dich*; *Sie* goes with *Ihr* and *Ihnen*, always with a capital letter. *denn* (because) doesn’t change the word order: *…, denn ich bin krank.*", [
    ["Kannst du mir helfen? Danke für deine Hilfe!", "Can you help me? Thanks for your help!"], ["Können Sie mir helfen? Danke für Ihre Hilfe!", "Could you help me? Thank you for your help!"], ["Ich komme nicht, denn ich muss arbeiten.", "I’m not coming because I have to work."], ["Wie ist Ihr Familienname?", "What is your surname?"]
  ]],
  ["Fragen und Bitten", "In a W-question the W-word comes first and the verb second (*Wo wohnst du?*). In a yes/no question the verb comes first (*Wohnst du in Berlin?*). A request uses the imperative (*Gib mir bitte …*) or *können* with *bitte* (*Kannst du / Können Sie mir bitte … geben?*). *Hast du einen Kuli?* only hints at a request. To ask clearly, use *geben*.", [
    ["Wann stehst du am Sonntag auf?", "When do you get up on Sunday?"], ["Trinkst du gern Kaffee?", "Do you like drinking coffee?"], ["Gib mir bitte den Schlüssel.", "Please give me the key."], ["Können Sie mir bitte ein Taxi rufen?", "Could you please call me a taxi?"]
  ]],
  ["mit und zu mit Dativ", "The dative often marks a recipient or follows a fixed preposition. *mit* and *zu* always require it: *der/das* become *dem* and *die* becomes *der*. Common contractions are *zum* and *zur*.", [
    ["Ich fahre mit dem Bus.", "I travel by bus."], ["Wie komme ich zum Bahnhof?", "How do I get to the station?"], ["Gehen Sie zur Haltestelle.", "Go to the bus stop."]
  ]],
  ["Wechselpräpositionen: wo oder wohin?", "With *in, auf, an, neben, über, unter, vor, hinter* and *zwischen*, use dative for location (*Wo?*) and accusative for movement toward a destination (*Wohin?*).", [
    ["Ich wohne in einer kleinen Wohnung.", "I live in a small apartment."], ["Ich gehe in eine kleine Wohnung.", "I go into a small apartment."], ["Das Café ist neben dem Park.", "The café is beside the park."]
  ]],
  ["wehtun, seit und Dativpronomen", "With *wehtun*, the painful body part is the subject and the person feeling it is dative: *mir, dir, ihm, ihr, uns, euch, ihnen/Ihnen*. *seit* always takes the dative and German uses the present tense for something that is still continuing.", [
    ["Mir tut der Hals weh.", "My throat hurts."], ["Meine Augen tun mir weh.", "My eyes hurt."], ["Was fehlt Ihnen?", "What is wrong with you?"], ["Seit gestern habe ich Kopfschmerzen.", "I have had a headache since yesterday."]
  ]],
  ["Perfekt und Modalverben in der Vergangenheit", "Use *haben* for most past actions and *sein* for movement or change; the participle goes at the end. In conversation, *sein*, *haben* and the modal verbs usually take the simple past instead: *war, hatte, konnte, musste, wollte*.", [
    ["Ich habe Freunde getroffen.", "I met friends."], ["Ich bin nach Jerusalem gefahren.", "I went to Jerusalem."], ["Ich musste am Samstag arbeiten.", "I had to work on Saturday."], ["Was hast du gemacht?", "What did you do?"]
  ]],
  ["höfliche Wünsche im Hotel", "Use *ich hätte gern* or *könnte ich …?* for polite requests. The preposition *für* always requires the accusative; with masculine nouns *der* becomes *den* and *ein* becomes *einen*.", [
    ["Ich hätte gern ein ruhiges Zimmer.", "I would like a quiet room."], ["Könnte ich ein anderes Zimmer bekommen?", "Could I get another room?"], ["Ich habe für drei Nächte reserviert.", "I booked for three nights."]
  ]],
  ["Gründe mit weil, denn und da", "*weil* and *da* introduce a subordinate clause and send the conjugated verb to the end. *denn* also means because but begins a normal main clause, so its verb stays in position two.", [
    ["Ich lerne Deutsch, weil ich in Berlin arbeiten möchte.", "I learn German because I want to work in Berlin."], ["Die Arbeit gefällt mir, denn sie ist interessant.", "I like the job because it is interesting."], ["Da ich früh anfange, stehe ich um sechs auf.", "Since I start early, I get up at six."], ["Warum lernst du Deutsch?", "Why are you learning German?"]
  ]],
  ["Nachrichten mit dass", "Use *dass* to report a message or thought. The conjugated verb moves to the end of the *dass*-clause.", [
    ["Sagen Sie ihr bitte, dass ich angerufen habe.", "Please tell her that I called."], ["Ich sage ihm, dass der Termin ausfällt.", "I tell him that the appointment is cancelled."], ["Sie weiß, dass ich später komme.", "She knows that I am coming later."]
  ]],
  ["sollen, mitbringen und helfen", "Use *sollen* to ask what is expected. With a modal verb, *mitbringen* stays together at the end. *helfen* takes a dative person, which is why *du* becomes *dir*.", [
    ["Was soll ich mitbringen?", "What should I bring?"], ["Du kannst einen Salat mitbringen.", "You can bring a salad."], ["Soll ich dir helfen?", "Should I help you?"]
  ]],
  ["Komparativ und Adjektivendungen", "Add *-er* for many comparatives and use *als* for differences; use *so … wie* for equality. Before a noun, an adjective takes an ending that reflects article, gender, and case—learn useful chunks such as *ein gutes Hotel* and *einen günstigeren Flug*.", [
    ["Das Hotel ist günstiger als das andere.", "The hotel is cheaper than the other one."], ["Ich nehme den günstigeren Flug.", "I will take the cheaper flight."], ["Das ist ein gutes Hotel.", "That is a good hotel."], ["Beide sind gleich weit entfernt.", "Both are equally far away."]
  ]],
  ["Meinungen mit dass", "After *ich denke* or *ich glaube*, *dass* introduces the opinion as a subordinate clause and sends its verb to the end.", [
    ["Ich denke, dass das eine gute Idee ist.", "I think that this is a good idea."], ["Ich glaube, dass der Kurs hilfreich ist.", "I believe that the course is helpful."], ["Ich finde es gut, weil es praktisch ist.", "I like it because it is practical."]
  ]],
  ["Vorschläge machen", "Use *wie wäre es mit* plus dative, *wir könnten* plus infinitive, or *lass uns* plus infinitive. After *mit*, *ein Ausflug* becomes *einem Ausflug*.", [
    ["Wie wäre es mit einem Ausflug?", "How about an excursion?"], ["Wir könnten am Sonntag fahren.", "We could travel on Sunday."], ["Lass uns den Zug nehmen.", "Let’s take the train."]
  ]],
  ["Sätze reparieren und verbinden", "Keep the verb second in a main clause and at the end after *dass*. Repair phrases let you restart without abandoning the sentence.", [
    ["Ich glaube, ich habe dich falsch verstanden.", "I think I misunderstood you."], ["Was ich sagen wollte, ist: Sonntag passt besser.", "What I wanted to say is: Sunday works better."], ["Ich denke, dass wir uns um elf treffen.", "I think that we are meeting at eleven."]
  ]]
];

const pronunciationTopics = [
  "Keep the <i>h</i> audible in <i>Hallo</i> and <i>heiße</i>. In <i>heiße</i>, <i>ei</i> sounds like English ‘eye’, and <i>ß</i> is a sharp s.",
  "The <i>ch</i> in <i>ich</i> and <i>nicht</i> is a soft hiss—not k or English sh. Stress the second syllable in <i>verSTEHen</i>.",
  "Use German letter names when spelling: E = <i>eh</i>, I = <i>ee</i>, J = <i>jot</i>, V = <i>fau</i>, W = <i>weh</i>, Z = <i>tsett</i>.",
  "German <i>w</i> sounds like English v in <i>wo</i> and <i>wohnen</i>. At the start of a word, <i>sp</i> sounds like shp in <i>Sprachen</i>.",
  "<i>sch</i> sounds like English sh. Start <i>Schwester</i> with one smooth shv sound and keep the first syllable stressed.",
  "Stress the prefix of a separable verb: <i>AUFstehen</i>, <i>EINkaufen</i>. When it moves to the sentence end, it keeps that stress.",
  "Hear the short vowel in <i>essen</i> and the long vowel in <i>Käse</i>. Length changes the rhythm, so do not rush the long vowel.",
  "At the start of a word, <i>st</i> sounds like sht and <i>sp</i> like shp: <i>Straße</i>, <i>sprechen</i>. German <i>z</i> starts with ts.",
  "Round the lips for <i>ü</i> and <i>ö</i>: <i>Küche</i>, <i>Tür</i>, <i>Möbel</i>. Keep the tongue forward as for ee/e.",
  "German <i>w</i> sounds like v in <i>Wetter</i>; <i>v</i> often sounds like f in <i>viel</i>. Keep both sounds distinct.",
  "In <i>Äpfel</i>, <i>ä</i> sounds like a short e. In <i>Brötchen</i>, round the <i>ö</i> and use the soft ch sound in <i>-chen</i>.",
  "German <i>z</i> sounds like ts in <i>Zug</i> and <i>Zeit</i>. In <i>drei</i>, <i>ei</i> sounds like English ‘eye’.",
  "German <i>z</i> begins with ts in <i>zwölf</i>. A final <i>g</i> is devoiced, so <i>Tag</i> ends with a k sound.",
  "Stress the information words and keep connectors light: <i>Ich WOHNE in Haifa, aber ich ARBEITE in Tel Aviv.</i>",
  "<i>ie</i> is a long ee sound in <i>wieder</i>. In long phrases such as <i>Schön, dich wiederzusehen</i>, stress the meaningful word rather than every syllable.",
  "Final <i>-e</i> and <i>-en</i> are usually weak: <i>arbeite</i>, <i>machen</i>. Stress the time or frequency word instead.",
  "Let a yes/no invitation rise gently—<i>Hast du Zeit?</i>—and let a firm agreement fall—<i>Abgemacht.</i>",
  "Keep similar numbers distinct: fünfzehn and fünfzig both start with the stress on fünf, so make the ending clear: -zehn or -zig. Say dates and times in small groups and pause before repeating them.",
  "Keep the first vowel short in <i>hätte</i>. In the fixed phrase <i>Ich hätte gern ...</i>, stress the item you are ordering.",
  "Round the long <i>ö</i> in <i>Größe</i>; <i>ß</i> is a sharp s. In <i>diese</i>, <i>ie</i> is a long ee sound.",
  "Stress the corrected word after <i>sondern</i>: <i>nicht um NEUN, sondern um HALB zehn</i>. In <i>zurück</i>, keep the <i>ü</i> rounded and the <i>r</i> light.",
  "Say <i>Öffnungszeiten</i> in three chunks: <i>Öff-nungs-zeiten</i>, with a short, rounded <i>ö</i>. In <i>geschlossen</i>, <i>ss</i> is a sharp s and the <i>o</i> is short.",
  "In <i>geehrte</i>, say both parts: <i>ge-EHR-te</i>. In <i>freundlichen</i>, <i>eu</i> sounds like English ‘oy’ and <i>ch</i> is the soft hiss from <i>ich</i>.",
  "Let your voice go down at the end of a W-question (<i>Wo wohnst du?</i> ↘) and up at the end of a yes/no question (<i>Wohnst du hier?</i> ↗). Say <i>bitte</i> with a short, clear <i>i</i>.",
  "German <i>z</i> sounds like ts in <i>zum</i>, initial <i>st</i> like sht in <i>Straße</i>, and <i>au</i> like ow in <i>Haus</i>.",
  "In <i>Wohnung</i>, <i>w</i> sounds like v, <i>h</i> lengthens the o, and <i>ng</i> is one nasal sound rather than n + g.",
  "Use sh in <i>Schmerzen</i>, ts for <i>z</i>, and rounded <i>ö</i> in <i>Körper</i>. Stress the body part that carries the key information.",
  "The participle prefix <i>ge-</i> is usually unstressed: geMACHT, geFAHren. Land clearly on the participle at the sentence end.",
  "German <i>z</i> sounds like ts in <i>Zimmer</i>. Verbs ending in <i>-ieren</i> stress the final stem and take no <i>ge-</i>: reserVIERT.",
  "Compound nouns usually stress the first part: <i>ARbeitsplatz</i>. The ending <i>-lich</i> uses the soft ch sound.",
  "Without gestures, slow down names and numbers. Keep the soft ch in <i>ich/nicht</i> and leave a short pause between number groups.",
  "Separable verbs stress their prefix: <i>MITbringen</i>, <i>EINladen</i>. In modal sentences, give the final infinitive enough space.",
  "Round the umlauts in <i>größer</i> and <i>günstiger</i>. Say the comparative ending <i>-er</i> lightly but clearly.",
  "Use contrastive stress for polite disagreement: <i>Ich finde DIESE Idee besser.</i> A calm falling melody keeps the response friendly.",
  "Let suggestions rise slightly and final decisions fall. Speak in chunks: idea → reaction → detail → confirmation.",
  "Pause after a repair phrase, then restart with the key information: <i>Was ich sagen wollte, ist ... SONNTAG passt besser.</i>"
];

const reviewPrompts = {
  3: "Rückblick 1–4: greet each other, exchange and spell names, ask for help once, then talk about country, city, and languages.",
  7: "Rückblick 5–8: introduce one person, compare daily routines and food preferences, then ask for and give a short route.",
  11: "Rückblick 9–12: describe a room and today’s weather, buy three groceries, then ask for a train ticket and confirm the details.",
  15: "Rückblick 13–16: discuss a birthday, give a connected A1 introduction, share one update, and compare two routines.",
  19: "Rückblick 17–20: make an invitation, arrange an appointment, order at a café, and choose between two items of clothing.",
  23: "Rückblick 21–24: leave a message with one change and a number, read a sign aloud and explain a rule, dictate a short formal message, then play one round of questions and requests.",
  27: "Rückblick 25–28: explain a route, describe a home, report a symptom, and tell a short weekend story in the past.",
  31: "Rückblick 29–32: solve a hotel problem, discuss work, leave a phone message, and respond to an invitation.",
  35: "Rückblick 33–36: compare options, give and support an opinion, make a complete plan, and repair one misunderstanding."
};

const uniqueEntries = items => [...new Map(items.map(([de, en]) => [de, [de, en]])).values()];
const revisionGrammar = [
  ["Verb auf Position 2", "Im Hauptsatz steht das konjugierte Verb an zweiter Stelle. Beginnt der Satz mit Zeit oder Ort, kommt das Subjekt danach.", "In a main clause, the conjugated verb is in position two. If time or place comes first, the subject follows the verb.", "Heute lerne ich Deutsch."],
  ["Fragen", "Bei W-Fragen steht das Fragewort zuerst und das Verb an zweiter Stelle. Bei Ja/Nein-Fragen steht das Verb zuerst.", "In W-questions, the question word comes first and the verb second. In yes/no questions, the verb comes first.", "Wann kommst du? / Kommst du heute?"],
  ["Akkusativ", "Das direkte Objekt steht im Akkusativ. Nur maskuline Artikel ändern sich sichtbar: der → den, ein → einen, mein → meinen.", "The direct object takes the accusative. Only masculine articles visibly change: der to den, ein to einen, and mein to meinen.", "Ich kaufe einen Tee. Ich sehe den Mann."],
  ["Dativ nach Präpositionen", "mit, nach, aus, bei, von und zu stehen mit dem Dativ. Lerne die Verbindung als festen Ausdruck.", "Mit, nach, aus, bei, von, and zu take the dative. Learn each preposition together with its phrase.", "Ich fahre mit dem Bus. Ich komme aus der Stadt."],
  ["Wo oder wohin?", "Bei einem festen Ort steht nach in, an, auf, neben usw. der Dativ. Bei Bewegung zu einem Ziel steht der Akkusativ.", "For a fixed location after in, an, auf, neben, and similar prepositions, use the dative. For movement toward a destination, use the accusative.", "Ich bin in der Küche. Ich gehe in die Küche."],
  ["Modalverben", "Das konjugierte Modalverb steht auf Position 2, in Ja/Nein-Fragen auf Position 1. Das zweite Verb steht im Infinitiv am Satzende.", "The conjugated modal verb is in position two, or first in yes/no questions. The second verb stays in the infinitive at the end.", "Ich muss heute arbeiten. Kannst du mir helfen?"],
  ["Trennbare Verben", "Im Hauptsatz steht das Präfix am Ende. Mit einem Modalverb bleibt das Verb zusammen.", "In a main clause, the separable prefix moves to the end. With a modal verb, the verb stays together.", "Ich stehe um sieben auf. Ich muss früh aufstehen."],
  ["Perfekt", "Wenn man über die Vergangenheit spricht, benutzt man meistens haben oder sein + Partizip II. „Sein“ steht oft bei Bewegung oder Veränderung.", "To talk about the past in conversation, use haben or sein plus the past participle. sein is common with movement or change.", "Ich habe gearbeitet. Ich bin nach Berlin gefahren."],
  ["weil und dass", "Nach weil und dass steht das konjugierte Verb am Ende des Nebensatzes.", "After weil and dass, the conjugated verb moves to the end of the subordinate clause.", "Ich lerne, weil ich die Prüfung bestehen möchte."],
  ["nicht und kein", "nicht verneint ein Verb, Adjektiv oder eine Information. kein steht vor einem Nomen ohne bestimmten Artikel.", "Use nicht to negate a verb, adjective, or idea. Use kein before a noun that would otherwise have ein, eine or no article.", "Ich komme heute nicht. Ich habe kein Auto."],
  ["Adjektive vergleichen", "Für einen Unterschied nutzt man Komparativ + als. Für Gleichheit nutzt man so ... wie.", "Use the comparative plus als for a difference. Use so ... wie for equality.", "Der Zug ist schneller als der Bus. Beide sind so teuer wie ein Taxi."],
  ["Höflich sprechen", "Bei Bitten und Wünschen helfen „bitte“, „ich hätte gern“, „Könnte ich …?“ und „Würden Sie …?“.", "Use bitte, ich hätte gern, könnte ich ...?, and würden Sie ...? to make requests and wishes polite.", "Ich hätte gern einen Kaffee. Könnten Sie das wiederholen?"]
];
const usefulWordGroups = [
  ["Menschen & Pronomen", [["ich","I"],["du","you"],["er","he"],["sie","she / they"],["es","it"],["wir","we"],["ihr","you all"],["Sie","you formal"],["man","one / people"],["jemand","someone"]]],
  ["Fragewörter", [["wer","who"],["was","what"],["wo","where"],["woher","where from"],["wohin","where to"],["wann","when"],["wie","how"],["warum","why"],["welcher","which"],["wie viel","how much (how many = wie viele)"]]],
  ["Kernverben 1", [["sein","to be"],["haben","to have"],["werden","to become"],["machen","to do / make"],["gehen","to go"],["kommen","to come"],["wohnen","to live"],["arbeiten","to work"],["lernen","to learn"],["sprechen","to speak"]]],
  ["Kernverben 2", [["heißen","to be called"],["sagen","to say"],["fragen","to ask"],["antworten","to answer"],["verstehen","to understand"],["wissen","to know a fact"],["kennen","to know / be familiar"],["finden","to find / think"],["brauchen","to need"],["geben","to give"]]],
  ["Alltagsverben", [["essen","to eat"],["trinken","to drink"],["kaufen","to buy"],["bezahlen","to pay"],["nehmen","to take"],["bringen","to bring"],["öffnen","to open"],["helfen","to help"],["warten","to wait"],["suchen","to look for"]]],
  ["Bewegung & Reise", [["fahren","to travel / drive"],["fliegen","to fly"],["laufen","to walk / run"],["bleiben","to stay"],["einsteigen","to get on"],["aussteigen","to get off"],["umsteigen","to change transport"],["ankommen","to arrive"],["abfahren","to depart"],["reservieren","to reserve"]]],
  ["Modalverben", [["können","can / be able"],["müssen","must / have to"],["wollen","to want"],["möchten","would like"],["sollen","should / be supposed"],["dürfen","may / be allowed"],["mögen","to like"],["könnte","could"],["sollte","should"],["möglich","possible"]]],
  ["Zeit", [["heute","today"],["morgen","tomorrow"],["gestern","yesterday"],["jetzt","now"],["später","later"],["früh","early"],["spät","late"],["der Tag","day"],["die Woche","week"],["das Wochenende","weekend"]]],
  ["Zeitangaben", [["Montag","Monday"],["Dienstag","Tuesday"],["Mittwoch","Wednesday"],["Donnerstag","Thursday"],["Freitag","Friday"],["Samstag","Saturday"],["Sonntag","Sunday"],["die Uhr","clock, watch"],["die Stunde","hour"],["die Minute","minute"]]],
  ["Menschen & Beziehungen", [["der Mann","man"],["die Frau","woman"],["das Kind","child"],["die Familie","family"],["der Freund","male friend"],["die Freundin","female friend"],["die Eltern","parents"],["die Mutter","mother"],["der Vater","father"],["das Paar","couple"]]],
  ["Zuhause", [["das Haus","house"],["die Wohnung","apartment"],["das Zimmer","room"],["die Küche","kitchen"],["das Bad","bathroom"],["das Wohnzimmer","living room"],["das Schlafzimmer","bedroom"],["der Tisch","table"],["der Stuhl","chair"],["die Tür","door"]]],
  ["Essen & Trinken", [["das Brot","bread"],["das Brötchen","bread roll"],["der Käse","cheese"],["die Milch","milk"],["das Wasser","water"],["der Kaffee","coffee"],["der Tee","tea"],["der Apfel","apple"],["das Gemüse","vegetables"],["das Essen","food / meal"]]],
  ["Einkaufen", [["der Supermarkt","supermarket"],["das Geschäft","shop"],["der Preis","price"],["das Geld","money"],["die Karte","card"],["die Größe","size"],["die Farbe","colour"],["die Jacke","jacket"],["die Hose","trousers"],["die Rechnung","bill"]]],
  ["Orte & Verkehr", [["die Stadt","city"],["das Land","country"],["die Straße","street"],["der Bahnhof","station"],["die Haltestelle","stop"],["der Bus","bus"],["der Zug","train"],["das Auto","car"],["der Weg","way / path"],["der Park","park"]]],
  ["Gesundheit", [["der Arzt","doctor"],["die Ärztin","female doctor"],["der Kopf","head"],["der Hals","throat"],["der Bauch","stomach"],["der Rücken","back"],["der Schmerz","pain"],["das Fieber","fever"],["krank","ill"],["gesund","healthy"]]],
  ["Eigenschaften", [["gut","good"],["schlecht","bad"],["groß","big / tall"],["klein","small / short"],["neu","new"],["alt","old"],["schön","beautiful / nice"],["einfach","easy / simple"],["richtig","correct"],["falsch","wrong"]]],
  ["Gefühle & Meinungen", [["gern","gladly"],["lieber","preferably"],["sehr","very"],["auch","also"],["leider","unfortunately"],["wirklich","really"],["glauben","to believe"],["denken","to think"],["hoffen","to hope"],["gefallen","to please (Das gefällt mir. = I like it.)"]]],
  ["Verbindungen", [["und","and"],["aber","but"],["oder","or"],["denn","because"],["weil","because"],["dass","that"],["dann","then"],["danach","afterwards"],["zuerst","first"],["zum Schluss","finally"]]],
  ["Präpositionen", [["in","in"],["an","at / on"],["auf","on"],["mit","with / by"],["ohne","without"],["für","for"],["aus","from / out of"],["nach","to / after"],["bei","at / with"],["zu","to"]]],
  ["Prüfungswörter", [["die Frage","question"],["die Antwort","answer"],["das Beispiel","example"],["das Problem","problem"],["die Lösung","solution"],["der Termin","appointment"],["die Einladung","invitation"],["der Plan","plan"],["die Hilfe","help"],["die Prüfung","test / exam"]]]
];
const examChecklist = [
  "Ich kann mich vorstellen und mindestens drei Rückfragen stellen.",
  "Ich kann jemanden einladen und eine Einladung annehmen oder höflich ablehnen.",
  "Ich kann einen Termin, eine Bestellung oder eine Reiseinformation bestätigen.",
  "Ich kann über gestern sprechen und fünf Ereignisse verbinden.",
  "Ich kann um Wiederholung bitten und ein Missverständnis klären.",
  "Ich kann eine kurze Nachricht lesen und die wichtigsten Details finden.",
  "Ich kann ein Formular mit Name, Adresse, Datum und Telefonnummer ausfüllen.",
  "Ich kann eine kurze E-Mail mit Anrede, Bitte und Gruß schreiben."
];
const basicsGroups = [
  ["A", "W-Fragen", [
    ["Wer? — Wer ist das?", "Wer ist das?", "Who? — Who is that?"],
    ["Was? — Was machst du?", "Was machst du?", "What? — What are you doing?"],
    ["Wo? — Wo wohnst du?", "Wo wohnst du?", "Where? — Where do you live?"],
    ["Woher? — Woher kommst du?", "Woher kommst du?", "Where from? — Where are you from?"],
    ["Wohin? — Wohin gehst du?", "Wohin gehst du?", "Where to? — Where are you going?"],
    ["Wann? — Wann kommst du?", "Wann kommst du?", "When? — When are you coming?"],
    ["Wie? — Wie geht es dir?", "Wie geht es dir?", "How? — How are you?"],
    ["Warum? — Warum lernst du Deutsch?", "Warum lernst du Deutsch?", "Why? — Why are you learning German?"],
    ["Wieso? — Wieso bist du müde?", "Wieso bist du müde?", "Why? — Why are you tired?"],
    ["Wofür? — Wofür brauchst du das?", "Wofür brauchst du das?", "What for? — What do you need that for?"],
    ["Wem? — Wem gehört das Buch?", "Wem gehört das Buch?", "To whom? — Who does the book belong to?"],
    ["Wessen? — Wessen Buch ist das?", "Wessen Buch ist das?", "Whose? — Whose book is this?"],
    ["Wie viel? — Wie viel kostet das?", "Wie viel kostet das?", "How much? — How much does that cost?"]
  ]],
  ["B", "Personalpronomen", [
    ["ich — Nom ich · Akk mich · Dat mir · Gen meiner", "ich, mich, mir, meiner", "I — nominative I · accusative me · dative to me · genitive of me"],
    ["du — Nom du · Akk dich · Dat dir · Gen deiner", "du, dich, dir, deiner", "you — nominative you · accusative you · dative to you · genitive of you"],
    ["er — Nom er · Akk ihn · Dat ihm · Gen seiner", "er, ihn, ihm, seiner", "he — nominative he · accusative him · dative to him · genitive of him"],
    ["sie — Nom sie · Akk sie · Dat ihr · Gen ihrer", "sie, sie, ihr, ihrer", "she — nominative she · accusative her · dative to her · genitive of her"],
    ["es — Nom es · Akk es · Dat ihm · Gen seiner", "es, es, ihm, seiner", "it — nominative it · accusative it · dative to it · genitive of it"],
    ["wir — Nom wir · Akk uns · Dat uns · Gen unser", "wir, uns, uns, unser", "we — nominative we · accusative us · dative to us · genitive of us"],
    ["ihr — Nom ihr · Akk euch · Dat euch · Gen euer", "ihr, euch, euch, euer", "you all — nominative you · accusative you · dative to you · genitive of you"],
    ["sie (Plural) — Nom sie · Akk sie · Dat ihnen · Gen ihrer", "sie, sie, ihnen, ihrer", "they — nominative they · accusative them · dative to them · genitive of them"],
    ["Sie (formell) — Nom Sie · Akk Sie · Dat Ihnen · Gen Ihrer", "Sie, Sie, Ihnen, Ihrer", "formal you — nominative · accusative · dative · genitive"]
  ], "Pronouns change with their job in the sentence. The genitive forms are uncommon in everyday A1–A2 speech, but they complete the reference."],
  ["C", "sein · haben", [
    ["ich — Ich bin müde. Ich habe Zeit.", "Ich bin müde. Ich habe Zeit.", "I — I am tired. I have time."],
    ["du — Du bist hier. Du hast Zeit.", "Du bist hier. Du hast Zeit.", "you — You are here. You have time."],
    ["er — Er ist nett. Er hat Zeit.", "Er ist nett. Er hat Zeit.", "he — He is nice. He has time."],
    ["sie — Sie ist da. Sie hat Zeit.", "Sie ist da. Sie hat Zeit.", "she — She is there. She has time."],
    ["wir — Wir sind hier. Wir haben Zeit.", "Wir sind hier. Wir haben Zeit.", "we — We are here. We have time."],
    ["ihr — Ihr seid hier. Ihr habt Zeit.", "Ihr seid hier. Ihr habt Zeit.", "you all — You are here. You have time."],
    ["sie — Sie sind da. Sie haben Zeit.", "Sie sind da. Sie haben Zeit.", "they — They are there. They have time."],
    ["Sie — Sie sind hier. Sie haben Zeit.", "Sie sind hier. Sie haben Zeit.", "formal you — You are here. You have time."],
    ["Regelmäßiges Verb — ich lerne · du lernst · er lernt", "ich lerne, du lernst, er lernt", "regular verb — endings: -e, -st, -t"],
    ["Pluralformen — wir lernen · ihr lernt · sie lernen", "wir lernen, ihr lernt, sie lernen", "plural verb forms — endings: -en, -t, -en"]
  ], "The verb ending matches the subject. Most verbs follow the regular ending pattern; sein and haben are common exceptions worth learning as complete forms."],
  ["D", "der · die · das", [
    ["der Mann · ein Mann", "der Mann, ein Mann", "the man · a man"],
    ["die Frau · eine Frau", "die Frau, eine Frau", "the woman · a woman"],
    ["das Kind · ein Kind", "das Kind, ein Kind", "the child · a child"],
    ["der Tisch · ein Tisch", "der Tisch, ein Tisch", "the table · a table"],
    ["die Tür · eine Tür", "die Tür, eine Tür", "the door · a door"],
    ["das Buch · ein Buch", "das Buch, ein Buch", "the book · a book"],
    ["der Tag → die Tage — ein Tag · keine Tage", "der Tag, die Tage", "plural with -e — one day · no days"],
    ["die Stadt → die Städte — eine Stadt · meine Städte", "die Stadt, die Städte", "plural with umlaut + -e — a city · my cities"],
    ["das Kind → die Kinder — ein Kind · viele Kinder", "das Kind, die Kinder", "plural with -er — one child · many children"],
    ["das Buch → die Bücher — ein Buch · viele Bücher", "das Buch, die Bücher", "neuter plural with umlaut + -er — one book · many books"],
    ["das Baby → die Babys — ein Baby · viele Babys", "das Baby, die Babys", "loanword plural with -s — one baby · many babies"],
    ["Maskuline Endungen — -er · -ling · -ismus · -ig · -ich · -ist · -or", "der Lehrer, der Lehrling, der Optimismus", "masculine clues — useful patterns, not absolute rules"],
    ["Neutrale Endungen — -chen · -lein · -ment · -tum · -um · -o", "das Mädchen, das Instrument, das Museum", "neuter clues — useful patterns, not absolute rules"],
    ["Feminine Endungen — -ung · -heit · -keit · -schaft · -tät · -e", "die Wohnung, die Freiheit, die Universität", "feminine clues — useful patterns, not absolute rules"],
    ["Plural ohne ein — Kinder · keine Kinder · meine Kinder", "Kinder, keine Kinder, meine Kinder", "plural has no indefinite article"]
  ], "Every German noun has a gender. Learn the article together with the noun; the article later changes to show the noun’s case."],
  ["E", "Nominativ · Akkusativ · Dativ · Genitiv", [
    ["Nominativ · wer/was? — Der Mann kauft einen Apfel.", "Der Mann kauft einen Apfel.", "subject: who acts? — The man buys an apple."],
    ["Akkusativ · wen/was? — Der Mann kauft einen Apfel.", "Der Mann kauft einen Apfel.", "direct object: what is affected? — The man buys an apple."],
    ["Dativ · wem? — Ich helfe dem Mann.", "Ich helfe dem Mann.", "recipient or affected person: to whom? — I help the man."],
    ["Maskulin — der → den → dem → des", "der, den, dem, des", "masculine — nominative → accusative → dative → genitive"],
    ["Feminin — die → die → der → der", "die, die, der, der", "feminine — nominative → accusative → dative → genitive"],
    ["Neutrum — das → das → dem → des", "das, das, dem, des", "neuter — nominative → accusative → dative → genitive"],
    ["Plural — die → die → den (+n) → der", "die, die, den, der", "plural — nominative → accusative → dative → genitive"],
    ["Maskulin mit ein — ein → einen → einem → eines", "ein, einen, einem, eines", "masculine with a/an — nominative → accusative → dative → genitive"],
    ["Feminin mit eine — eine → eine → einer → einer", "eine, eine, einer, einer", "feminine with a/an — nominative → accusative → dative → genitive"],
    ["Neutrum mit ein — ein → ein → einem → eines", "ein, ein, einem, eines", "neuter with a/an — nominative → accusative → dative → genitive"],
    ["Possessiv im Plural — meine → meine → meinen", "meine, meine, meinen", "plural possessive — nominative → accusative → dative"]
  ], "A case tells you the job of a noun in the sentence. The subject is nominative, a direct object is usually accusative, and a recipient or the object of certain prepositions is dative."],
  ["F", "Präpositionen und Fälle", [
    ["Immer Akkusativ — für · ohne · durch · gegen · um", "für, ohne, durch, gegen, um", "always accusative"],
    ["Immer Dativ — aus · außer · bei · gegenüber · mit · nach · seit · von · zu", "aus, außer, bei, gegenüber, mit, nach, seit, von, zu", "always dative"],
    ["Meist Dativ — Ab nächstem Montag lerne ich jeden Tag.", "Ab nächstem Montag lerne ich jeden Tag.", "usually dative — Starting next Monday, I study every day."],
    ["Wechselpräpositionen — an · auf · hinter · in · neben · über · unter · vor · zwischen", "an, auf, hinter, in, neben, über, unter, vor, zwischen", "two-way: dative for location, accusative for destination"],
    ["Wo? · Dativ — Ich bin in der Stadt.", "Ich bin in der Stadt.", "location + dative — I am in the city."],
    ["Wohin? · Akkusativ — Ich fahre in die Stadt.", "Ich fahre in die Stadt.", "destination + accusative — I travel into the city."],
    ["Kurzformen — am · im · zum · zur", "am, im, zum, zur", "an dem · in dem · zu dem · zu der"],
    ["Verb + Akkusativ — Ich besuche meinen Bruder.", "Ich besuche meinen Bruder.", "Some verbs take an accusative object: I visit my brother."],
    ["Verb + Dativ — Ich helfe meinem Bruder.", "Ich helfe meinem Bruder.", "Some verbs take a dative object: I help my brother."]
  ], "A preposition often decides the case. Learn it as one chunk—mit + Dativ, für + Akkusativ. The nine two-way prepositions use dative for location and accusative for movement toward a destination."],
  ["G", "Satzbau", [
    ["Hauptsatz · Verb 2 — Heute lerne ich Deutsch.", "Heute lerne ich Deutsch.", "main clause: conjugated verb in position two"],
    ["W-Frage · W + Verb — Wann kommst du?", "Wann kommst du?", "W-question: question word, then verb"],
    ["Ja/Nein-Frage · Verb 1 — Kommst du heute?", "Kommst du heute?", "yes/no question: verb first"],
    ["Trennbares Verb — Ich stehe früh auf.", "Ich stehe früh auf.", "separable prefix goes to the end"],
    ["Modalverb — Ich muss heute arbeiten.", "Ich muss heute arbeiten.", "modal in position two, infinitive at the end"],
    ["Perfekt — Ich habe heute gearbeitet.", "Ich habe heute gearbeitet.", "helper in position two, participle at the end"],
    ["weil/dass — ..., weil ich heute arbeite.", "weil ich heute arbeite", "subordinate clause: conjugated verb at the end"],
    ["Zeit · Art · Ort — Ich fahre morgen mit dem Bus nach Berlin.", "Ich fahre morgen mit dem Bus nach Berlin.", "usual order: time, manner, place"]
  ], "German sentences use a bracket: the conjugated verb stays near the front, while an infinitive, prefix, or participle often closes the sentence. After weil or dass, the conjugated verb moves to the end."],
  ["H", "Verben und Zeitformen", [
    ["Präsens · jetzt — Ich lerne heute Deutsch.", "Ich lerne heute Deutsch.", "present — I am learning German today."],
    ["Präsens · Zukunft — Morgen fahre ich nach Berlin.", "Morgen fahre ich nach Berlin.", "present + time word can express the future"],
    ["Präsensendungen — ich -e · du -st · er/sie/es -t · wir/sie/Sie -en · ihr -t", "ich lerne, du lernst, er lernt, wir lernen, ihr lernt", "regular present endings"],
    ["Regelmäßiges Präteritum — ich/er/sie/es -te · du -test · wir/sie/Sie -ten · ihr -tet", "ich lernte, du lerntest, wir lernten, ihr lerntet", "regular simple-past endings"],
    ["Partizip II — ge- + Stamm + -t", "machen, gemacht; lernen, gelernt", "regular past participle formula"],
    ["Perfekt mit haben — Ich habe Deutsch gelernt.", "Ich habe Deutsch gelernt.", "spoken past for most verbs"],
    ["Perfekt mit sein — Ich bin nach Berlin gefahren.", "Ich bin nach Berlin gefahren.", "spoken past for movement or change"],
    ["Futur mit werden — Ich werde morgen arbeiten.", "Ich werde morgen arbeiten.", "future: conjugated werden + infinitive at the end"],
    ["werden — ich werde · du wirst · er/sie/es wird", "ich werde, du wirst, er wird", "future helper — singular forms"],
    ["werden — wir/sie/Sie werden · ihr werdet", "wir werden, ihr werdet, sie werden", "future helper — plural forms"],
    ["Konjunktiv II mit würden — Ich würde gern reisen.", "Ich würde gern reisen.", "conditional: conjugated würden + infinitive at the end"],
    ["würden — ich/er/sie/es würde · du würdest", "ich würde, du würdest, er würde", "conditional helper — singular forms"],
    ["würden — wir/sie/Sie würden · ihr würdet", "wir würden, ihr würdet, sie würden", "conditional helper — plural forms"],
    ["Präteritum von sein — Früher war ich in Berlin.", "Früher war ich in Berlin.", "simple past of sein"],
    ["Präteritum von haben — Ich hatte keine Zeit.", "Ich hatte keine Zeit.", "simple past of haben"],
    ["Modalverb im Präteritum — Ich musste arbeiten.", "Ich musste arbeiten.", "common spoken past with a modal verb"],
    ["Reflexives Verb — Wir treffen uns um acht.", "Wir treffen uns um acht.", "reflexive verb — We meet at eight."]
  ], "At A1–A2, use the present for now and planned future events, and the Perfekt for most spoken past events. war, hatte, konnte, musste and wollte are also common in conversation."],
  ["I", "Verneinen · verbinden · vergleichen", [
    ["nicht + Verb — Ich arbeite heute nicht.", "Ich arbeite heute nicht.", "not with a verb or whole idea"],
    ["kein + Nomen — Ich habe kein Auto.", "Ich habe kein Auto.", "no/not a before a noun"],
    ["und / aber — Ich koche, aber ich backe nicht.", "Ich koche, aber ich backe nicht.", "and/but keep normal main-clause order"],
    ["denn — Ich gehe, denn ich bin müde.", "Ich gehe, denn ich bin müde.", "because with normal main-clause order"],
    ["weil — Ich gehe, weil ich müde bin.", "Ich gehe, weil ich müde bin.", "because sends the verb to the end"],
    ["dass — Ich glaube, dass er heute kommt.", "Ich glaube, dass er heute kommt.", "that sends the verb to the end"],
    ["Komparativ + als — Berlin ist größer als Bonn.", "Berlin ist größer als Bonn.", "comparative + than for a difference"],
    ["so ... wie — Bonn ist nicht so groß wie Berlin.", "Bonn ist nicht so groß wie Berlin.", "as ... as for an equal comparison"],
    ["Adjektivendung — ein gutes Hotel · eine gute Idee", "ein gutes Hotel, eine gute Idee", "the adjective ending follows gender, case, and article"],
    ["Nach der/die/das · Maskulin — -e · -en · -en · -en", "der gute Mann, den guten Mann, dem guten Mann, des guten Mannes", "after the definite article: masculine nominative · accusative · dative · genitive"],
    ["Nach der/die/das · Neutrum — -e · -e · -en · -en", "das gute Kind, das gute Kind, dem guten Kind, des guten Kindes", "after the definite article: neuter nominative · accusative · dative · genitive"],
    ["Nach der/die/das · Feminin — -e · -e · -en · -en", "die gute Frau, die gute Frau, der guten Frau, der guten Frau", "after the definite article: feminine nominative · accusative · dative · genitive"],
    ["Nach der/die/das · Plural — -en · -en · -en · -en", "die guten Leute, die guten Leute, den guten Leuten, der guten Leute", "after the definite article: plural nominative · accusative · dative · genitive"],
    ["Nach ein/eine · Maskulin — -er · -en · -en · -en", "ein guter Mann, einen guten Mann, einem guten Mann, eines guten Mannes", "after the indefinite article: masculine nominative · accusative · dative · genitive"],
    ["Nach ein/eine · Neutrum — -es · -es · -en · -en", "ein gutes Kind, ein gutes Kind, einem guten Kind, eines guten Kindes", "after the indefinite article: neuter nominative · accusative · dative · genitive"],
    ["Nach ein/eine · Feminin — -e · -e · -en · -en", "eine gute Frau, eine gute Frau, einer guten Frau, einer guten Frau", "after the indefinite article: feminine nominative · accusative · dative · genitive"],
    ["Ohne Artikel · Maskulin — -er · -en · -em · -en", "guter Wein, guten Wein, gutem Wein, guten Weines", "without an article: masculine nominative · accusative · dative · genitive"],
    ["Ohne Artikel · Neutrum — -es · -es · -em · -en", "gutes Brot, gutes Brot, gutem Brot, guten Brotes", "without an article: neuter nominative · accusative · dative · genitive"],
    ["Ohne Artikel · Feminin — -e · -e · -er · -er", "gute Milch, gute Milch, guter Milch, guter Milch", "without an article: feminine nominative · accusative · dative · genitive"],
    ["Ohne Artikel · Plural — -e · -e · -en · -er", "gute Freunde, gute Freunde, guten Freunden, guter Freunde", "without an article: plural nominative · accusative · dative · genitive"]
  ], "These small words let an A2 speaker connect ideas instead of listing them. Learn adjective endings gradually in useful noun phrases rather than trying to memorize every table at once."],
  ["J", "Modalverben im Präsens", [
    ["ich / er / sie / es — will · soll · darf · kann · muss · mag", "ich will, soll, darf, kann, muss, mag", "want · should · may · can · must · like"],
    ["du — willst · sollst · darfst · kannst · musst · magst", "du willst, sollst, darfst, kannst, musst, magst", "you want · should · may · can · must · like"],
    ["wir / sie / Sie — wollen · sollen · dürfen · können · müssen · mögen", "wir wollen, sollen, dürfen, können, müssen, mögen", "we/they/formal you want · should · may · can · must · like"],
    ["ihr — wollt · sollt · dürft · könnt · müsst · mögt", "ihr wollt, sollt, dürft, könnt, müsst, mögt", "you all want · should · may · can · must · like"],
    ["können — Ich kann heute kommen.", "Ich kann heute kommen.", "can — I can come today."],
    ["müssen — Wir müssen jetzt gehen.", "Wir müssen jetzt gehen.", "must — We have to leave now."]
  ], "A modal verb is conjugated in position two. The other verb stays in the infinitive at the end of the sentence."]
];
const sentencePatterns = [
   { group: "Basic order", label: "Statement", sentence: "Heute lerne ich Deutsch.", translation: "Today I am learning German.", english: "In a main clause, the conjugated verb is in position 2. Another sentence element can come first.", tokens: [["Heute", "adverb", "Time"], ["lerne", "verb", "Verb · 2"], ["ich", "subject", "Subject"], ["Deutsch", "object", "Object"]] },
   { group: "Basic order", label: "W-question", sentence: "Wann kommst du?", translation: "When are you coming?", english: "In a W-question, the question word comes first, followed by the conjugated verb.", tokens: [["Wann", "connector", "Question word"], ["kommst", "verb", "Verb · 2"], ["du", "subject", "Subject"]] },
   { group: "Basic order", label: "Yes/no question", sentence: "Kommst du heute?", translation: "Are you coming today?", english: "In a yes/no question, the conjugated verb comes first.", tokens: [["Kommst", "verb", "Verb · 1"], ["du", "subject", "Subject"], ["heute", "adverb", "Time"]] },
   { group: "Verb patterns", label: "Modal verb", sentence: "Ich muss heute arbeiten.", translation: "I have to work today.", english: "The modal verb is in position 2. The infinitive moves to the end of the sentence.", tokens: [["Ich", "subject", "Subject"], ["muss", "verb", "Modal · 2"], ["heute", "adverb", "Time"], ["arbeiten", "verb", "Infinitive · End"]] },
   { group: "Verb patterns", label: "Separable verb", sentence: "Ich stehe früh auf.", translation: "I get up early.", english: "The conjugated verb stays in position 2, while the separable prefix moves to the end.", tokens: [["Ich", "subject", "Subject"], ["stehe", "verb", "Verb · 2"], ["früh", "adverb", "Time"], ["auf", "connector", "Prefix · End"]] },
   { group: "Verb patterns", label: "Perfect tense", sentence: "Ich habe Deutsch gelernt.", translation: "I learned German.", english: "The helper verb is in position 2, while the past participle moves to the end.", tokens: [["Ich", "subject", "Subject"], ["habe", "verb", "Helper · 2"], ["Deutsch", "object", "Object"], ["gelernt", "verb", "Participle · End"]] },
   { group: "Clauses", label: "weil clause", sentence: "..., weil ich heute arbeite.", translation: "..., because I am working today.", english: "After weil (because), the conjugated verb moves to the end of the subordinate clause.", tokens: [["weil", "connector", "Connector"], ["ich", "subject", "Subject"], ["heute", "adverb", "Time"], ["arbeite", "verb", "Verb · End"]] },
   { group: "Clauses", label: "dass clause", sentence: "Ich glaube, dass er heute kommt.", translation: "I think that he is coming today.", english: "After dass (that), the conjugated verb moves to the end of the subordinate clause.", tokens: [["Ich", "subject", "Subject"], ["glaube", "verb", "Verb · 2"], ["dass", "connector", "Connector"], ["er", "subject", "Subject"], ["heute", "adverb", "Time"], ["kommt", "verb", "Verb · End"]] },
   { group: "More patterns", label: "Time · manner · place", sentence: "Ich fahre morgen mit dem Bus nach Berlin.", translation: "I am travelling to Berlin by bus tomorrow.", english: "A common order is time, then manner, then place: when, how, where.", tokens: [["Ich", "subject", "Subject"], ["fahre", "verb", "Verb · 2"], ["morgen", "adverb", "Time"], ["mit dem Bus", "adverb", "Manner"], ["nach Berlin", "adverb", "Place"]] },
   { group: "More patterns", label: "Imperative", sentence: "Komm bitte herein!", translation: "Please come in!", english: "In a command, the verb usually comes first. Bitte makes the request more polite.", tokens: [["Komm", "verb", "Verb · 1"], ["bitte", "connector", "Politeness"], ["herein", "adverb", "Direction"]] },
   { group: "More patterns", label: "Dative + accusative", sentence: "Ich gebe dem Mann den Schlüssel.", translation: "I give the man the key.", english: "The dative object is the recipient. The accusative object is the thing being given.", tokens: [["Ich", "subject", "Subject"], ["gebe", "verb", "Verb · 2"], ["dem Mann", "object", "Dative · Recipient"], ["den Schlüssel", "object", "Accusative · Thing"]] },
   { group: "More patterns", label: "Reflexive verb", sentence: "Ich treffe mich um acht mit Anna.", translation: "I am meeting Anna at eight.", english: "A reflexive pronoun refers back to the subject. Here, mich belongs to the verb sich treffen, so English has no word for it.", tokens: [["Ich", "subject", "Subject"], ["treffe", "verb", "Verb · 2"], ["mich", "object", "Reflexive"], ["um acht", "adverb", "Time"], ["mit Anna", "adverb", "With whom"]] }
];
