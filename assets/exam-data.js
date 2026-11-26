/* Sprechen! — original material for the Goethe-Zertifikat A1: Start Deutsch 1 mock exams.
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
          { q: "Wo ist die Toilette?", o: ["Im Erdgeschoss.", "Im ersten Stock.", "Im Keller."], a: 1,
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
            lines: [["D", "Eine Information für alle Fluggäste nach Wien: Ihr Flug startet heute nicht von Ausgang B zwölf, sondern von Ausgang C vier. Bitte gehen Sie jetzt zu Ausgang C vier."]] },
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
          ["✏️", "Bleistift", "Haben Sie bitte einen Bleistift für mich?", "Ja, hier, bitte."]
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
          { q: "Wie kommt die Frau zum Rathaus?", o: ["Mit dem Bus, Linie 5.", "Mit der Straßenbahn, Linie 3.", "Zu Fuß."], a: 1,
            lines: [["F", "Entschuldigung, wie komme ich zum Rathaus? Kann ich zu Fuß gehen?"], ["M", "Zu Fuß sind das dreißig Minuten. Nehmen Sie lieber die Straßenbahn, Linie drei. Der Bus Linie fünf fährt heute nicht."], ["F", "Danke schön!"]] }
        ],
        teil2: [
          { q: "Die U-Bahn fährt heute nur bis zum Hauptbahnhof.", a: true,
            lines: [["D", "Liebe Fahrgäste, wegen Bauarbeiten fährt die U-Bahn Linie zwei heute nur bis zum Hauptbahnhof. Bitte steigen Sie dort in den Bus um."]] },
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
            lines: [["F", "Guten Tag, hier ist die Volkshochschule. Sie haben nach dem Kochkurs gefragt. Letztes Jahr hat der Kurs hundertzwanzig Euro gekostet. Jetzt kostet er hundertfünfzig Euro. Das Essen ist im Preis. Bitte melden Sie sich bis Freitag an."]] },
          { q: "Wo ist der Schlüssel?", o: ["Im Briefkasten.", "Bei der Nachbarin.", "Im Auto."], a: 1,
            lines: [["F", "Hallo Schatz, ich bin's. Ich komme heute erst um acht nach Hause. Der Schlüssel ist nicht im Briefkasten. Ich habe ihn Frau Klein gegeben, unserer Nachbarin im ersten Stock. Bis heute Abend!"]] },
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
      model: "Liebe Frau Wagner,\nleider bin ich krank und kann morgen nicht zum Deutschkurs kommen. Ich habe Fieber. Welche Hausaufgaben haben wir? Können Sie mir bitte schreiben? Am Montag komme ich wieder.\nViele Grüße\nMotia"
    },
    "umzug": {
      title: "Umzug – Hilfe gesucht",
      task: "Sie haben eine neue Wohnung und ziehen am Samstag um. Schreiben Sie Ihrem Freund Max eine Nachricht.",
      points: ["Erzählen Sie von der Wohnung.", "Bitten Sie Max um Hilfe.", "Sagen Sie: Wann und wo?"],
      translation: "You have a new flat and are moving on Saturday. Write to your friend Max: tell him about the flat, ask him for help, and say when and where.",
      du: true,
      model: "Lieber Max,\nich habe eine neue Wohnung! Sie hat drei Zimmer und einen Balkon. Am Samstag ziehe ich um. Kannst du mir bitte helfen? Komm bitte um zehn Uhr in die Gartenstraße 5. Danke!\nViele Grüße\nMotia"
    },
    "arzt": {
      title: "Termin beim Arzt absagen",
      task: "Sie haben am Freitag einen Termin beim Arzt, aber Sie können nicht kommen. Schreiben Sie eine E-Mail an die Praxis.",
      points: ["Entschuldigen Sie sich.", "Nennen Sie einen Grund.", "Bitten Sie um einen neuen Termin."],
      translation: "You have a doctor’s appointment on Friday but can’t go. Write to the practice: apologise, give a reason, and ask for a new appointment.",
      du: false,
      model: "Sehr geehrte Damen und Herren,\nleider kann ich am Freitag nicht zum Termin kommen, denn ich muss arbeiten. Entschuldigung! Können Sie mir bitte einen neuen Termin geben? Am Montag oder Dienstag habe ich Zeit.\nMit freundlichen Grüßen\nMotia H."
    },
    "kino-absagen": {
      title: "Kino absagen",
      task: "Sie wollten am Samstag mit Ihrer Freundin Julia ins Kino gehen. Sie können aber nicht. Schreiben Sie Julia eine Nachricht.",
      points: ["Entschuldigen Sie sich.", "Warum können Sie nicht?", "Machen Sie einen neuen Vorschlag."],
      translation: "You planned to go to the cinema with your friend Julia on Saturday but can’t. Write to Julia: apologise, say why, and suggest another time.",
      du: true,
      model: "Liebe Julia,\nes tut mir leid, aber ich kann am Samstag nicht ins Kino gehen. Meine Mutter hat Geburtstag und ich fahre zu meinen Eltern. Hast du am Sonntagabend Zeit? Dann gehen wir zusammen!\nLiebe Grüße\nMotia"
    },
    "sprachschule": {
      title: "Fragen an die Sprachschule",
      task: "Sie möchten einen Deutschkurs für Anfänger machen. Schreiben Sie eine E-Mail an die Sprachschule „Deutsch aktiv“.",
      points: ["Sagen Sie, warum Sie schreiben.", "Fragen Sie nach Kursen am Abend.", "Fragen Sie nach dem Preis."],
      translation: "You want to take a beginners’ German course. Email the language school: say why you are writing, ask about evening classes, and ask about the price.",
      du: false,
      model: "Sehr geehrte Damen und Herren,\nich möchte gern einen Deutschkurs für Anfänger machen. Ich arbeite bis 17 Uhr. Haben Sie auch Kurse am Abend? Und was kostet ein Kurs?\nMit freundlichen Grüßen\nMotia H."
    },
    "heizung": {
      title: "Heizung kaputt",
      task: "Die Heizung in Ihrer Wohnung ist kaputt. Schreiben Sie an Ihren Vermieter, Herrn Schulz.",
      points: ["Was ist das Problem?", "Seit wann?", "Bitten Sie um einen Termin mit einem Techniker."],
      translation: "The heating in your flat is broken. Write to your landlord, Mr Schulz: describe the problem, say since when, and ask for an appointment with a technician.",
      du: false,
      model: "Sehr geehrter Herr Schulz,\ndie Heizung in meiner Wohnung ist kaputt. Seit Montag ist es sehr kalt. Kann bitte ein Techniker kommen? Ich bin jeden Tag ab 16 Uhr zu Hause.\nMit freundlichen Grüßen\nMotia H."
    }
  };

  /* Examiner phrases for Sprechen Teil 1. */
  const teil1 = {
    keywords: ["Name?", "Alter?", "Land?", "Wohnort?", "Sprachen?", "Beruf?", "Hobby?"],
    intro: "Wir möchten uns kennenlernen. Erzählen Sie uns: Wer sind Sie?",
    model: "Mein Name ist Motia. Ich bin dreißig Jahre alt. Ich komme aus Israel und wohne in Haifa. Ich spreche Hebräisch, Englisch und ein bisschen Deutsch. Ich bin Ingenieurin von Beruf. Mein Hobby ist Lesen.",
    spell: ["Wie ist Ihr Familienname? Können Sie das bitte buchstabieren?", "Woher kommen Sie? Können Sie das bitte buchstabieren?", "Wo wohnen Sie? Können Sie das bitte buchstabieren?"],
    number: ["Haben Sie ein Handy? Wie ist bitte Ihre Nummer?", "Wie ist Ihre Hausnummer?", "Wie ist die Postleitzahl von Ihrem Wohnort?", "Wie viele Personen sind in Ihrem Deutschkurs?"]
  };

  /* Words for the spelling trainer: names, streets and places that the exam asks for. */
  const spellWords = ["Müller", "Schmidt", "Wagner", "Becker", "Schulz", "Hoffmann", "Krüger", "Weiß", "Yilmaz", "Novak", "Jansen", "Vogel", "Quast", "Zimmermann", "Köln", "Jena", "Würzburg", "Zwickau", "Bayreuth", "Hauptstraße", "Haifa", "Israel", "Motia", "Fischer", "Schäfer", "Voigt", "Kowalski", "Petersen", "Ludwig", "Gruber"];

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

  return { sets, letters, teil1, spellWords, letterNames, pitfalls };
})();
