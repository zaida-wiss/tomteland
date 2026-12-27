# Ordlista – Tomteland

Levande domänordlista för spelutvecklingen. Uppdateras löpande när begrepp beslutas. Senaste godkända beslut i docs/DECISIONS.md gäller vid konflikt. Definitionerna nedan är arbetsdefinitioner, inte nya spelregler.

| Begrepp | Betydelse |
|---|---|
| Tomteland | Spelets fiktiva julvärld. |
| Spelare | Person som deltar via egen enhet. |
| Berättaren | Alv utanför tomtebyn som berättar för spelarna. Inte en av de 30 nissarna. Intervjuar nissarna. Kallas inte ”spelledare”. |
| Spelansvarig | Den person som styr TV:n om det behövs. Skild från Berättaren, som är en karaktär i spelet. |
| Nisse | Karaktär i spelvärlden, spelad av en deltagare eller styrd av spelet. |
| Mysterium | Berättelsens gåta med en logiskt sammanhängande, fastställd lösning. |
| Ledtråd | Information som hjälper spelarna att undersöka mysteriet. |
| Spelrunda | Ett huvudkapitel i mysteriet. De tio minispelen är spelrundorna och ersätter de tidigare fem huvudrundorna (beslut 2026-12-20). |
| Plats | En av de tio platserna i Tomteland (till exempel skogsstigen). Man spelar ett minispel på varje plats (beslut 2026-12-20). Skild från minispelet: platsen är var man är. |
| Minispel | Avgränsad utmaning på en plats, till exempel Julcharader. Ett minispel är en spelrunda; de tio minispelen ersätter de fem huvudrundorna (beslut 2026-12-20). Har en pott på 50 tomtepengar per spelare som delas ut när hela minispelet är slut (beslut 2026-12-20). Rita-gissa ger i stället 50 per rätt gissning (beslut 2026-12-26), och julcharader 50 per rätt gissning som delas ut efter minispelet (beslut 2026-12-27). |
| Omgång | En del av ett minispel, till exempel en omgång i Julcharader. Olika spelare kan ha tur i olika omgångar. Hela spelet, från rum till avslöjande, kallas bara spel (ordet spelomgång används inte). Ordet minirunda används inte. |
| Tur | En spelares del av en omgång i ett minispel, till exempel en spelares tur att gestalta i Julcharader. Ingen utdelning sker efter en omgång eller tur, bara efter hela minispelet. |
| Tomtepengar | Individuell spelvaluta. Allt som rör pengar i spelet (intjäning, köp, bud, avgifter, saldo) kallas tomtepengar. Ordet "ekonomi" används inte om spelet, eftersom det lätt förväxlas med vad det kostar att driva projektet. |
| Poängställning | Spelarrutnätet på TV:n, sorterat efter saldo av tomtepengar (mest överst) med placeringsnummer i kanten. Poängen räknas i tomtepengar; det finns ingen separat poäng. Den avgör inte vem som vinner, men saldot avgör vid flera rätta slutgissningar (beslut 2026-12-20). |
| Kostnad (drift) | Vad det kostar att driva projektet: hosting, databas och tjänster. Skilt från tomtepengar. Kravet är gratis drift. |
| Fördel | Spelmekanisk förmån som kan användas enligt spelets regler. |
| Tjuvkika | Fördel som man bjuder på: man väljer en spelare och får dennes nyaste ledtråd som man inte redan har. |
| Spelsession | Ett pågående gemensamt spel med bevarat tillstånd. |
| Storskärm | Gemensam visningsyta för berättelse och spelmoment. |
| Vuxen eller barn | Spelarens eget val när nissen skapas. Styr hur svåra uppgifterna är. Inte samma sak som jargongen, som gäller hela spelet. |
| Jargong | Läge: barnvänligt, traditionellt eller busigt. Valet är pausat; spelet använder barnvänligt. |
| Final | Avslutande moment med lösningsförslag och avslöjande. |
| Spelmotor | Regler och logik som driver spelet. |
| Mysterievalidering | Kontroll av att mysteriet är logiskt sammanhängande och lösbart. |
| Återinträde | När en frånkopplad spelare återgår till aktivt deltagande. |
| Detektivstugan | Steget efter auktionen i varje varv, där man ringer samtal och får ledtrådar. Högst 5 minuter eller tills alla tryckt Klar. |
| Varv | Auktion, detektivstugan, ny plats, minispel och resultat. |
| Detektivbok | Spelarens privata, bläddringsbara vy i mobilen med kartor, karaktärer, bevismaterial, berättarens sparade repliker, egna anteckningar och misstankemarkeringar. |
| Misstankegrad | Spelarens egen bedömning av hur misstänkt en person är, inte ett besked om mysteriets sanning. |
| Misstankemätare | Personlig indikator på hur misstänkt den egna nissen framstår enligt medspelarnas bedömningar, inte ett bevis om den låsta lösningen. |
| Relationskarta | Visuell nätverksgraf i detektivboken där nissarnas profilbilder länkas med linjer som visar kända relationer. |
| Spelpanel | Gemensam TV-vy som visar spelets progression, aktuell plats och pågående spelmoment. |
| Geografisk karta | Översikt över spelvärldens platser och byggnader, skild från relationskartan. |
| Bevismaterial | Material som spelaren kan granska för att bedöma ledtrådar och möjliga lösningar. |
| Spelarnisse | Färdigdesignad nisse som tilldelas en spelare och kombineras med spelarens ansikte. |
| Bynisse (NPC) | Fiktiv nisse som styrs av spelet och inte av en deltagare. |
| Hål (nissens ansiktshål) | Avlångt (oval) hål i den färdiga nissebilden. Spelarens foto syns bara genom hålet. Varje nisse har en egen hålform och ett eget läge (`web/src/elfHole.ts`). Beslut 2026-12-19. |
| Karaktärsblad | Gemensam visuell referens för flera nissars permanenta utseenden. |
| Designsystem | Gemensamma visuella regler och återanvändbara grafiska komponenter för TV och mobil. |
| MVP | Första spelbara versionen, avgränsad till 2–30 spelare (beslut 2026-12-20). |
| Redo | Spelarens knapptryck som visar att hen är med inför ett minispel. Minispelet startar när alla är redo (beslut 2026-12-19). |
| Starta ändå | Aktivt val där en strikt majoritet av samtliga spelare i sessionen, inklusive frånkopplade, startar ett minispel trots att inte alla är redo. Startar aldrig automatiskt. |
| Skärmlås (Wake Lock) | Webbläsarens funktion som hindrar skärmen från att slockna. Reservlösning på äldre enheter är en osynlig ljudlös video, därefter en uppmaning att stänga av automatiskt skärmlås. |
| Kompakt spelarlista | Smal lista uppe i mitten av TV:ns ram med spelarnas porträtt, namn, anslutningsprick och mynt med siffra. Syns hela spelet. |
| Stor spelarpanel | Större spelarpanel på TV:n med stora porträtt. Visas i lobbyn och mellan minispel, döljs under pågående minispel. |
| Huvudknapp | Den enda stora knappen på en mobilskärm, i guld, med kort text. Övriga val är diskreta symbolknappar. |
| Frostat glas | Panelmaterial: mörkt, halvgenomskinligt, med suddad bakgrund och tunn ljus kant. Används för alla paneler och skyltar på TV och mobil. |
| Nissekompis | Den andra spelaren vars svar du gissar i den aktuella frågan i Would you rather. |
| Startplats i Would you rather | Den svarta sjätte rutan där båda nissarna börjar varje fråga. Räknas aldrig som ett svar. |
| Spelarens riktiga namn | Namnet spelaren själv skriver och som visas först i presentationen. |
| Nissenamn | Nissens unika namn i rummet, valt eller slumpat ur spelets lista, eller egenskrivet. Visas inom citattecken i presentationen. |
| Roll i tomtebyn | Den funktion som nissen får genom lottning och som presenteras tillsammans med namnen. Skiljs från uppgifter i minispelen. |
| Bybo | En av tomtebyns exakt 30 nissar. Varje bybo har en egen roll i byn och kan vara spelad eller ospelad. |
| Anonymt tips | Samtal utan namn och roll som spelet ringer av sig självt och som bara ger en liten ledtråd. Varje spelare får ett på varje plats. Kallades även ”Dagens tips”. |
| Köpt samtal | Samtal som en spelare köper av en bybo. Bybon ringer upp med bild, och spelaren bedömer själv ledtrådens trovärdighet. |
| Uppdrag | Hemlig utmaning som en spelare köper och försöker utföra utan att någon trycker på Misstänkt-knappen eller använder Avslöja uppdrag. |
| Misstänkt-knappen | Gissning som alla kan göra på att en spelare utför ett uppdrag. Kostar 50 tomtepengar och ger 100 vid rätt. Skild från Avslöja uppdrag och från misstankegraden i detektivboken. |
| Avslöja uppdrag | Fördel som man bjuder på: man väljer en spelare och får säkert veta om hen har ett uppdrag, och då misslyckas det. |
