/* One entry per lesson, in course order.
   Rows are [prompt, answer, explanation, distractors?, alternateOrders?, decoys?].
   Use null for distractors when the learner builds a sentence or types a word.
   Decoys are one or two extra tiles that don't belong in the sentence. They must not allow a second correct one.
   Don't ask for a word that is also a gap in the same lesson (lesson-gaps.js): one would give away the other. */
const unitQuizLessons = [
  [ // First meetings
    ["Someone asks who the woman by the door is. You know: Das ___ Lena.", "ist", "Das goes with ist. The form bin is only for ich."],
    ["Ask someone their name informally.", "Wie heißt du?", "In a W-question, heißt comes between Wie and du.", null, [], ["heiße", "bist"]],
    ["Introduce yourself as Lena using heißen, then check if your partner is Tim using du. Which pair works?", "Ich heiße Lena. Du bist Tim, oder?", "Heißt is the du form of heißen. Here you need heiße for ich and bist for du.", ["Ich heißt Lena. Du bist Tim, oder?", "Ich heiße Lena. Du bin Tim, oder?", "Ich heißt Lena. Du bin Tim, oder?"]]
  ],
  [ // Classroom German
    ["You left your dictionary at home (das Wörterbuch): Ich habe heute ___ Wörterbuch.", "kein", "Das Wörterbuch is neuter, so kein has no ending. With die Frage it would be keine."],
    ["Say ‘I don’t understand that.’", "Ich verstehe das nicht.", "Nicht goes after das when you’re saying you don’t understand it.", null, ["Das verstehe ich nicht."], ["versteht", "kein"]],
    ["Your teacher says: ‘Heute sprechen wir über die Familie.’ You heard the sentence clearly but don’t know what Familie means. What do you ask?", "Was bedeutet das Wort Familie?", "Bedeuten asks about meaning. The other replies ask for spelling, pronunciation, or repetition.", ["Wie schreibt man das Wort Familie?", "Wie spricht man das Wort Familie aus?", "Können Sie den Satz bitte wiederholen?"]]
  ],
  [ // Names and numbers
    ["Lena tells you her age: Ich ___ dreißig Jahre alt.", "bin", "In German you are an age: sein, not haben."],
    ["Ask your partner how old they are. Use informal German.", "Wie alt bist du?", "The conjugated verb bist follows the question phrase Wie alt.", null, [], ["hast", "viel"]],
    ["Noa dictates the first six digits of a phone number: ‘null fünf vier, drei zwei eins’. Which number should the receptionist write down?", "054 321", "Null fünf vier is 054. Drei zwei eins is 321.", ["045 321", "054 312", "054 231"]]
  ],
  [ // Home and languages
    ["Your neighbour talks to everyone in the house in a different language. Ask: Welche Sprachen ___ du?", "sprichst", "Sprechen changes its vowel with du: du sprichst."],
    ["Ask someone where they live. Use informal German.", "Wo wohnst du?", "Wo asks for location, and wohnen becomes wohnst with du.", null, [], ["wohnt", "woher"]],
    ["Lena says ‘Ich komme aus Wien, aber jetzt wohne ich in Berlin.’ Which reply keeps both places straight?", "Du kommst aus Wien und wohnst jetzt in Berlin.", "Aus Wien names her origin. In Berlin names where she lives now.", ["Du kommst aus Berlin und wohnst jetzt in Wien.", "Du kommst aus Wien und wohnst immer noch dort.", "Du wohnst jetzt in Wien und ziehst bald nach Berlin."]]
  ],
  [
    ["Tim talks about his brother: Ich habe ___ Bruder.", "einen", "After haben comes the accusative. Bruder is masculine, so ein becomes einen."],
    ["You ask a friend about the woman in his photo: Ist das ___ Mutter?", "deine", "It’s your friend’s mother, so dein. Mutter is feminine and adds -e."],
    ["Choose the pair that introduces both relatives correctly.", "Das ist mein Bruder. Das ist meine Schwester.", "Use mein with Bruder and meine with Schwester after Das ist.", ["Das ist meinen Bruder. Das ist meine Schwester.", "Das ist meine Bruder. Das ist meine Schwester.", "Das ist mein Bruder. Das ist mein Schwester."]]
  ],
  [
    ["You call your sister each evening. Complete with anrufen: Abends ___ ich meine Schwester an.", "rufe", "The verb form rufe is second. The prefix an goes to the end."],
    ["Say ‘I get up at eight.’", "Um acht stehe ich auf.", "Stehe is the conjugated verb in position two, and the separable prefix auf goes last.", null, ["Ich stehe um acht auf."], ["aufstehe", "an"]],
    ["You want to say you get up at 7 and then have breakfast. Which works?", "Um sieben stehe ich auf. Dann frühstücke ich.", "Stehe and frühstücke are each in the second position.", ["Um sieben ich stehe auf. Dann frühstücke ich.", "Um sieben stehe ich auf. Dann ich frühstücke.", "Um sieben aufstehe ich. Dann frühstücke ich."]]
  ],
  [
    ["You order politely in a café: Ich ___ gern einen Tee.", "hätte", "Ich hätte gern is the polite way to order. Ich habe gern would mean you like having it."],
    ["Say ‘I don’t like eating fish.’", "Ich esse nicht gern Fisch.", "Nicht gern stays together to express that you dislike doing something.", null, ["Ich esse Fisch nicht gern.", "Fisch esse ich nicht gern."], ["isst", "kein"]],
    ["You enjoy both tea and coffee, but prefer tea. Which reply says both?", "Ich trinke Kaffee gern, aber Tee lieber.", "Gern says you like coffee. Lieber says you prefer tea.", ["Ich trinke Tee gern, aber Kaffee lieber.", "Ich trinke Kaffee und Tee gleich gern.", "Ich trinke Tee gern, aber Kaffee nicht gern."]]
  ],
  [
    ["The first street is wrong, it’s the one after that: Nehmen Sie die ___ Straße links.", "zweite", "After erste comes zweite. With die, the ending is -e."],
    ["Give a formal command: ‘Turn left.’", "Biegen Sie links ab.", "Biegen comes first, followed by Sie. The prefix ab goes last.", null, [], ["biegt", "an"]],
    ["The shop is on the second street to the left. Which instruction gets someone there?", "Biegen Sie in die zweite Straße links ab.", "Zweite is second, and links is left.", ["Biegen Sie in die erste Straße links ab.", "Biegen Sie in die zweite Straße rechts ab.", "Gehen Sie an der zweiten Straße links vorbei."]]
  ],
  [
    ["Say in which room the bed is, in one word: Das Bett steht ___ Schlafzimmer.", "im", "Wo? asks for a position: in dem becomes im."],
    ["You carry the chair to another room. Say it in one word: Ich stelle den Stuhl ___ Schlafzimmer.", "ins", "Wohin? asks for a destination: in das becomes ins."],
    ["Which pair first says where the chair is, then where you’re moving it?", "Der Stuhl steht neben dem Fenster. Ich stelle ihn neben das Sofa.", "The position uses dative dem. The destination uses accusative das.", ["Der Stuhl steht neben das Fenster. Ich stelle ihn neben das Sofa.", "Der Stuhl steht neben dem Fenster. Ich stelle ihn neben dem Sofa.", "Der Stuhl steht neben das Fenster. Ich stelle ihn neben dem Sofa."]]
  ],
  [
    ["You’re freezing, even though the sun is out: ___ ist kalt.", "Mir", "Mir ist kalt says how you feel. Es ist kalt would be about the weather."],
    ["Say ‘It’s raining today.’", "Heute regnet es.", "Regnet stays in position two. The weather expression needs es.", null, ["Es regnet heute."], ["ist", "regen"]],
    ["It’s cold now and the forecast says it will get warmer tomorrow. Which forecast matches?", "Heute ist es kalt, aber morgen wird es wärmer.", "Ist describes a state. Wird describes the change to warmer weather.", ["Heute wird es wärmer, aber morgen ist es kalt.", "Heute ist es warm, aber morgen wird es kälter.", "Heute ist es kalt, aber morgen wird es kälter."]]
  ],
  [
    ["You ask the price of two things at once: Wie viel ___ die Äpfel und das Brot?", "kosten", "Two things are plural, so kosten. For one thing it’s kostet."],
    ["You buy more than one bread roll (das Brötchen): Ich nehme drei ___, bitte.", "Brötchen", "Words in -chen look the same in the plural."],
    ["Which sentence orders one apple and one bottle of water?", "Ich brauche einen Apfel und eine Flasche Wasser.", "The direct objects take einen for masculine Apfel and eine for feminine Flasche.", ["Ich brauche ein Apfel und eine Flasche Wasser.", "Ich brauche einen Apfel und einen Flasche Wasser.", "Ich brauche eine Apfel und eine Flasche Wasser."]]
  ],
  [
    ["You know when the train leaves, but not where in the station: Von welchem ___ fährt der Zug ab?", "Gleis", "Das Gleis is the track. Der Bahnsteig, the platform, works too.", null, ["Bahnsteig"]],
    ["Ask a passenger when they would like to travel. Use formal German.", "Wann möchten Sie fahren?", "The question word comes first, möchten second, and fahren at the end.", null, [], ["möchte", "fährt"]],
    ["You already have a return ticket and now need a one-way ticket to Berlin. What do you ask for?", "Eine einfache Fahrkarte nach Berlin, bitte.", "Eine einfache Fahrkarte is a one-way ticket.", ["Eine einfache Fahrkarte von Berlin, bitte.", "Eine Fahrkarte nach Berlin und zurück, bitte.", "Zwei einfache Fahrkarten nach Berlin, bitte."]]
  ],
  [
    ["Write out the ordinal: Wir treffen uns am ___ Mai. (3. Mai)", "dritten", "Drei has the irregular ordinal dritt-, giving am dritten Mai."],
    ["Write out the ordinal: Die Party ist am ___ Juni. (21. Juni)", "einundzwanzigsten", "From 20, use the -sten ending after am."],
    ["A party moves from August 12 to August 20. Which wording gives the new date?", "am zwanzigsten August", "20 takes -sten, so use am zwanzigsten.", ["am zwölften August", "am zwanzigten August", "am zweiundzwanzigsten August"]]
  ],
  [
    ["Say ‘Then I go home’ (by bus, train or car).", "Dann fahre ich nach Hause.", "If dann comes first, fahre comes before ich. Either way, fahre stays in position two.", null, ["Ich fahre dann nach Hause."], ["zu", "gehe"]],
    ["Say ‘I like cooking, but I don’t like baking.’", "Ich koche gern, aber ich backe nicht gern.", "Aber connects the clauses and the second clause keeps subject + verb order.", null, [], ["backen", "kein"]],
    ["Which sentence keeps both verbs in position two within their clause?", "Ich wohne in Haifa, aber heute arbeite ich in Tel Aviv.", "Heute fills the first slot after aber, so arbeite goes before ich.", ["Ich wohne in Haifa, aber heute ich arbeite in Tel Aviv.", "Ich in Haifa wohne, aber heute arbeite ich in Tel Aviv.", "Ich wohne in Haifa, aber heute in Tel Aviv ich arbeite."]]
  ],
  [
    ["Use wissen in the correct form: ___ du, wo das Café ist?", "Weißt", "Wissen has the irregular du form weißt."],
    ["Your friend has just moved to Haifa. Ask if they like it: Wie ___ es dir dort?", "gefällt", "Wie gefällt es dir? asks whether you like something. The place is the subject and you are dir."],
    ["Your partner knows the neighborhood. You want a specific fact: where the pharmacy is. What do you ask?", "Weißt du, wo die Apotheke ist?", "Use wissen for facts and put ist at the end of the embedded question.", ["Weißt du, wo ist die Apotheke?", "Kennst du die Apotheke?", "Weißt du, wann die Apotheke schließt?"]]
  ],
  [
    ["Say ‘I normally get up at seven.’", "Normalerweise stehe ich um sieben auf.", "Stehe remains in position two and the prefix auf goes last.", null, ["Ich stehe normalerweise um sieben auf.", "Um sieben stehe ich normalerweise auf."], ["am", "aufstehe"]],
    ["Say ‘I never work on Sundays.’ Use am Sonntag.", "Am Sonntag arbeite ich nie.", "Am Sonntag is one time phrase. Whether it comes first or later, arbeite stays in position two.", null, ["Ich arbeite am Sonntag nie.", "Ich arbeite nie am Sonntag."], ["im", "arbeitet"]],
    ["Which sentence says that cooking in the evening happens on some days, but gives no fixed schedule?", "Ich koche manchmal am Abend.", "Manchmal means sometimes.", ["Ich koche jeden zweiten Abend.", "Ich koche manchmal am Morgen.", "Ich koche nur sonntags am Abend."]]
  ],
  [
    ["Say ‘I can stay until nine.’", "Ich kann bis neun bleiben.", "Kann stays in position two and the infinitive bleiben goes last.", null, ["Bis neun kann ich bleiben."], ["bleibe", "kannst"]],
    ["Ask your partner ‘Shall we cook together?’", "Wollen wir zusammen kochen?", "A yes/no question starts with the finite modal.", null, [], ["wollt", "koche"]],
    ["You can come on Saturday, but have to leave early. Which reply says both?", "Ich kann am Samstag kommen, aber ich muss früh gehen.", "Kann expresses ability. Muss expresses necessity.", ["Ich muss am Samstag kommen, aber ich kann früh gehen.", "Ich kann am Samstag nicht kommen, aber ich muss früh gehen.", "Ich kann am Samstag kommen, aber ich darf nicht früh gehen."]]
  ],
  [
    ["You ask your friend Max whether Friday is good for him: Passt es ___ am Freitag?", "dir", "Passen takes the dative. For a friend that’s dir, for Frau Klein it’s Ihnen."],
    ["The receptionist asks which slot works for you. Say ‘On Tuesday at ten o’clock.’", "am Dienstag um zehn Uhr", "Use am for the day and um for the clock time.", null, ["um zehn Uhr am Dienstag"], ["im", "bei"]],
    ["The receptionist offers Tuesday at ten. You are free only on Tuesday at eleven. What do you say?", "Dienstag passt mir. Geht es auch um elf Uhr?", "The day works. You are asking to move the time to eleven.", ["Um zehn passt es mir. Geht es auch am Mittwoch?", "Dienstag um zehn passt mir gut.", "Um elf passt es mir nur am Mittwoch."]]
  ],
  [
    ["You order for your friend as well: Und für ___ Freund bitte ein Wasser. (mein)", "meinen", "Für takes the accusative: mein Freund becomes meinen Freund."],
    ["Say ‘We’d like the bill.’", "Wir hätten gern die Rechnung.", "Wir takes hätten. The expression hätten gern makes the request polite.", null, ["Wir hätten die Rechnung gern."], ["haben", "der"]],
    ["The server brings tea. You ordered coffee. Which reply corrects the order politely?", "Entschuldigung, ich hatte einen Kaffee bestellt.", "Entschuldigung softens the correction. Einen Kaffee is what you ordered.", ["Entschuldigung, ich hatte einen Tee bestellt.", "Entschuldigung, ich hatte einen Kaffee und einen Tee bestellt.", "Entschuldigung, ich hatte einen Kaffee abbestellt."]]
  ],
  [
    ["You like the shoes (die Schuhe) and ask for the price: Wie viel ___ sie?", "kosten", "Die Schuhe is plural, so the verb is kosten."],
    ["You’re holding up a jacket (die Jacke). Ask ‘May I try it on?’", "Darf ich sie anprobieren?", "Die Jacke becomes sie, and the infinitive anprobieren stays together at the end.", null, [], ["ihn", "es"]],
    ["The seller shows you das Hemd, den Pullover and die Jacke. Which reply says you are taking the sweater and trying on the shirt?", "Ich nehme ihn. Darf ich es anprobieren?", "Der Pullover becomes ihn, and das Hemd becomes es.", ["Ich nehme es. Darf ich ihn anprobieren?", "Ich nehme ihn. Darf ich sie anprobieren?", "Ich nehme sie. Darf ich es anprobieren?"]]
  ],
  [ // Messages and announcements
    ["A message says: ‘Wir treffen uns nicht um sieben, sondern um halb acht.’ When do you meet?", "um halb acht (7:30)", "The part after sondern is the correct information. Halb acht means half an hour before eight.", ["um sieben (7:00)", "um halb sieben (6:30)", "um acht (8:00)"]],
    ["Ask Ms Weber formally to call you back.", "Rufen Sie mich bitte zurück.", "zurückrufen is separable: in a Sie request the verb comes first and zurück goes to the end.", null, ["Bitte rufen Sie mich zurück."], ["mir", "ruf"]],
    ["The platform has changed: Der Zug fährt heute nicht von Gleis 3, sondern ___ Gleis 8.", "von", "Sondern swaps one thing for another. The preposition stays the same."]
  ],
  [ // Signs and opening hours
    ["A sign says: ‘Mo–Fr 9–18 Uhr, Sa 9–13 Uhr’. You want to go on Saturday at 3 pm. What is true?", "Am Samstag um 15 Uhr ist es geschlossen.", "On Saturday it is only open until 13 Uhr (1 pm), so at 15 Uhr it is closed.", ["Am Samstag um 15 Uhr ist es geöffnet.", "Am Samstag ist es den ganzen Tag geschlossen.", "Am Samstag um 9 Uhr ist es noch geschlossen."]],
    ["Explain a rule: you may not smoke here.", "Hier darf man nicht rauchen.", "darf is in position two, nicht comes before the main verb, and rauchen goes to the end.", null, ["Man darf hier nicht rauchen."], ["muss", "kein"]],
    ["Ask whether the pharmacy is still open today: Ist die Apotheke heute noch ___?", "offen", "offen and geöffnet both mean open. In speech, offen is shorter and very common.", null, ["geöffnet"]]
  ],
  [ // Forms and short messages
    ["You write to a doctor’s office for the first time. Which opening fits?", "Sehr geehrte Damen und Herren,", "For an office you don’t know, use the formal greeting. Hallo and Liebe … are for people you know.", ["Sehr geehrter Damen und Herren,", "Lieber Herr Doktor,", "Hallo zusammen,"]],
    ["Give your reason with denn: I can’t come because I’m working.", "Ich kann nicht kommen, denn ich arbeite.", "After denn the word order stays normal: subject first, then the verb.", null, [], ["arbeiten", "kein"]],
    ["You write to your friend Max: Kannst du mir am Samstag helfen? Danke für ___ Hilfe!", "deine", "With du the possessive is dein. Hilfe is feminine, so it becomes deine."]
  ],
  [ // Requests and questions
    ["In speaking part 3 you get a picture of a pen. Which sentence asks clearly for the pen?", "Kannst du mir bitte deinen Kuli geben?", "A request asks someone to do something: geben with bitte. Hast du einen Kuli? only hints at it, and the other two ask for information.", ["Hast du einen Kuli?", "Ist das dein Kuli?", "Wo ist mein Kuli?"]],
    ["Your topic card says Wochenende. Ask your partner what they do at the weekend.", "Was machst du am Wochenende?", "The W-word comes first, then the verb, then the subject.", null, [], ["macht", "im"]],
    ["It’s hot in the classroom. Ask Tim: Kannst du bitte das Fenster ___?", "aufmachen", "After kannst, the separable verb stays in one piece at the end. Öffnen is right too.", null, ["öffnen"]]
  ],
  [
    ["You take the underground (die U-Bahn): Ich fahre mit ___ U-Bahn.", "der", "Mit takes the dative, and feminine die becomes der."],
    ["There’s no direct bus. You ask: Muss ich am Rathaus ___?", "umsteigen", "Umsteigen means changing to another bus or train. Aussteigen would only mean getting off."],
    ["Which sentence says you take the tram to the station?", "Ich fahre mit der Straßenbahn zum Bahnhof.", "Mit der Straßenbahn is the means of transport. Zum Bahnhof is the destination.", ["Ich fahre mit die Straßenbahn zum Bahnhof.", "Ich fahre mit der Straßenbahn zur Bahnhof.", "Ich fahre mit der Straßenbahn vom Bahnhof."]]
  ],
  [
    ["The calendar is in its place (die Tür): Der Kalender hängt an ___ Tür.", "der", "Wo? asks for a position: dative, so die Tür becomes der Tür."],
    ["You have the calendar in your hand (die Tür): Ich hänge den Kalender an ___ Tür.", "die", "Wohin? asks for a destination: accusative, so die Tür stays die Tür."],
    ["Which pair first puts the lamp on the table, then describes where it is?", "Ich stelle die Lampe auf den Tisch. Sie steht auf dem Tisch.", "The destination takes accusative den. The fixed position takes dative dem.", ["Ich stelle die Lampe auf dem Tisch. Sie steht auf den Tisch.", "Ich stelle die Lampe auf den Tisch. Sie steht auf den Tisch.", "Ich stelle die Lampe auf dem Tisch. Sie steht auf dem Tisch."]]
  ],
  [
    ["Your friend is holding their head. You ask: Tut ___ der Kopf weh?", "dir", "The person who feels the pain is in the dative: dir."],
    ["Complete with haben: Seit gestern ___ ich Kopfschmerzen.", "habe", "Use the present tense with seit if the pain is still ongoing."],
    ["The doctor asks ‘Seit wann tut Ihnen der Hals weh?’ Which reply answers what they asked?", "Seit gestern Abend.", "Seit wann asks when the ongoing symptom started.", ["Bis gestern Abend.", "Erst wieder ab morgen Abend.", "Nur gestern Abend, heute nicht mehr."]]
  ],
  [
    ["Say what you did by the sea: Wir ___ am Meer Fisch gegessen.", "haben", "Eating isn’t going from A to B, so it’s haben, even on a trip."],
    ["Rewrite in the Perfekt: Ich treffe meine Freunde.", "Ich habe meine Freunde getroffen.", "Treffen uses haben in position two and the participle getroffen at the end.", null, ["Meine Freunde habe ich getroffen."], ["bin", "treffen"]],
    ["Which sentence means you had to work on Saturday?", "Ich musste am Samstag arbeiten.", "Musste is the past form of müssen.", ["Ich muss am Samstag arbeiten.", "Ich wollte am Samstag arbeiten.", "Ich konnte am Samstag arbeiten."]]
  ],
  [
    ["You tell reception about the shower: Die Dusche ___ nicht.", "funktioniert", "Funktionieren is for machines and things. In everyday speech geht works too.", null, ["geht"]],
    ["You travel alone: Das Zimmer ist nur für ___.", "mich", "Für takes the accusative: mich, not mir."],
    ["The heater is broken and you want to change rooms. Which request matches?", "Die Heizung funktioniert nicht. Könnte ich ein anderes Zimmer bekommen?", "This describes the heating problem and asks for a different room.", ["Die Heizung funktioniert nicht. Könnte ich ein anderes Heizgerät bekommen?", "Das Zimmer ist zu laut. Könnte ich ein anderes Zimmer bekommen?", "Die Heizung funktioniert nicht. Könnten Sie sie reparieren?"]]
  ],
  [
    ["Give the reason ‘because I work in Berlin.’ Use weil.", "weil ich in Berlin arbeite", "Weil sends the finite verb to the end.", null, [], ["denn", "arbeiten"]],
    ["Explain why you get up early: ‘because I work in Berlin.’ Use denn.", "denn ich arbeite in Berlin", "Denn leaves the following main clause in normal subject–verb order.", null, [], ["weil", "arbeiten"]],
    ["Which sentence starts with the reason and keeps the verb in the right place in both clauses?", "Da ich früh anfange, stehe ich um sechs auf.", "Anfange goes last within the da clause. Stehe follows the whole opening clause.", ["Da ich fange früh an, stehe ich um sechs auf.", "Da ich früh anfange, ich stehe um sechs auf.", "Da ich anfange früh, stehe ich um sechs auf."]]
  ],
  [
    ["Finish your message ‘Ich wollte dir sagen, …’ with ‘that I’ll come later.’", "dass ich später komme", "The finite verb komme goes at the end of the dass clause.", null, [], ["das", "kommen"]],
    ["Complete the phone message ‘Please tell her …’ with ‘that I called.’", "dass ich angerufen habe", "The conjugated auxiliary habe goes after the participle in a dass clause.", null, [], ["bin", "anrufen"]],
    ["You receive ‘Der Termin fällt aus.’ Which message relays the same information?", "Sagen Sie ihr bitte, dass der Termin ausfällt.", "The separable verb comes together at the end of the dass clause.", ["Sagen Sie ihr bitte, dass der Termin fällt aus.", "Sagen Sie ihr bitte, dass der Termin später stattfindet.", "Sagen Sie ihr bitte, dass der Termin ausfallen."]]
  ],
  [
    ["Lena and Max are cooking. You offer both of them a hand: Soll ich ___ helfen?", "euch", "You’re talking to two friends, and helfen takes the dative: euch."],
    ["Tell a friend ‘You can bring a salad.’", "Du kannst einen Salat mitbringen.", "The modal kannst stays second, and the full infinitive mitbringen goes last.", null, ["Einen Salat kannst du mitbringen."], ["ein", "bringst"]],
    ["You have already offered to help. Now ask what you are expected to bring. What do you say?", "Was soll ich mitbringen?", "Soll asks what is expected. Mitbringen stays as one word at the end.", ["Was soll ich mitnehmen?", "Was sollst du mitbringen?", "Was kann ich mitbringen?"]]
  ],
  [
    ["Both rooms have 20 square metres: Das eine Zimmer ist genauso ___ wie das andere.", "groß", "Genauso … wie takes the plain adjective, without -er."],
    ["One hotel is 200 metres from the station, the other 2 kilometres: Das erste liegt ___ am Bahnhof. (nah)", "näher", "Nah changes its vowel: nah, näher, am nächsten."],
    ["Two hotels cost exactly the same. Which sentence says so?", "Das erste Hotel ist genauso teuer wie das zweite.", "Genauso … wie expresses equality.", ["Das erste Hotel ist teurer als das zweite.", "Das erste Hotel ist günstiger als das zweite.", "Das erste Hotel ist genauso teuer als das zweite."]]
  ],
  [
    ["Finish ‘I think …’ with ‘that this is a good idea.’", "dass das eine gute Idee ist", "A dass clause puts the conjugated verb ist at the end.", null, [], ["gutes", "sein"]],
    ["You tell Tim that he’s right: Da stimme ich ___ zu.", "dir", "Zustimmen takes the dative: ich stimme dir zu."],
    ["You think the course is useful but expensive. Which reply includes both points?", "Ich glaube, dass der Kurs hilfreich ist, aber er ist teuer.", "Ist stays at the end of the dass clause. After aber, er ist starts a main clause.", ["Ich glaube, dass der Kurs ist hilfreich, aber er ist teuer.", "Ich glaube, dass der Kurs hilfreich ist, weil er günstig ist.", "Ich glaube, dass der Kurs hilfreich ist, aber ist er teuer."]]
  ],
  [
    ["You suggest something to eat: Wie wäre es mit ___ Pizza?", "einer", "Mit takes the dative. Pizza is feminine: einer Pizza."],
    ["Suggest ‘We could go on Sunday.’ Use fahren.", "Wir könnten am Sonntag fahren.", "Könnten is in position two, and fahren is the infinitive at the end.", null, ["Am Sonntag könnten wir fahren."], ["konnten", "gefahren"]],
    ["Your partner proposes driving. You suggest the train as your first choice. What do you say?", "Lass uns lieber den Zug nehmen.", "Lass uns plus infinitive makes a suggestion, and lieber signals a preference.", ["Lass uns lieber zum Bahnhof fahren und dort ein Auto mieten.", "Wir hätten lieber den Zug nehmen sollen.", "Wie wäre es mit dem Zug, falls wir kein Auto finden?"]]
  ],
  [
    ["Say ‘We’re meeting at eleven on Sunday.’", "Am Sonntag treffen wir uns um elf.", "You can start with the time or with wir. Treffen remains in position two.", null, ["Wir treffen uns am Sonntag um elf.", "Wir treffen uns um elf am Sonntag.", "Um elf treffen wir uns am Sonntag.", "Am Sonntag um elf treffen wir uns."], ["sich", "trifft"]],
    ["Finish ‘We decided …’ with ‘that we’re taking the train.’", "dass wir den Zug nehmen", "In the dass clause, nehmen goes last.", null, [], ["der", "nimmt"]],
    ["Your partner thinks Saturday suits you, but you meant that Sunday is better. Which reply repairs the misunderstanding?", "Was ich sagen wollte, ist: Sonntag passt besser.", "This restarts the statement and clearly supplies the intended day.", ["Was ich sagen wollte, ist: Samstag passt doch.", "Ich meinte Sonntag, aber Samstag passt mir besser.", "Ich dachte, du meinst Sonntag. Samstag passt mir besser."]]
  ]
];

unitQuizLessons.push(...MORE_LESSONS.map(lesson => lesson.quiz));
