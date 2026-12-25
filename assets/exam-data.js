/* Wortbahn — original material for the Goethe-Zertifikat A1: Start Deutsch 1 mock exams.
   Every set follows the official structure (Übungssatz 01, 6th edition 2024):
     Hören    Teil 1: 6 short dialogues, a/b/c, played twice
              Teil 2: 4 announcements, richtig/falsch, played once
              Teil 3: 5 phone messages, a/b/c, played twice
     Lesen    Teil 1: 2 short letters/emails, 5 × richtig/falsch
              Teil 2: 5 situations, choose website/ad a or b
              Teil 3: 5 signs and notices, richtig/falsch
     Schreiben Teil 1: form with 5 gaps (1 point each)
              Teil 2: short message, ~30 words, 3 content points (3 / 1.5 / 0) + form (1 / 0.5 / 0)
     Sprechen Teil 1: introduce yourself, spell, give a number (3 points)
              Teil 2: two topics, ask one question and answer one per topic (6 points)
              Teil 3: two picture cards, make a request and react (6 points)
   Speakers in scripts: F = woman, M = man, D = announcement / recorded message.
   In a/b/c items, `a` is the index of the right option. In richtig/falsch items, `a` is true for "Richtig".
   All texts are written for this site. Do not paste copyrighted exam texts here. */
