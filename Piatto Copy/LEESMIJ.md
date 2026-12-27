# Kookkompas · weekplanner

Open index.html rechtstreeks. Het kookomslag opent met de knop Open weekplanner. Alle code die de planner nodig heeft staat in dit bestand. Een internetverbinding is alleen nodig om prijsbronnen te openen.

Kies je voorkeuren en klik op Maak weekplanning, Weekplanning of Boodschappen. De planner maakt dan zeven avondmaaltijden. Klik op een gerecht voor hoeveelheden, kosten, kookstappen en alternatieven. Instellingen en vinkjes worden waar mogelijk lokaal bewaard.

De planner combineert vaste recepten met variaties uit keukenrecepten. Bij onverenigbare beperkingen, bijvoorbeeld als alle ingrediënten zijn uitgesloten, geeft hij een melding. Allergieën worden niet genegeerd. Controleer altijd verpakkingen op allergenen. Het weekbedrag is een schatting met modelverpakkingen en opgezochte prijsreferenties.

## Bronbestanden wijzigen

prijzen.js bevat de referentieprijzen en links. gerechten.js bevat de vaste recepten. variaties.js bevat de combinatieregels. planner.js bevat de interface en planning. template.html bevat de HTML-opmaak.

Na wijzigingen kan `python3 build.py` het zelfstandige index.html opnieuw opbouwen. Python is alleen nodig voor het opnieuw bouwen.

## Afwisseling

De planner weegt herhaling van eiwitbronnen, peulvruchten, groenten, zetmeelbronnen en keukens mee. Hij vergelijkt complete weken met je budget en gebruikt extra ruimte waar dat de variatie helpt. Een budget hoeft niet volledig op. Bij strenge filters kan herhaling nodig zijn. De vorige week wordt bij herplanning waar mogelijk lokaal bewaard onder piattoVorigeWeek.
