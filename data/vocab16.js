/* @@SLOWKA-BIZNES-WIECEJ: dopiski do istniejących talii biznesowych. Ładowane po biz-talia.js; tylko słówka, których nie ma w żadnej wcześniejszej talii (inaczej karta zmieniłaby id). */
const dopisz = (id, text) => { const d=VOCAB.find(x=>x.id===id); d.text=d.text.trim()+'\n'+text.trim(); };

dopisz('biz-firma',`
die Aktiengesellschaft~Aktiengesellschaften|spółka akcyjna|Die [Aktiengesellschaft] gibt neue Aktien aus.|Spółka akcyjna emituje nowe akcje.
die Zweigstelle~Zweigstellen|filia, oddział|Die Bank schließt eine [Zweigstelle].|Bank zamyka oddział.
der Familienbetrieb~Familienbetriebe|firma rodzinna|Der [Familienbetrieb] besteht seit 1950.|Firma rodzinna istnieje od 1950 roku.
die Geschäftsleitung~Geschäftsleitungen|kierownictwo firmy|Die [Geschäftsleitung] hat entschieden.|Kierownictwo zdecydowało.
die Unternehmenskultur~Unternehmenskulturen|kultura organizacyjna|Die [Unternehmenskultur] ist hier sehr offen.|Kultura organizacyjna jest tu bardzo otwarta.
die Zahlungsunfähigkeit|niewypłacalność|Der Firma droht die [Zahlungsunfähigkeit].|Firmie grozi niewypłacalność.
sich selbstständig machen|przejść na swoje|Er will sich [selbstständig] machen.|Chce przejść na swoje.
erwirtschaften|wypracować (zysk)|Die Firma konnte einen Gewinn [erwirtschaften].|Firma zdołała wypracować zysk.
`);
dopisz('biz-rynek',`
der Wettbewerbsvorteil~Wettbewerbsvorteile|przewaga konkurencyjna|Der Standort ist ein [Wettbewerbsvorteil].|Lokalizacja to przewaga konkurencyjna.
der Marktführer~Marktführer|lider rynku|Die Firma ist [Marktführer] in Europa.|Firma jest liderem rynku w Europie.
die Marktlücke~Marktlücken|nisza rynkowa, luka|Sie haben eine [Marktlücke] entdeckt.|Odkryli lukę na rynku.
die Sättigung|nasycenie (rynku)|Die [Sättigung] des Marktes bremst den Absatz.|Nasycenie rynku hamuje zbyt.
die Preisbildung|kształtowanie cen|Die [Preisbildung] folgt Angebot und Nachfrage.|Ceny kształtują się według popytu i podaży.
das Gleichgewicht~Gleichgewichte|równowaga|Der Markt findet sein [Gleichgewicht].|Rynek znajduje swoją równowagę.
die Kartellbehörde~Kartellbehörden|urząd antymonopolowy|Die [Kartellbehörde] prüft den Fall.|Urząd antymonopolowy bada sprawę.
die Preisabsprache~Preisabsprachen|zmowa cenowa|[Preisabsprachen] sind verboten.|Zmowy cenowe są zakazane.
die Konsumgüter|dobra konsumpcyjne|Die Preise für [Konsumgüter] steigen.|Ceny dóbr konsumpcyjnych rosną.
knapp werden|zaczynać brakować|Wohnungen [werden] in der Stadt [knapp].|W mieście zaczyna brakować mieszkań.
`);
dopisz('biz-marketing',`
der Bekanntheitsgrad|rozpoznawalność|Die Kampagne erhöht den [Bekanntheitsgrad].|Kampania zwiększa rozpoznawalność.
der Werbespot~Werbespots|spot reklamowy|Der [Werbespot] läuft jeden Abend.|Spot leci co wieczór.
das Plakat~Plakate|plakat, billboard|Überall hängen [Plakate].|Wszędzie wiszą plakaty.
der Slogan~Slogans|slogan|Der [Slogan] bleibt im Kopf.|Slogan zapada w pamięć.
der Stammkunde~Stammkunden|stały klient|[Stammkunden] bekommen einen Rabatt.|Stali klienci dostają rabat.
die Markteinführung~Markteinführungen|wprowadzenie na rynek|Die [Markteinführung] ist im Frühling.|Wprowadzenie na rynek nastąpi wiosną.
das Sonderangebot~Sonderangebote|oferta specjalna|Diese Woche gibt es ein [Sonderangebot].|W tym tygodniu jest oferta specjalna.
`);
dopisz('biz-finanse',`
der Zinssatz~Zinssätze|stopa procentowa|Der [Zinssatz] wurde gesenkt.|Stopę procentową obniżono.
die Sicherheit~Sicherheiten|zabezpieczenie; bezpieczeństwo|Die Bank verlangt [Sicherheiten].|Bank wymaga zabezpieczeń.
die Wertpapiere|papiery wartościowe|Er legt sein Geld in [Wertpapieren] an.|Lokuje pieniądze w papierach wartościowych.
die Geldanlage~Geldanlagen|lokata kapitału|Immobilien sind eine beliebte [Geldanlage].|Nieruchomości to popularna lokata.
die Mehrwertsteuer|VAT|Der Preis enthält die [Mehrwertsteuer].|Cena zawiera VAT.
die Steuererklärung~Steuererklärungen|zeznanie podatkowe|Ich muss noch die [Steuererklärung] machen.|Muszę jeszcze zrobić zeznanie.
die Steuerhinterziehung|uchylanie się od podatków|[Steuerhinterziehung] ist strafbar.|Uchylanie się od podatków jest karalne.
sich verschulden|zadłużać się|Viele Haushalte müssen sich [verschulden].|Wiele gospodarstw musi się zadłużać.
`);
dopisz('biz-koniunktura',`
das Wirtschaftswachstum|wzrost gospodarczy|Das [Wirtschaftswachstum] bleibt schwach.|Wzrost gospodarczy pozostaje słaby.
die Teuerung|drożyzna, wzrost cen|Die [Teuerung] belastet die Familien.|Drożyzna obciąża rodziny.
die Teuerungsrate~Teuerungsraten|tempo wzrostu cen|Die [Teuerungsrate] liegt bei drei Prozent.|Tempo wzrostu cen to trzy procent.
die Leitzinsen|podstawowe stopy procentowe|Die Zentralbank erhöht die [Leitzinsen].|Bank centralny podnosi stopy.
die Zentralbank~Zentralbanken|bank centralny|Die [Zentralbank] will die Preise stabil halten.|Bank centralny chce utrzymać stabilne ceny.
die Erhebung~Erhebungen|badanie statystyczne|Die [Erhebung] findet jedes Jahr statt.|Badanie odbywa się co roku.
der Vorjahresvergleich~Vorjahresvergleiche|porównanie rok do roku|Im [Vorjahresvergleich] ist das ein Plus.|Rok do roku to wzrost.
das Quartal~Quartale|kwartał|Im ersten [Quartal] sanken die Zahlen.|W pierwszym kwartale liczby spadły.
saisonbereinigt|oczyszczony z sezonowości|[Saisonbereinigt] ist die Zahl stabil.|Po oczyszczeniu z sezonowości liczba jest stabilna.
sich erholen von|podnosić się po|Die Wirtschaft muss sich von der Krise [erholen].|Gospodarka musi się podnieść po kryzysie.
`);
dopisz('biz-handel',`
die Einfuhr~Einfuhren|import, przywóz|Für die [Einfuhr] braucht man Papiere.|Do importu potrzebne są dokumenty.
der Handelspartner~Handelspartner|partner handlowy|Polen ist ein wichtiger [Handelspartner].|Polska to ważny partner handlowy.
die Handelsschranke~Handelsschranken|bariera handlowa|[Handelsschranken] werden abgebaut.|Bariery handlowe są znoszone.
der Freihandel|wolny handel|[Freihandel] hat Gewinner und Verlierer.|Wolny handel ma wygranych i przegranych.
der Zollsatz~Zollsätze|stawka celna|Die [Zollsätze] wurden erhöht.|Stawki celne podniesiono.
die Verlagerung~Verlagerungen|przeniesienie (produkcji)|Die [Verlagerung] ins Ausland spart Kosten.|Przeniesienie za granicę oszczędza koszty.
ausführen|eksportować; wykonywać|Das Land will mehr Waren [ausführen].|Kraj chce eksportować więcej towarów.
`);
dopisz('biz-praca',`
der Lebenslauf~Lebensläufe|życiorys, CV|Schicken Sie uns Ihren [Lebenslauf].|Proszę przysłać nam CV.
das Anschreiben~Anschreiben|list motywacyjny|Das [Anschreiben] sollte nur eine Seite haben.|List motywacyjny powinien mieć jedną stronę.
die Probezeit~Probezeiten|okres próbny|Die [Probezeit] dauert drei Monate.|Okres próbny trwa trzy miesiące.
die Lohnerhöhung~Lohnerhöhungen|podwyżka płacy|Ich bitte um eine [Lohnerhöhung].|Proszę o podwyżkę.
die Sozialabgaben|składki na ubezpieczenia społeczne|Die [Sozialabgaben] werden vom Lohn abgezogen.|Składki potrąca się z pensji.
der Fachkräftemangel|brak wykwalifikowanych pracowników|Der [Fachkräftemangel] bremst die Firmen.|Brak fachowców hamuje firmy.
die Kurzarbeit|skrócony czas pracy|Der Betrieb meldet [Kurzarbeit] an.|Zakład zgłasza skrócony czas pracy.
die Ausbildung~Ausbildungen|wykształcenie zawodowe|Er macht eine [Ausbildung] zum Koch.|Uczy się na kucharza.
`);
dopisz('biz-polityka',`
der Wähler~Wähler|wyborca|Die [Wähler] sind enttäuscht.|Wyborcy są rozczarowani.
die Volksabstimmung~Volksabstimmungen|referendum|In der Schweiz gibt es oft [Volksabstimmungen].|W Szwajcarii często są referenda.
die Partei~Parteien|partia|Die [Partei] hat Stimmen verloren.|Partia straciła głosy.
der Abgeordnete~Abgeordneten|poseł|Ein [Abgeordneter] stellt eine Frage.|Poseł zadaje pytanie.
die Mehrheit~Mehrheiten|większość|Die [Mehrheit] stimmt dafür.|Większość głosuje za.
der Haushaltsplan~Haushaltspläne|plan budżetu|Der [Haushaltsplan] wurde beschlossen.|Budżet został uchwalony.
die Staatsverschuldung|zadłużenie państwa|Die [Staatsverschuldung] steigt weiter.|Dług państwa dalej rośnie.
das Fürstentum~Fürstentümer|księstwo|Liechtenstein ist ein [Fürstentum].|Liechtenstein to księstwo.
der Beitritt~Beitritte|przystąpienie|Der [Beitritt] zur EU war 2004.|Przystąpienie do UE było w 2004.
abstimmen|głosować|Morgen werden die Bürger [abstimmen].|Jutro obywatele będą głosować.
`);