window.A1_EXAM = (() => {
  const sets = [
    {
      id: "m1",
      title: "Modelltest 1",
      hoeren: {
        teil1: [
          { q: "Wohin soll die Frau gehen?", o: ["Ins Erdgeschoss.", "In den ersten Stock.", "In den Keller."], a: 1,
            lines: [["F", "Entschuldigung, gibt es hier eine Toilette?"], ["M", "Ja. Die Toilette hier im Erdgeschoss ist leider kaputt. Gehen Sie bitte in den ersten Stock, gleich neben dem Aufzug."], ["F", "Erster Stock, neben dem Aufzug. Danke schön!"]] },
          { q: "Was kauft der Mann?", o: ["Tomaten.", "Kartoffeln.", "Zwiebeln."], a: 1,
            lines: [["M", "Guten Tag. Ich hätte gern ein Kilo Tomaten."], ["F", "Tomaten habe ich heute leider nicht mehr. Möchten Sie vielleicht Kartoffeln oder Zwiebeln?"], ["M", "Hm, Zwiebeln habe ich noch zu Hause. Dann nehme ich zwei Kilo Kartoffeln."]] },
          { q: "Wann fährt der nächste Bus zum Bahnhof?", o: ["Um 8.15 Uhr.", "Um 8.30 Uhr.", "Um 8.45 Uhr."], a: 2,
            lines: [["F", "Entschuldigung, wann fährt der nächste Bus zum Bahnhof?"], ["M", "Der Bus um Viertel nach acht ist gerade weg. Der nächste kommt um Viertel vor neun."], ["F", "Nicht um halb neun?"], ["M", "Nein, der Bus um halb neun fährt nur am Samstag."]] },
          { q: "Was ist Herr Weber von Beruf?", o: ["Lehrer.", "Koch.", "Taxifahrer."], a: 1,
            lines: [["F", "Herr Weber, sind Sie eigentlich Lehrer?"], ["M", "Nein, nein. Mein Bruder ist Lehrer. Ich arbeite als Koch in einem Restaurant."], ["F", "Und Ihre Frau?"], ["M", "Sie fährt Taxi."]] },
          { q: "Wie viel kostet die Jacke heute?", o: ["39 Euro.", "59 Euro.", "95 Euro."], a: 0,
            lines: [["F", "Was kostet die blaue Jacke?"], ["M", "Normal kostet sie neunundfünfzig Euro. Aber heute ist sie im Angebot: nur neununddreißig Euro."], ["F", "Nicht schlecht! Dann nehme ich sie."]] },
          { q: "Wann hat Lisa Geburtstag?", o: ["Am 13. Mai.", "Am 30. Mai.", "Am 3. März."], a: 0,
            lines: [["M", "Lisa, wann hast du eigentlich Geburtstag? Im März?"], ["F", "Nein, im Mai. Am dreizehnten Mai."], ["M", "Und wann ist die Party?"], ["F", "Die Party mache ich am Samstag danach."]] }
        ],
        teil2: [
          { q: "Der Zug nach Kiel kommt heute pünktlich.", a: false,
            lines: [["D", "Achtung an Gleis drei. Der Regionalexpress nach Kiel hat heute circa zwanzig Minuten Verspätung. Wir bitten um Entschuldigung."]] },
          { q: "Der Supermarkt schließt bald.", a: true,
            lines: [["D", "Liebe Kundinnen und Kunden, unser Markt schließt in fünfzehn Minuten. Bitte gehen Sie jetzt zur Kasse. Vielen Dank für Ihren Einkauf."]] },
          { q: "Die Fluggäste nach Wien sollen zu Ausgang B 12 gehen.", a: false,
            lines: [["D", "Eine Information für alle Fluggäste nach Wien: Ihr Flug geht heute nicht von Ausgang B zwölf ab, sondern von Ausgang C vier. Bitte gehen Sie jetzt zu Ausgang C vier."]] },
          { q: "Morgen früh kann man wieder schwimmen.", a: true,
            lines: [["D", "Liebe Gäste, das Schwimmbad ist heute leider geschlossen. Morgen sind wir ab neun Uhr wieder für Sie da."]] }
        ],
        teil3: [
          { q: "Wann soll Herr Yilmaz zum Zahnarzt kommen?", o: ["Am Montag um 9 Uhr.", "Am Dienstag um 9 Uhr.", "Am Dienstag um 11 Uhr."], a: 2,
            lines: [["F", "Guten Tag, Herr Yilmaz, hier ist die Zahnarztpraxis Doktor Berger. Ihr Termin am Montag um neun Uhr geht leider nicht. Die Ärztin ist krank. Können Sie am Dienstag kommen? Um elf Uhr ist noch ein Termin frei. Bitte rufen Sie uns zurück. Danke!"]] },
          { q: "Was soll Jonas mitbringen?", o: ["Brot.", "Getränke.", "Salat."], a: 1,
            lines: [["F", "Hallo Jonas, hier ist Mia. Schön, dass du morgen zum Grillen kommst! Salat und Brot haben wir schon genug. Kannst du bitte etwas zu trinken mitbringen? Wasser oder Saft ist super. Bis morgen!"]] },
          { q: "Wo treffen sich Anna und Peter?", o: ["Vor dem Kino.", "Im Café.", "An der Bushaltestelle."], a: 1,
            lines: [["F", "Hallo Peter, hier ist Anna. Wir wollten uns ja vor dem Kino treffen. Aber heute ist es so kalt! Treffen wir uns lieber im Café gegenüber, da ist es warm. Um halb acht, okay? Bis dann!"]] },
          { q: "Wie ist die Telefonnummer von Frau Schulz?", o: ["34 56 72", "43 65 27", "34 65 72"], a: 0,
            lines: [["F", "Guten Tag, hier ist Petra Schulz. Ich habe eine Frage zu dem Sprachkurs. Bitte rufen Sie mich zurück. Meine Nummer ist: vierunddreißig, sechsundfünfzig, zweiundsiebzig. Ich wiederhole: vierunddreißig, sechsundfünfzig, zweiundsiebzig."]] },
          { q: "Was ist kaputt?", o: ["Die Heizung.", "Das Fenster.", "Die Waschmaschine."], a: 2,
            lines: [["F", "Guten Tag, Herr Krüger, hier ist Frau Lang, Ihre Vermieterin. Sie haben gestern angerufen: Die Waschmaschine im Keller ist kaputt. Der Techniker kommt morgen um zehn Uhr. Er kontrolliert dann auch die Heizung. Auf Wiederhören."]] }
        ]
      },
      lesen: {
        teil1: [
          { title: "E-Mail", text: "Hallo Sven,\nvielen Dank für deine Einladung! Leider kann ich am Samstag nicht zu deiner Party kommen. Meine Schwester heiratet an diesem Tag in Hamburg. Ich fahre schon am Freitag mit dem Zug dorthin und bin am Sonntagabend wieder zu Hause. Wollen wir am Montag zusammen Kaffee trinken? Dann bringe ich dir dein Geschenk mit!\nViele Grüße\nKatrin",
            items: [["Katrin kommt am Samstag zu Svens Party.", false], ["Katrin möchte Sven am Montag treffen.", true]] },
          { title: "Nachricht der Sprachschule", text: "Liebe Kursteilnehmerinnen und Kursteilnehmer,\nam Donnerstag, 12. Juni, ist kein Unterricht, denn unsere Lehrerin Frau Haas ist krank. Wir haben dann am Freitag, 13. Juni, von 17 bis 19 Uhr Unterricht. Bitte bringen Sie am Freitag Ihr Arbeitsbuch mit. Wir schreiben einen kleinen Test.\nIhre Sprachschule Lingua",
            items: [["Am 12. Juni gibt es keinen Kurs.", true], ["Der Unterricht am Freitag beginnt um 19 Uhr.", false], ["Die Teilnehmenden sollen ein Buch mitbringen.", true]] }
        ],
        teil2: [
          { q: "Sie möchten am Wochenende mit Ihren Kindern (6 und 9 Jahre) etwas machen.",
            ads: [["www.zoo-am-fluss.de", "Zoo am Fluss – täglich 9–18 Uhr\nFamilienkarte (2 Erwachsene + 2 Kinder): 45 €\nNeu: Tierbabys im Kinderzoo!"], ["www.jazz-nacht.de", "Jazznacht im Club Blue\nSamstag ab 22 Uhr\nEintritt erst ab 18 Jahren"]], a: 0,
            why: "Der Zoo ist jeden Tag offen und hat eine Familienkarte. Die Jazznacht ist erst ab 18 Jahren." },
          { q: "Sie suchen eine gebrauchte Waschmaschine. Sie haben nicht viel Geld.",
            ads: [["Elektro Mayer", "Neue Waschmaschinen ab 399 €\nLieferung kostenlos!"], ["Kleinanzeigen", "Waschmaschine, 3 Jahre alt, funktioniert sehr gut. Nur 80 €.\nTel. 0151 22 33 445"]], a: 1,
            why: "„Gebraucht“ heißt: nicht neu. Die Maschine in der Kleinanzeige ist 3 Jahre alt und billig." },
          { q: "Sie arbeiten von 8 bis 17 Uhr. Sie möchten am Abend Deutsch lernen.",
            ads: [["Sprachschule Lingua", "Deutschkurse A1\nMontag bis Freitag, 9–12 Uhr"], ["Volkshochschule Mitte", "Deutsch A1\ndienstags und donnerstags, 18.30–20.45 Uhr"]], a: 1,
            why: "Nur der Kurs der Volkshochschule ist am Abend." },
          { q: "Sie möchten wissen: Wie wird das Wetter morgen in Berlin?",
            ads: [["www.berlin-wetter.de", "Heute, morgen, übermorgen:\nSonne, Regen und Temperaturen für Berlin und Brandenburg"], ["www.berlin-besuchen.de", "Museen, Restaurants und Hotels in Berlin\nTipps für Ihren Besuch – bei jedem Wetter!"]], a: 0,
            why: "Auf beiden Seiten steht „Wetter“. Aber nur die erste Seite hat Informationen für morgen." },
          { q: "Ihr Handy ist kaputt. Sie möchten es reparieren lassen.",
            ads: [["Phone-World", "Neue Handys und Tarife\njetzt 20 % billiger!"], ["Handy-Doktor", "Reparatur für alle Marken in einer Stunde\nMo–Sa 10–19 Uhr"]], a: 1,
            why: "Der Handy-Doktor repariert Handys. Phone-World verkauft neue Handys." }
        ],
        teil3: [
          { place: "An der Tür einer Apotheke", sign: "Apotheke am Markt\nMo–Fr 8–19 Uhr\nSa 8–13 Uhr\nNotdienst: Apotheke am Bahnhof, Tel. 22 33 44", q: "Am Samstagnachmittag ist diese Apotheke geöffnet.", a: false,
            why: "Am Samstag ist sie nur bis 13 Uhr offen." },
          { place: "Im Supermarkt", sign: "Der Flaschenautomat ist heute kaputt.\nBitte geben Sie Ihre Flaschen an der Kasse ab.", q: "Sie können Ihre Flaschen heute an der Kasse zurückgeben.", a: true,
            why: "Die Kasse nimmt die Flaschen heute." },
          { place: "Am Eingang vom Schwimmbad", sign: "Kinder unter 10 Jahren\nnur mit Erwachsenen!", q: "Ihr Sohn ist 8 Jahre alt. Er darf allein ins Schwimmbad gehen.", a: false,
            why: "Kinder unter 10 dürfen nur mit Erwachsenen kommen." },
          { place: "In der Sprachschule", sign: "Raum 12 ist heute geschlossen.\nDer Kurs A1 ist heute in Raum 21 (2. Stock).", q: "Der A1-Kurs ist heute in einem anderen Raum.", a: true,
            why: "Heute ist der Kurs in Raum 21, nicht in Raum 12." },
          { place: "Am Bahnhof", sign: "Fahrkarten gibt es am Automaten\noder im Reisezentrum.\nIm Zug verkaufen wir keine Fahrkarten.", q: "Sie können Ihre Fahrkarte auch im Zug kaufen.", a: false,
            why: "Im Zug gibt es keine Fahrkarten." }
        ]
      },
      schreiben: {
        teil1: {
          text: "Ihr Kollege Ahmed Karimi möchte im Fitnessstudio „FitPlus“ trainieren. Er wohnt in der Lindenstraße 8 in 50667 Köln. Er ist am 3. Februar 1990 geboren. Ahmed arbeitet bis 17 Uhr, darum möchte er am Abend trainieren. Er bezahlt jeden Monat per Überweisung.",
          task: "Helfen Sie Ihrem Kollegen und schreiben Sie die fünf fehlenden Informationen in das Formular.",
          form: "FitPlus – Anmeldung",
          fields: [
            { label: "Familienname", given: "Karimi" },
            { label: "Vorname", a: ["Ahmed"] },
            { label: "Straße, Hausnummer", a: ["Lindenstraße 8", "Lindenstr. 8", "Lindenstrasse 8"] },
            { label: "PLZ, Wohnort", a: ["50667 Köln"], loose: ["köln", "50667"] },
            { label: "Geburtsdatum", a: ["3.2.1990", "03.02.1990", "3. Februar 1990", "3.2.90", "03.02.90"] },
            { label: "Trainingszeit", choice: ["morgens", "mittags", "abends"], a: ["abends"] },
            { label: "Zahlung", given: "Überweisung" }
          ]
        },
        teil2: "krank-kurs"
      },
      sprechen: {
        teil2: [
          { thema: "Einkaufen", cards: [
            ["Brot", "Wo kaufst du dein Brot?", "Ich kaufe mein Brot in der Bäckerei."],
            ["Supermarkt", "Wann gehst du in den Supermarkt?", "Ich gehe am Samstag in den Supermarkt."],
            ["Kleidung", "Kaufst du Kleidung im Internet?", "Nein, ich kaufe Kleidung lieber im Geschäft."],
            ["Geld", "Wie viel Geld brauchst du im Monat für Essen?", "Ich brauche ungefähr 300 Euro."],
            ["Markt", "Gibt es in deiner Stadt einen Markt?", "Ja, jeden Mittwoch und Samstag."],
            ["Obst", "Welches Obst isst du gern?", "Ich esse gern Äpfel und Bananen."]
          ] },
          { thema: "Freizeit", cards: [
            ["Kino", "Wie oft gehst du ins Kino?", "Ich gehe einmal im Monat ins Kino."],
            ["Sport", "Welchen Sport machst du?", "Ich gehe schwimmen und fahre Fahrrad."],
            ["Wochenende", "Was machst du am Wochenende?", "Am Wochenende besuche ich meine Familie."],
            ["Musik", "Welche Musik hörst du gern?", "Ich höre gern Pop und Jazz."],
            ["Urlaub", "Wohin fährst du im Urlaub?", "Im Sommer fahre ich ans Meer."],
            ["Freunde", "Wann triffst du deine Freunde?", "Meistens am Freitagabend."]
          ] }
        ],
        teil3: [
          ["🔑", "Schlüssel", "Gib mir bitte den Schlüssel.", "Hier, bitte."],
          ["☂️", "Regenschirm", "Können Sie mir bitte Ihren Regenschirm leihen?", "Ja, natürlich. Hier, bitte."],
          ["📖", "Buch", "Gib mir bitte das Buch.", "Ja, gern."],
          ["🪑", "Stuhl", "Bring bitte noch einen Stuhl.", "Ja, sofort."],
          ["🚲", "Fahrrad", "Kann ich bitte dein Fahrrad haben? Nur heute.", "Ja, klar. Hier ist der Schlüssel."],
          ["✏️", "Bleistift", "Können Sie mir bitte einen Bleistift leihen?", "Ja, hier, bitte."]
        ]
      }
    },
    {
      id: "m2",
      title: "Modelltest 2",
      hoeren: {
        teil1: [
          { q: "Wo arbeitet Frau Neumann jetzt?", o: ["In einer Bank.", "In einem Krankenhaus.", "In einer Schule."], a: 1,
            lines: [["M", "Frau Neumann, arbeiten Sie noch in der Bank?"], ["F", "Nein, seit Januar arbeite ich im Krankenhaus. Mein Mann arbeitet jetzt in der Bank."], ["M", "Ach so. Und Ihre Tochter?"], ["F", "Die geht noch zur Schule."]] },
          { q: "Welches Zimmer nimmt der Gast?", o: ["Einzelzimmer, 65 Euro.", "Doppelzimmer, 85 Euro.", "Doppelzimmer, 58 Euro."], a: 1,
            lines: [["M", "Guten Abend. Haben Sie noch ein Einzelzimmer frei?"], ["F", "Ein Einzelzimmer leider nicht mehr. Aber ein Doppelzimmer für fünfundachtzig Euro."], ["M", "Mit Frühstück?"], ["F", "Ja, mit Frühstück."], ["M", "Gut, das nehme ich."]] },
          { q: "Wann kommt der Zug heute in Hamburg an?", o: ["Um 14.10 Uhr.", "Um 14.50 Uhr.", "Um 15.10 Uhr."], a: 2,
            lines: [["F", "Wann sind wir in Hamburg?"], ["M", "Normalerweise um zehn nach zwei. Aber heute hat der Zug eine Stunde Verspätung."], ["F", "Oh nein! Dann sind wir erst um zehn nach drei da."]] },
          { q: "Was trinkt die Frau?", o: ["Kaffee.", "Tee.", "Orangensaft."], a: 2,
            lines: [["M", "Möchten Sie einen Kaffee?"], ["F", "Nein danke, am Abend trinke ich keinen Kaffee. Haben Sie Tee?"], ["M", "Tee haben wir leider nicht mehr. Ich habe Orangensaft oder Wasser."], ["F", "Dann einen Orangensaft, bitte."]] },
          { q: "Wohin geht der Mann zuerst?", o: ["Zur Post.", "Zur Bank.", "Zum Supermarkt."], a: 1,
            lines: [["F", "Gehst du jetzt einkaufen?"], ["M", "Ja, aber zuerst muss ich zur Bank. Ich brauche Geld. Dann gehe ich in den Supermarkt."], ["F", "Kannst du danach noch zur Post gehen?"], ["M", "Klar, mache ich."]] },
          { q: "Wie soll die Frau zum Rathaus kommen?", o: ["Mit dem Bus, Linie 5.", "Mit der Straßenbahn, Linie 3.", "Zu Fuß."], a: 1,
            lines: [["F", "Entschuldigung, wie komme ich zum Rathaus? Kann ich zu Fuß gehen?"], ["M", "Zu Fuß sind das dreißig Minuten. Nehmen Sie lieber die Straßenbahn, Linie drei. Der Bus Linie fünf fährt heute nicht."], ["F", "Danke schön!"]] }
        ],
        teil2: [
          { q: "Die U-Bahn fährt heute nur bis zum Hauptbahnhof.", a: true,
            lines: [["D", "Liebe Fahrgäste, wegen Bauarbeiten fährt die U-Bahn-Linie zwei heute nur bis zum Hauptbahnhof. Bitte steigen Sie dort in den Bus um."]] },
          { q: "Herr Brandt soll in den ersten Stock kommen.", a: false,
            lines: [["D", "Eine Durchsage für Herrn Michael Brandt. Ihre Frau wartet auf Sie an der Information im Erdgeschoss. Herr Brandt, bitte zur Information im Erdgeschoss."]] },
          { q: "Die Schuhe sind die ganze Woche billiger.", a: false,
            lines: [["D", "Liebe Kundinnen und Kunden, heute im Angebot: Alle Schuhe sind zwanzig Prozent billiger. Das Angebot gibt es nur heute bis zwanzig Uhr."]] },
          { q: "Der Bus macht in Salzburg eine Stunde Pause.", a: true,
            lines: [["D", "Liebe Gäste, in zehn Minuten sind wir in Salzburg. Bitte bleiben Sie bis dahin sitzen. In Salzburg machen wir eine Pause von einer Stunde."]] }
        ],
        teil3: [
          { q: "Wann ist das Fahrrad fertig?", o: ["Heute.", "Morgen.", "Am Freitag."], a: 2,
            lines: [["M", "Hallo Frau Becker, hier ist Fahrrad Schmidt. Ihr Fahrrad ist heute leider noch nicht fertig. Wir brauchen noch ein Teil, das kommt morgen. Sie können Ihr Fahrrad dann am Freitag ab zehn Uhr abholen. Tschüss!"]] },
          { q: "Was möchte Tom am Samstag machen?", o: ["Schwimmen gehen.", "Fußball spielen.", "Ins Museum gehen."], a: 0,
            lines: [["M", "Hey Lukas, hier ist Tom. Am Samstag regnet es. Fußball spielen geht dann nicht. Wollen wir lieber schwimmen gehen? Das Museum ist am Samstag ja leider geschlossen. Ruf mich an!"]] },
          { q: "Wie viel kostet der Kochkurs?", o: ["120 Euro.", "150 Euro.", "210 Euro."], a: 1,
            lines: [["F", "Guten Tag, hier ist die Volkshochschule. Sie haben nach dem Kochkurs gefragt. Letztes Jahr hat der Kurs hundertzwanzig Euro gekostet. Jetzt kostet er hundertfünfzig Euro. Das Essen ist im Preis inklusive. Bitte melden Sie sich bis Freitag an."]] },
          { q: "Wo ist der Schlüssel?", o: ["Im Briefkasten.", "Bei der Nachbarin.", "Im Auto."], a: 1,
            lines: [["F", "Hallo Schatz, ich bin’s. Ich komme heute erst um acht nach Hause. Der Schlüssel ist nicht im Briefkasten. Ich habe ihn Frau Klein gegeben, unserer Nachbarin im ersten Stock. Bis heute Abend!"]] },
          { q: "Wann soll Herr Novak in die Praxis kommen?", o: ["Um 8.30 Uhr.", "Um 9.30 Uhr.", "Um 10.30 Uhr."], a: 0,
            lines: [["F", "Guten Morgen, Herr Novak, hier ist die Praxis Doktor Hoffmann. Sie haben heute um halb zehn einen Termin. Können Sie eine Stunde früher kommen, also um halb neun? Bitte bringen Sie Ihre Versichertenkarte mit. Danke!"]] }
        ]
      },
      lesen: {
        teil1: [
          { title: "E-Mail", text: "Liebe Oma, lieber Opa,\nviele Grüße aus Wien! Ich bin jetzt seit einer Woche hier und der Sprachkurs gefällt mir sehr gut. Wir sind zwölf Leute aus acht Ländern. Der Unterricht beginnt jeden Tag um neun Uhr und endet um eins. Am Nachmittag besuche ich oft Museen. Nächsten Sonntag fahre ich mit dem Zug nach Salzburg.\nBis bald!\nEure Emma",
            items: [["Emma macht in Wien einen Sprachkurs.", true], ["Der Unterricht ist am Nachmittag.", false]] },
          { title: "Information im Hausflur", text: "Liebe Mieterinnen und Mieter,\nam Mittwoch, 4. Oktober, kommt von 8 bis 12 Uhr ein Techniker. Er kontrolliert die Heizung in allen Wohnungen. Bitte seien Sie zu Hause oder geben Sie Ihren Schlüssel Herrn Roth im Erdgeschoss. Am Mittwochvormittag gibt es kein warmes Wasser.\nIhre Hausverwaltung",
            items: [["Der Techniker kommt am Mittwochnachmittag.", false], ["Man kann den Schlüssel einem Nachbarn geben.", true], ["Am Mittwochmorgen kann man nicht warm duschen.", true]] }
        ],
        teil2: [
          { q: "Sie möchten am Sonntag frühstücken gehen.",
            ads: [["Café Sonne", "Frühstück Mo–Sa 8–12 Uhr\nSonntag Ruhetag"], ["Bäckerei-Café Krone", "Frühstücksbuffet jeden Tag 7–14 Uhr,\nauch sonn- und feiertags"]], a: 1,
            why: "„Ruhetag“ heißt: geschlossen. Das Café Krone ist auch am Sonntag offen." },
          { q: "Sie studieren und suchen ein Zimmer in einer Wohngemeinschaft (WG).",
            ads: [["www.wg-zimmer-online.de", "WG-Zimmer in allen Städten\nfür Studenten und junge Leute\nab 300 € im Monat"], ["www.immo-kauf.de", "Häuser und Wohnungen kaufen –\nIhr neues Zuhause!"]], a: 0,
            why: "Die erste Seite hat WG-Zimmer. Auf der zweiten Seite kann man nur kaufen." },
          { q: "Sie möchten Ihre Eltern in Warschau besuchen und suchen eine billige Busreise.",
            ads: [["Flugbörse", "Flüge nach Warschau ab 89 €"], ["Fernbus Europa", "Berlin – Warschau\ntäglich, ab 25 €"]], a: 1,
            why: "Sie suchen einen Bus. Der Fernbus ist auch billiger." },
          { q: "Ihr Kind ist 5 Jahre alt und möchte schwimmen lernen.",
            ads: [["Schwimmschule Delfin", "Kurse für Kinder ab 4 Jahren\nKleine Gruppen, samstags 10 Uhr"], ["Sportbad Mitte", "Schwimmen für Erwachsene\nMo–Fr 6–8 Uhr"]], a: 0,
            why: "Die Schwimmschule hat Kurse für Kinder ab 4." },
          { q: "Sie brauchen Kleidung für eine Hochzeit. Sie möchten aber nicht in die Stadt gehen.",
            ads: [["Modehaus Krämer", "Festliche Kleider und Anzüge\nim Zentrum, Königstraße 5"], ["www.mode-online.de", "Kleider und Anzüge für jede Feier\nLieferung in 2 Tagen"]], a: 1,
            why: "Im Internet kaufen Sie von zu Hause. Das Modehaus ist in der Stadt." }
        ],
        teil3: [
          { place: "An der Tür einer Arztpraxis", sign: "Wir haben Urlaub vom 1. bis 14. August.\nVertretung: Dr. Müller, Bahnhofstraße 3", q: "Im August ist diese Praxis zwei Wochen geschlossen.", a: true,
            why: "Vom 1. bis 14. August hat die Praxis Urlaub." },
          { place: "Im Kaufhaus", sign: "2. Stock: Kinderabteilung\n3. Stock: Toiletten\n4. Stock: Restaurant", q: "Das Restaurant ist im dritten Stock.", a: false,
            why: "Das Restaurant ist im 4. Stock." },
          { place: "In der Bibliothek", sign: "Bitte nicht essen und trinken!\nHandys bitte ausschalten.", q: "Sie dürfen in der Bibliothek Kaffee trinken.", a: false,
            why: "Essen und Trinken ist verboten." },
          { place: "Am Kino", sign: "Montag ist Kinotag!\nAlle Filme nur 6 Euro.", q: "Am Montag sind die Karten billiger.", a: true,
            why: "Am Montag kostet jeder Film nur 6 Euro." },
          { place: "An der Bushaltestelle", sign: "Linie 7 fährt vom 5. bis 9. Mai nicht.\nBitte nehmen Sie Linie 17.", q: "Am 7. Mai können Sie mit Linie 7 fahren.", a: false,
            why: "Vom 5. bis 9. Mai fährt Linie 7 nicht." }
        ]
      },
      schreiben: {
        teil1: {
          text: "Ihre Freundin Olena Kovalenko kommt aus der Ukraine. Sie ist 28 Jahre alt und arbeitet als Krankenschwester. Sie wohnt in der Bergstraße 14, 70173 Stuttgart. Olena möchte im Sportverein Volleyball spielen, aber sie hat nur am Wochenende Zeit. Ihre Handynummer ist 0157 33 44 210.",
          task: "Helfen Sie Ihrer Freundin und schreiben Sie die fünf fehlenden Informationen in das Formular.",
          form: "TSV Stuttgart – Anmeldung",
          fields: [
            { label: "Name", given: "Kovalenko, Olena" },
            { label: "Herkunftsland", a: ["Ukraine", "die Ukraine"] },
            { label: "Alter", a: ["28", "28 Jahre", "achtundzwanzig"] },
            { label: "Beruf", a: ["Krankenschwester"] },
            { label: "Adresse", given: "Bergstraße 14, 70173 Stuttgart" },
            { label: "Handynummer", a: ["0157 33 44 210"], digits: true },
            { label: "Trainingstage", choice: ["Montag bis Freitag", "Samstag und Sonntag"], a: ["Samstag und Sonntag"] }
          ]
        },
        teil2: "umzug"
      },
      sprechen: {
        teil2: [
          { thema: "Familie", cards: [
            ["Geschwister", "Hast du Geschwister?", "Ja, ich habe eine Schwester und einen Bruder."],
            ["Kinder", "Hast du Kinder?", "Nein, ich habe keine Kinder."],
            ["Geburtstag", "Wann hast du Geburtstag?", "Im Juli, am zwölften Juli."],
            ["Eltern", "Wo wohnen deine Eltern?", "Meine Eltern wohnen in Haifa."],
            ["Wochenende", "Was macht deine Familie am Wochenende?", "Wir kochen zusammen und gehen spazieren."],
            ["Großeltern", "Besuchst du oft deine Großeltern?", "Ja, jeden Sonntag."]
          ] },
          { thema: "Arbeit", cards: [
            ["Arbeitszeit", "Wann beginnt deine Arbeit?", "Meine Arbeit beginnt um acht Uhr."],
            ["Kollegen", "Wie sind deine Kollegen?", "Sie sind sehr nett."],
            ["Urlaub", "Wie viele Wochen Urlaub hast du?", "Ich habe sechs Wochen Urlaub im Jahr."],
            ["Büro", "Arbeitest du in einem Büro?", "Ja, ich arbeite in einem Büro im Zentrum."],
            ["Mittagessen", "Wo isst du zu Mittag?", "Ich esse in der Kantine."],
            ["Weg", "Wie kommst du zur Arbeit?", "Ich fahre mit der U-Bahn."]
          ] }
        ],
        teil3: [
          ["🧂", "Salz", "Gib mir bitte das Salz.", "Hier, bitte."],
          ["📱", "Handy", "Kann ich bitte kurz Ihr Handy benutzen?", "Ja, natürlich."],
          ["🎫", "Fahrkarte", "Eine Fahrkarte nach Berlin, bitte.", "Gern. Das macht 39 Euro."],
          ["🍞", "Brot", "Bitte kauf noch ein Brot.", "Okay, mache ich."],
          ["🚕", "Taxi", "Rufen Sie mir bitte ein Taxi.", "Ja, gern. Einen Moment."],
          ["📚", "Wörterbuch", "Leihst du mir bitte dein Wörterbuch?", "Tut mir leid, ich brauche es heute selbst."]
        ]
      }
    },
    {
      id: "m3",
      title: "Modelltest 3",
      hoeren: {
        teil1: [
          { q: "Was trinkt die Frau im Café?", o: ["Kaffee.", "Tee.", "Orangensaft."], a: 1,
            lines: [["M", "Hallo, was möchten Sie trinken? Einen Kaffee?"], ["F", "Nein, danke, ich habe heute schon zwei Tassen Kaffee getrunken. Haben Sie frischen Orangensaft?"], ["M", "Orangensaft ist leider aus. Aber wir haben sehr guten Pfefferminztee."], ["F", "Prima, dann nehme ich einen Tee, bitte."]] },
          { q: "Wie ist Herr Klein heute zur Arbeit gefahren?", o: ["Mit dem Auto.", "Mit dem Fahrrad.", "Mit der S-Bahn."], a: 2,
            lines: [["F", "Herr Klein, kommen Sie immer mit dem Fahrrad ins Büro?"], ["M", "Normalerweise ja, im Sommer fahre ich gern Rad. Aber heute regnet es so stark!"], ["F", "Dann haben Sie das Auto genommen?"], ["M", "Nein, mein Auto ist in der Werkstatt. Ich bin mit der S-Bahn gefahren."]] },
          { q: "Wann öffnet die Bank am Donnerstag?", o: ["Um 8.30 Uhr.", "Um 9.00 Uhr.", "Um 9.30 Uhr."], a: 0,
            lines: [["M", "Entschuldigung, ist die Bank jetzt schon offen? Es ist doch schon neun Uhr."], ["F", "Heute ist Mittwoch, da öffnen wir erst um halb zehn."], ["M", "Ach so! Und morgen, am Donnerstag?"], ["F", "Am Donnerstag öffnen wir schon um halb neun."]] },
          { q: "Was kostet der Tisch?", o: ["45 Euro.", "54 Euro.", "65 Euro."], a: 0,
            lines: [["F", "Guten Tag, ich rufe wegen des Tisches an. Kostet er wirklich fünfundsechzig Euro?"], ["M", "Nein, das war der alte Preis. Jetzt möchte ich nur noch vierundfünfzig Euro."], ["F", "Hm, ich kann Ihnen fünfundvierzig Euro geben und ihn heute abholen."], ["M", "Okay, abgemacht: fünfundvierzig Euro!"]] },
          { q: "Wo liegt das Wörterbuch?", o: ["Auf dem Schreibtisch.", "Im Regal.", "In der Tasche."], a: 2,
            lines: [["M", "Sara, wo ist mein Wörterbuch? Es liegt nicht auf dem Schreibtisch."], ["F", "Schau mal im Regal neben dem Fenster."], ["M", "Da ist es auch nicht … Ach, warte! Ich hatte es gestern im Kurs dabei. Ja, hier ist es – in meiner Tasche!"]] },
          { q: "Wann treffen sich die beiden?", o: ["Am Freitag.", "Am Samstag.", "Am Sonntag."], a: 1,
            lines: [["M", "Clara, wollen wir am Freitagabend ins Konzert gehen?"], ["F", "Am Freitag muss ich leider lange arbeiten. Geht es bei dir auch am Wochenende?"], ["M", "Am Sonntag besuche ich meine Eltern, aber am Samstag habe ich den ganzen Tag Zeit."], ["F", "Super, dann machen wir das am Samstag!"]] }
        ],
        teil2: [
          { q: "Der Bus nach Lübeck fährt heute von Bussteig 4.", a: true,
            lines: [["D", "Achtung, eine Durchsage für die Fahrgäste nach Lübeck: Der Bus um elf Uhr dreißig fährt heute nicht von Bussteig zwei, sondern von Bussteig vier. Bitte steigen Sie an Bussteig vier ein."]] },
          { q: "Im Kaufhaus kann man heute bis 20 Uhr einkaufen.", a: false,
            lines: [["D", "Liebe Kundinnen und Kunden, heute ist Heiligabend. Unser Kaufhaus schließt daher schon um vierzehn Uhr. Ab dem siebenundzwanzigsten Dezember sind wir wieder bis zwanzig Uhr für Sie da."]] },
          { q: "Herr Bergmann soll zum Empfang kommen.", a: true,
            lines: [["D", "Achtung, Herr Thomas Bergmann, bitte kommen Sie zum Empfang im Erdgeschoss. Ihre Familie wartet dort auf Sie. Herr Bergmann, bitte zum Empfang."]] },
          { q: "Im Zug gibt es heute warmes Essen im Bordrestaurant.", a: false,
            lines: [["D", "Liebe Fahrgäste, herzlich willkommen im ICE nach Frankfurt. Das Bordrestaurant ist heute leider geschlossen. Kalte Getränke und belegte Brötchen bekommen Sie aber am Platz."]] }
        ],
        teil3: [
          { q: "Wie ist die neue Hausnummer von Frau Beck?", o: ["17.", "70.", "71."], a: 0,
            lines: [["F", "Hallo, hier ist Katja Beck. Ich habe eine neue Adresse und wollte sie Ihnen schnell durchgeben: Ich wohne jetzt in der Gartenstraße siebzehn. Nicht siebzig – siebzehn, eins sieben. Vielen Dank und auf Wiederhören!"]] },
          { q: "Wann ist das Buch angekommen?", o: ["Am Dienstag.", "Am Mittwoch.", "Am Donnerstag."], a: 1,
            lines: [["M", "Guten Tag, Herr König, hier ist die Buchhandlung Stern. Das Buch, das Sie am Dienstag bestellt haben, ist heute schon angekommen! Sie können es heute, am Mittwoch, bis achtzehn Uhr abholen oder natürlich auch am Donnerstag."]] },
          { q: "Was hat Paul vergessen?", o: ["Seinen Schlüssel.", "Seine Brille.", "Seinen Regenschirm."], a: 1,
            lines: [["F", "Hi Paul, hier ist Nina. Danke für den schönen Abend gestern! Du hast deinen Regenschirm mitgenommen, aber deine Brille liegt noch hier auf dem Küchentisch. Ich bringe sie dir morgen mit, okay? Tschüss!"]] },
          { q: "Wo findet der Yogakurs heute statt?", o: ["Im Sportzentrum.", "Im Park.", "In der Schule."], a: 0,
            lines: [["F", "Liebe Kursteilnehmer, hier ist Jana vom Yogakurs. Eigentlich wollten wir heute im Park üben, aber es ist leider zu kalt. Wir treffen uns deshalb im Sportzentrum, Raum zwei. Nicht in der Schule, da ist heute zu. Bis um sechs!"]] },
          { q: "Welche Nummer soll Frau Hartmann anrufen?", o: ["28 49 16", "28 94 16", "82 49 16"], a: 0,
            lines: [["M", "Guten Tag, Frau Hartmann, hier ist die Autowerkstatt Müller. Ihr Auto ist fertig! Bitte rufen Sie uns kurz an und sagen Sie uns, wann Sie es abholen möchten. Unsere Nummer ist: achtundzwanzig, neunundvierzig, sechzehn. Ich wiederhole: achtundzwanzig, neunundvierzig, sechzehn. Danke!"]] }
        ]
      },
      lesen: {
        teil1: [
          { title: "E-Mail", text: "Lieber Tom,\nvielen Dank für die schönen Fotos aus Wien! Wir sind jetzt seit drei Tagen wieder zu Hause in München. Der Urlaub in den Bergen war wunderbar, aber leider hat es am letzten Tag viel geregnet. Nächste Woche habe ich noch frei. Hast du am Mittwoch Zeit für ein Abendessen? Ich koche gern etwas für uns!\nLiebe Grüße\nHannah",
            items: [["Hannah ist im Moment in München.", true], ["Im Urlaub war das Wetter jeden Tag gut.", false]] },
          { title: "Brief von der Hausverwaltung", text: "Sehr geehrte Mieterinnen und Mieter,\nam Dienstag, 18. November, von 9 bis 12 Uhr haben wir kein Wasser im Haus, denn wir reparieren die Rohre im Keller. Bitte stellen Sie vorher etwas Wasser bereit. Ab 12 Uhr funktioniert wieder alles normal. Bei Fragen rufen Sie uns bitte unter 030 44 55 66 an.\nIhre Hausverwaltung",
            items: [["Am 18. November gibt es am Vormittag kein Wasser.", true], ["Die Reparatur dauert den ganzen Tag.", false], ["Die Rohre werden im Keller repariert.", true]] }
        ],
        teil2: [
          { q: "Sie möchten am Sonntag günstig frühstücken gehen.",
            ads: [["Café Morgensonne", "Jeden Sonntag großes Frühstücksbuffet: 9–13 Uhr\nNur 11 € pro Person, Kaffee inklusive!"], ["Restaurant Goldener Löwe", "Warme Küche täglich 12–22 Uhr\nSonntagsmenü (Suppe + Hauptgericht): 24 €"]], a: 0,
            why: "Nur das Café Morgensonne bietet am Sonntag Frühstück an." },
          { q: "Sie möchten ein Fahrrad für einen Tag mieten.",
            ads: [["Rad-Shop Mitte", "Neue Fahrräder und E-Bikes kaufen!\nGroße Auswahl, Beratung Mo–Sa 10–18 Uhr"], ["Stadtrad Verleih", "Fahrräder zum Mieten am Hauptbahnhof\n1 Tag: 12 € · Wochenende: 20 €"]], a: 1,
            why: "„Verleih“ und „zum Mieten“ bedeuten mieten. Der Rad-Shop verkauft nur Fahrräder." },
          { q: "Sie suchen eine kleine Wohnung mit Balkon. Sie können maximal 700 Euro bezahlen.",
            ads: [["Immobilien-Portal", "2-Zimmer-Wohnung, 50 m², Balkon, ruhige Lage.\nMiete: 650 € warm. Ab 1. Mai frei."], ["Wohnen-direkt.de", "3-Zimmer-Wohnung im Zentrum, großer Balkon, 80 m².\nMiete: 920 € kalt."]], a: 0,
            why: "Die erste Wohnung hat einen Balkon und kostet 650 €, also unter 700 €." },
          { q: "Sie möchten online Zugtickets nach Hamburg kaufen.",
            ads: [["www.bahn-reisen-info.de", "Fahrpläne, Tickets und Sparpreise für ganz Deutschland.\nDirekt online buchen und aufs Handy laden."], ["www.hamburg-kultur.de", "Theater, Musicals und Konzerte in Hamburg.\nTickets für Veranstaltungen ab 19 €."]], a: 0,
            why: "Nur die erste Seite verkauft Zugtickets; die zweite ist für Kultur und Konzerte." },
          { q: "Ihre Tochter (7 Jahre) möchte schwimmen lernen.",
            ads: [["Schwimmclub Nord", "Schwimmkurse für Kinder von 5 bis 10 Jahren\nDienstag und Donnerstag, 16–17 Uhr"], ["Aquafit-Studio", "Wassergymnastik und Schwimmtraining für Erwachsene\nAb 18 Jahren, abends ab 19 Uhr"]], a: 0,
            why: "Der Schwimmclub Nord hat Kurse für Kinder von 5 bis 10 Jahren." }
        ],
        teil3: [
          { place: "An der Tür einer Bäckerei", sign: "Bäckerei Braun\nWir machen Urlaub!\nVom 4. bis 16. August geschlossen.\nAb Montag, 18. August, sind wir wieder da.", q: "Am 10. August können Sie hier Brot kaufen.", a: false,
            why: "Vom 4. bis 16. August hat die Bäckerei Urlaub und ist geschlossen." },
          { place: "Im Museum", sign: "Fotografieren ohne Blitz erlaubt.\nEssen und Trinken in den Räumen verboten.", q: "Sie dürfen im Museum Fotos machen, aber ohne Blitz.", a: true,
            why: "Fotografieren ohne Blitz ist erlaubt." },
          { place: "An einer Arztpraxis", sign: "Praxis Dr. Sommer\nSprechstunde: Mo–Fr 8–12 Uhr\nMo, Di, Do auch 15–18 Uhr\nMittwochnachmittag geschlossen.", q: "Am Mittwoch um 16 Uhr können Sie zum Arzt gehen.", a: false,
            why: "Am Mittwochnachmittag ist die Praxis geschlossen." },
          { place: "Im Parkhaus", sign: "Erste Stunde kostenlos!\nJede weitere Stunde: 2 Euro.\nBitte vor der Ausfahrt am Automaten bezahlen.", q: "Wenn Sie 45 Minuten parken, müssen Sie nichts bezahlen.", a: true,
            why: "Die erste Stunde ist kostenlos." },
          { place: "Am Bahnhof", sign: "Aufzug zu Gleis 5 und 6 heute außer Betrieb.\nBitte benutzen Sie die Treppe.", q: "Sie können heute mit dem Aufzug zu Gleis 5 fahren.", a: false,
            why: "„Außer Betrieb“ bedeutet: Der Aufzug funktioniert heute nicht." }
        ]
      },
      schreiben: {
        teil1: {
          text: "Ihr Freund Marco Rossi möchte einen Kochkurs an der Volkshochschule besuchen. Er wohnt in der Blumenstraße 22 in 80331 München. Seine E-Mail-Adresse ist m.rossi@mail.de. Marco isst kein Fleisch, darum wählt er den Kurs „Vegetarisch kochen“. Der Kurs beginnt am 14. Oktober.",
          task: "Helfen Sie Ihrem Freund und tragen Sie die fünf fehlenden Informationen in das Formular ein.",
          form: "Volkshochschule – Kursanmeldung",
          fields: [
            { label: "Familienname", given: "Rossi" },
            { label: "Vorname", a: ["Marco"] },
            { label: "Straße, Hausnummer", a: ["Blumenstraße 22", "Blumenstr. 22", "Blumenstrasse 22"] },
            { label: "PLZ, Wohnort", a: ["80331 München"], loose: ["münchen", "80331"] },
            { label: "E-Mail", a: ["m.rossi@mail.de"] },
            { label: "Kurs", choice: ["Italienisch kochen", "Vegetarisch kochen", "Backen für Anfänger"], a: ["Vegetarisch kochen"] },
            { label: "Kursbeginn", given: "14. Oktober" }
          ]
        },
        teil2: "einladung-geburtstag"
      },
      sprechen: {
        teil2: [
          { thema: "Wohnen", cards: [
            ["Zimmer", "Wie viele Zimmer hat deine Wohnung?", "Meine Wohnung hat drei Zimmer."],
            ["Balkon", "Hast du einen Balkon?", "Ja, ich habe einen kleinen Balkon."],
            ["Miete", "Wie hoch ist deine Miete?", "Ich zahle 650 Euro im Monat."],
            ["Küche", "Ist deine Küche groß?", "Nein, sie ist klein, aber sehr hell."],
            ["Nachbarn", "Wie sind deine Nachbarn?", "Meine Nachbarn sind sehr freundlich."],
            ["Stock", "In welchem Stock wohnst du?", "Ich wohne im zweiten Stock."]
          ] },
          { thema: "Urlaub", cards: [
            ["Meer", "Fährst du im Urlaub gern ans Meer?", "Ja, ich schwimme sehr gern im Meer."],
            ["Hotel", "Übernachtest du lieber im Hotel oder in einer Ferienwohnung?", "Ich schlafe lieber im Hotel."],
            ["Wann", "Wann machst du deinen nächsten Urlaub?", "Im August mache ich zwei Wochen Urlaub."],
            ["Koffer", "Was nimmst du immer im Koffer mit?", "Ich nehme immer ein gutes Buch und meine Kamera mit."],
            ["Flugzeug", "Fliegst du gern mit dem Flugzeug?", "Ja, aber für kurze Strecken fahre ich lieber mit dem Zug."],
            ["Land", "Welches Land möchtest du gern besuchen?", "Ich möchte gern einmal nach Österreich fahren."]
          ] }
        ],
        teil3: [
          ["☂️", "Regenschirm", "Kannst du mir bitte deinen Regenschirm leihen?", "Ja, natürlich, hier ist er."],
          ["🥛", "Wasser", "Gib mir bitte ein Glas Wasser.", "Gern, einen Moment."],
          ["📷", "Kamera", "Können Sie bitte ein Foto von uns machen?", "Ja, sehr gern! Lächeln, bitte."],
          ["🚪", "Tür", "Mach bitte die Tür zu, es ist kalt.", "Okay, mache ich sofort."],
          ["🍰", "Kuchen", "Ich hätte gern ein Stück Kuchen, bitte.", "Gern. Möchten Sie auch einen Kaffee dazu?"],
          ["🔌", "Ladegerät", "Kannst du mir bitte dein Ladegerät geben?", "Ja, klar, es liegt auf dem Tisch."]
        ]
      }
    }
  ];

  /* Short messages for Schreiben Teil 2. `du` marks an informal message (du, Liebe/Lieber …, Viele Grüße). */
  const letters = {
    "krank-kurs": {
      title: "Krank – kein Deutschkurs",
      task: "Sie sind krank und können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Lehrerin, Frau Wagner, eine E-Mail.",
      points: ["Warum schreiben Sie?", "Fragen Sie nach den Hausaufgaben.", "Wann kommen Sie wieder?"],
      translation: "You are ill and can’t go to your German class tomorrow. Email your teacher, Ms Wagner: say why you are writing, ask about the homework, and say when you will be back.",
      du: false,
      model: "Liebe Frau Wagner,\nleider bin ich krank und kann morgen nicht zum Deutschkurs kommen. Ich habe Fieber. Welche Hausaufgaben haben wir? Können Sie mir bitte schreiben? Am Montag komme ich wieder.\nViele Grüße\nNoa"
    },
    "umzug": {
      title: "Umzug – Hilfe gesucht",
      task: "Sie haben eine neue Wohnung und ziehen am Samstag um. Schreiben Sie Ihrem Freund Max eine Nachricht.",
      points: ["Erzählen Sie von der Wohnung.", "Bitten Sie Max um Hilfe.", "Sagen Sie: Wann und wo?"],
      translation: "You have a new flat and are moving on Saturday. Write to your friend Max: tell him about the flat, ask him for help, and say when and where.",
      du: true,
      model: "Lieber Max,\nich habe eine neue Wohnung! Sie hat drei Zimmer und einen Balkon. Am Samstag ziehe ich um. Kannst du mir bitte helfen? Komm bitte um zehn Uhr in die Gartenstraße 5. Danke!\nViele Grüße\nNoa"
    },
    "arzt": {
      title: "Termin beim Arzt absagen",
      task: "Sie haben am Freitag einen Termin beim Arzt, aber Sie können nicht kommen. Schreiben Sie eine E-Mail an die Praxis.",
      points: ["Entschuldigen Sie sich.", "Nennen Sie einen Grund.", "Bitten Sie um einen neuen Termin."],
      translation: "You have a doctor’s appointment on Friday but can’t go. Write to the practice: apologise, give a reason, and ask for a new appointment.",
      du: false,
      model: "Sehr geehrte Damen und Herren,\nes tut mir leid, aber ich kann am Freitag nicht zum Termin kommen. Ich muss arbeiten. Können Sie mir bitte einen neuen Termin geben? Am Montag oder Dienstag habe ich Zeit.\nMit freundlichen Grüßen\nNoa Levi"
    },
    "kino-absagen": {
      title: "Kino absagen",
      task: "Sie wollten am Samstag mit Ihrer Freundin Julia ins Kino gehen. Sie können aber nicht. Schreiben Sie Julia eine Nachricht.",
      points: ["Entschuldigen Sie sich.", "Warum können Sie nicht?", "Machen Sie einen neuen Vorschlag."],
      translation: "You planned to go to the cinema with your friend Julia on Saturday but can’t. Write to Julia: apologise, say why, and suggest another time.",
      du: true,
      model: "Liebe Julia,\nes tut mir leid, aber ich kann am Samstag nicht ins Kino gehen. Meine Mutter hat Geburtstag und ich fahre zu meinen Eltern. Hast du am Sonntagabend Zeit? Dann gehen wir zusammen!\nLiebe Grüße\nNoa"
    },
    "sprachschule": {
      title: "Fragen an die Sprachschule",
      task: "Sie möchten einen Deutschkurs für Anfänger machen. Schreiben Sie eine E-Mail an die Sprachschule „Deutsch aktiv“.",
      points: ["Sagen Sie, warum Sie schreiben.", "Fragen Sie nach Kursen am Abend.", "Fragen Sie nach dem Preis."],
      translation: "You want to take a beginners’ German course. Email the language school: say why you are writing, ask about evening classes, and ask about the price.",
      du: false,
      model: "Sehr geehrte Damen und Herren,\nich möchte gern einen Deutschkurs für Anfänger machen. Ich arbeite bis 17 Uhr. Haben Sie auch Kurse am Abend? Und was kostet ein Kurs?\nMit freundlichen Grüßen\nNoa Levi"
    },
    "heizung": {
      title: "Heizung kaputt",
      task: "Die Heizung in Ihrer Wohnung ist kaputt. Schreiben Sie an Ihren Vermieter, Herrn Schulz.",
      points: ["Was ist das Problem?", "Seit wann?", "Bitten Sie um einen Termin mit einem Techniker."],
      translation: "The heating in your flat is broken. Write to your landlord, Mr Schulz: describe the problem, say since when, and ask for an appointment with a technician.",
      du: false,
      model: "Sehr geehrter Herr Schulz,\ndie Heizung in meiner Wohnung ist kaputt. Seit Montag ist es sehr kalt. Kann bitte ein Techniker kommen? Ich bin jeden Tag ab 16 Uhr zu Hause.\nMit freundlichen Grüßen\nNoa Levi"
    },
    "einladung-geburtstag": {
      title: "Einladung zum Geburtstag",
      task: "Sie haben nächste Woche Geburtstag und machen eine kleine Party. Schreiben Sie Ihrer Freundin Laura eine Nachricht.",
      points: ["Laden Sie Laura ein.", "Sagen Sie: Wann und wo ist die Party?", "Was soll Laura mitbringen?"],
      translation: "It is your birthday next week and you are having a small party. Write to your friend Laura: invite her, say when and where the party is, and say what she should bring.",
      du: true,
      model: "Liebe Laura,\nnächste Woche habe ich Geburtstag und mache eine kleine Party! Ich möchte dich gern einladen. Die Party ist am Samstag um 19 Uhr bei mir zu Hause. Kannst du bitte einen Salat mitbringen? Ich freue mich auf dich!\nLiebe Grüße\nNoa"
    },
    "hotel-buchen": {
      title: "Zimmer im Hotel buchen",
      task: "Sie möchten im Juli drei Nächte in Hamburg bleiben. Schreiben Sie eine E-Mail an das Hotel „Alsterblick“.",
      points: ["Wann kommen Sie und wie lange bleiben Sie?", "Was für ein Zimmer brauchen Sie?", "Fragen Sie nach dem Preis mit Frühstück."],
      translation: "You want to stay three nights in Hamburg in July. Email Hotel Alsterblick: say when you arrive and how long you are staying, what kind of room you need, and ask for the price with breakfast.",
      du: false,
      model: "Sehr geehrte Damen und Herren,\nich möchte gern ein Einzelzimmer in Ihrem Hotel buchen. Ich komme am 10. Juli an und bleibe drei Nächte bis zum 13. Juli. Wie viel kostet das Zimmer pro Nacht mit Frühstück?\nMit freundlichen Grüßen\nNoa Levi"
    }
  };

  /* Examiner phrases for Sprechen Teil 1. */
  const teil1 = {
    keywords: ["Name?", "Alter?", "Land?", "Wohnort?", "Sprachen?", "Beruf?", "Hobby?"],
    intro: "Wir möchten uns kennenlernen. Erzählen Sie uns: Wer sind Sie?",
    model: "Mein Name ist Noa. Ich bin dreißig Jahre alt. Ich komme aus Israel und wohne in Haifa. Ich spreche Hebräisch, Englisch und ein bisschen Deutsch. Ich bin Ingenieurin von Beruf. Mein Hobby ist Lesen.",
    spell: ["Wie ist Ihr Familienname? Können Sie das bitte buchstabieren?", "Woher kommen Sie? Können Sie das bitte buchstabieren?", "Wo wohnen Sie? Können Sie das bitte buchstabieren?"],
    number: ["Haben Sie ein Handy? Wie ist bitte Ihre Nummer?", "Wie ist Ihre Hausnummer?", "Wie ist die Postleitzahl von Ihrem Wohnort?", "Wie viele Personen sind in Ihrem Deutschkurs?"]
  };

  /* Words for the spelling trainer: names, streets and places that the exam asks for. */
  const spellWords = ["Müller", "Schmidt", "Wagner", "Becker", "Schulz", "Hoffmann", "Krüger", "Weiß", "Yilmaz", "Novak", "Jansen", "Vogel", "Quast", "Zimmermann", "Köln", "Jena", "Würzburg", "Zwickau", "Bayreuth", "Hauptstraße", "Haifa", "Israel", "Amelie", "Fischer", "Schäfer", "Voigt", "Kowalski", "Petersen", "Ludwig", "Gruber"];

  /* How German letter names sound, so speech synthesis reads them like an examiner would. */
  const letterNames = { a: "A", b: "Be", c: "Ze", d: "De", e: "E", f: "Eff", g: "Ge", h: "Ha", i: "I", j: "Jott", k: "Ka", l: "Ell", m: "Emm", n: "Enn", o: "O", p: "Pe", q: "Ku", r: "Err", s: "Ess", t: "Te", u: "U", v: "Fau", w: "We", x: "Ix", y: "Üpsilon", z: "Zett", "ä": "Ä", "ö": "Ö", "ü": "Ü", "ß": "Eszett" };

  /* Common difficulties, collected from the official test description, Übungssatz 01
     (Prüferblätter and Leistungsbeispiele) and exam-prep guides. */
  const pitfalls = [
    { part: "Hören", icon: "🎧", title: "Every option is mentioned", text: "In Teil 1 and Teil 3 you usually hear all three options. Only one is the answer. Listen for words that change the answer: <i lang=\"de\">nicht …, sondern …</i>, <i lang=\"de\">leider</i>, <i lang=\"de\">lieber</i>, <i lang=\"de\">doch</i>, <i lang=\"de\">nein, Entschuldigung …</i>" },
    { part: "Hören", icon: "1️⃣", title: "Teil 2 plays only once", text: "Announcements in Teil 2 are played once. Read all four statements before the audio starts. Underline the key information, such as a time, a platform or a place." },
    { part: "Hören", icon: "🔢", title: "Numbers back to front", text: "German says the ones before the tens: <i lang=\"de\">fünfundvierzig</i> = 45, not 54. Write the second number first while you listen. Phone numbers are often read in pairs." },
    { part: "Hören", icon: "🕧", title: "„halb acht“ is 7:30", text: "<i lang=\"de\">halb acht</i> means half an hour before eight. <i lang=\"de\">Viertel vor neun</i> = 8:45 and <i lang=\"de\">Viertel nach zwei</i> = 2:15. The exam also uses 24-hour times: <i lang=\"de\">vierzehn Uhr zehn</i> = 14:10." },
    { part: "Lesen", icon: "🔍", title: "Don’t match single words", text: "In Teil 2 both ads often use the same word, like <i lang=\"de\">Wetter</i> or <i lang=\"de\">Wohnung</i>. Decide by the condition in the situation: the day, the price, new or used, buying or renting." },
    { part: "Lesen", icon: "🪧", title: "Small words on signs", text: "On signs, look closely at <i lang=\"de\">nur</i>, <i lang=\"de\">nicht</i>, <i lang=\"de\">ab</i>, <i lang=\"de\">bis</i>, <i lang=\"de\">außer</i> and days and times. <i lang=\"de\">Ruhetag</i> means closed and <i lang=\"de\">geöffnet</i> means open." },
    { part: "Schreiben", icon: "📝", title: "Form: copy exactly", text: "Teil 1 has five gaps worth one point each. Take the information from the text and copy names, numbers and dates exactly. Sometimes you need to tick a box instead of writing." },
    { part: "Schreiben", icon: "✉️", title: "All three points = 9 of 10", text: "Each content point in Teil 2 is worth 3 points. A missing point costs a lot more than a grammar mistake. Write one or two simple sentences for each point. A longer text does not earn extra points." },
    { part: "Schreiben", icon: "🤝", title: "du or Sie, greeting and closing", text: "One point is for the form of the message. Use a greeting and a closing that fit the person, and use <i lang=\"de\">du</i> or <i lang=\"de\">Sie</i> all the way through. Friend: <i lang=\"de\">Liebe Anna, … Viele Grüße</i>. Office: <i lang=\"de\">Sehr geehrte Damen und Herren, … Mit freundlichen Grüßen</i>." },
    { part: "Sprechen", icon: "🔤", title: "Spelling and numbers", text: "In Teil 1 the examiner asks you to spell a name or place and to say a number, such as a phone number or postcode. Each is worth a point. Practise the German alphabet, especially <i lang=\"de\">E/I, J, V/W, Y, Z, ß</i>." },
    { part: "Sprechen", icon: "❓", title: "Teil 2: ask a real question", text: "Use the word on your card in a question about the topic. A W-question or a yes/no question both work. Then answer your partner’s question in a full, simple sentence. Each question is worth 2 points and each answer 1." },
    { part: "Sprechen", icon: "🙏", title: "Teil 3: a request, not a question", text: "Make a request about the picture: <i lang=\"de\">Gib mir bitte …</i> / <i lang=\"de\">Können Sie mir bitte … geben?</i> If you only ask <i lang=\"de\">Hast du einen Stift?</i>, the examiner asks you to try again. You can react without words, for example by handing the thing over." },
    { part: "Sprechen", icon: "👂", title: "Being understood matters most", text: "Examiners score whether you can be understood, not how many mistakes you make. If you don’t understand, ask: <i lang=\"de\">Wie bitte? Können Sie das bitte wiederholen?</i>" }
  ];

  /* High-frequency vocabulary from Lesen Teil 3 signs and Hören Teil 2 announcements. */
  const signVocab = [
    ["Ruhetag", "day closed", "Montag ist Ruhetag."],
    ["außer Betrieb", "out of order", "Der Aufzug ist heute außer Betrieb."],
    ["geöffnet", "open", "Mo–Fr von 9 bis 18 Uhr geöffnet."],
    ["geschlossen", "closed", "Das Schwimmbad ist heute geschlossen."],
    ["Eintritt frei", "free entry", "Am Sonntag ist der Eintritt frei."],
    ["kostenlos", "free of charge", "Die erste Stunde im Parkhaus ist kostenlos."],
    ["ermäßigt", "reduced / discounted", "Kinder und Studierende zahlen ermäßigt."],
    ["verboten", "forbidden / not allowed", "Essen und Trinken sind hier verboten."],
    ["erlaubt", "allowed", "Fotografieren ohne Blitz erlaubt."],
    ["nur Barzahlung", "cash only", "In diesem Café ist leider nur Barzahlung möglich."],
    ["im Angebot", "on sale / special offer", "Heute sind alle Jacken im Angebot."],
    ["Verspätung", "delay", "Der Zug nach Kiel hat 20 Minuten Verspätung."],
    ["fällt aus", "is cancelled", "Der Kurs am Donnerstag fällt leider aus."],
    ["Gleis / Bussteig", "platform / bus bay", "Der Bus fährt heute von Bussteig 4."],
    ["Umleitung", "detour / diversion", "Wegen Bauarbeiten gibt es eine Umleitung."],
    ["Voranmeldung", "advance registration", "Teilnahme nur mit Voranmeldung."],
    ["Notdienst", "emergency service", "Notdienst: Apotheke am Bahnhof."],
    ["von … bis …", "from … until …", "Geöffnet von 8 Uhr bis 19 Uhr."],
    ["außer", "except", "Täglich geöffnet außer sonntags."],
    ["Ausgang / Eingang", "exit / entrance", "Bitte gehen Sie zu Ausgang C 4."],
    ["Aufzug / Treppe", "elevator / stairs", "Bitte benutzen Sie die Treppe."],
    ["Kasse", "checkout / ticket office", "Bitte geben Sie die Flaschen an der Kasse ab."],
    ["Sonderpreis", "special price", "Nur heute zum Sonderpreis: 19 Euro."],
    ["Ausverkauf", "clearance sale", "Großer Ausverkauf – alles 30 % billiger!"]
  ];

  return { sets, letters, teil1, spellWords, letterNames, pitfalls, signVocab };
})();
