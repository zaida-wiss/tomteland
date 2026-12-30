# ChatGPT-prompter till Rita-gissas bildkort · [#1046](https://github.com/zaida-wiss/tomteland/issues/1046)

[Till Rita-gissa](rita-gissa.md) · [Orden](RITA_GISSA_ORD.md)

20 ark med 16 bilder, för alla 316 ord. Ark 1–19 är de första 300 i listans ordning, ark 20 vardagsorden 201–216. Börja med ark 1 som prov.

## Så gör du

1. Öppna en ny chatt i ChatGPT och bifoga `web/public/bakgrunder/by.webp` som stilreferens.
2. Kopiera [grundprompten](#grundprompt) och klistra in listan för arket längst ned.
3. Kontrollera att varje sak går att känna igen i liten storlek, och be annars om en ny bild.
4. Spara som `ark-01.png` till `ark-20.png` med transparent bakgrund och skicka dem. De klipps med `python3 scripts/klipp-ark.py ark-02.png 2` (alla 20 är inlagda).
5. Kontrollera bildtjänstens villkor innan bilderna publiceras i det öppna repot.

Filnamn i spelet: `web/public/rita/<id>.webp`, där id är `vardag-N` eller `jul-N` (ordets plats i listan). Läggs en bild till ska id:t också in i `server/src/drawingPictures.ts`; ett test säger till.

## Grundprompt

```text
Create ONE image, square, PNG with a fully TRANSPARENT background (real alpha channel; do not paint a checkerboard, white or any backdrop).

LAYOUT: an invisible grid of 4 columns and 4 rows, sixteen equal cells. Exactly one isolated object centred in each cell, with clear transparent space around it. Objects never touch each other or cross cell edges. No lines, boxes, frames or panels.

PURPOSE: picture cards for a family drawing-and-guessing game. A small child must recognise each panel at 100x100 pixels. Therefore: ONE ordinary everyday thing filling most of its cell, seen from its most typical angle, thick clear silhouette, warm bright edges so that it is clear on a dark blue screen, no background, ground or cast shadow, no small details, no invented or magical variants. Clarity is more important than mood.

STYLE: softly painted warm Scandinavian Christmas storybook illustration, matching the attached reference. Cozy, never scary. No text, letters, numbers, captions, watermarks or frames.

The objects, row by row, left to right (the names are in Swedish):
[PASTE THE LIST HERE]
```

## Ark 1

```text
Panel 1: Katt
Panel 2: Hund
Panel 3: Häst
Panel 4: Ko
Panel 5: Gris
Panel 6: Får (djuret)
Panel 7: Kanin
Panel 8: Elefant
Panel 9: Giraff
Panel 10: Lejon
Panel 11: Apa
Panel 12: Orm
Panel 13: Fisk
Panel 14: Haj
Panel 15: Val (djuret)
Panel 16: Bläckfisk
```

Id: `vardag-1` till `vardag-16`.

## Ark 2

```text
Panel 1: Krabba
Panel 2: Sköldpadda
Panel 3: Groda
Panel 4: Anka
Panel 5: Höna
Panel 6: Uggla
Panel 7: Fjäril
Panel 8: Bi
Panel 9: Spindel
Panel 10: Myra
Panel 11: Snigel
Panel 12: Mask (daggmask)
Panel 13: Nyckelpiga
Panel 14: Krokodil
Panel 15: Dinosaurie
Panel 16: Mus
```

Id: `vardag-17` till `vardag-32`.

## Ark 3

```text
Panel 1: Igelkott
Panel 2: Räv
Panel 3: Björn
Panel 4: Äpple
Panel 5: Banan
Panel 6: Päron
Panel 7: Jordgubbe
Panel 8: Körsbär
Panel 9: Vindruvor
Panel 10: Citron
Panel 11: Ananas
Panel 12: Vattenmelon
Panel 13: Morot
Panel 14: Tomat
Panel 15: Gurka
Panel 16: Majs
```

Id: `vardag-33` till `vardag-48`.

## Ark 4

```text
Panel 1: Svamp
Panel 2: Potatis
Panel 3: Lök
Panel 4: Ägg
Panel 5: Ost
Panel 6: Bröd
Panel 7: Smörgås
Panel 8: Korv
Panel 9: Hamburgare
Panel 10: Pizza
Panel 11: Spaghetti
Panel 12: Glass
Panel 13: Tårta
Panel 14: Munk
Panel 15: Klubba
Panel 16: Popcorn
```

Id: `vardag-49` till `vardag-64`.

## Ark 5

```text
Panel 1: Pannkaka
Panel 2: Hus
Panel 3: Dörr
Panel 4: Fönster
Panel 5: Trappa
Panel 6: Skorsten
Panel 7: Säng
Panel 8: Stol
Panel 9: Bord
Panel 10: Soffa
Panel 11: Lampa
Panel 12: Spegel
Panel 13: Klocka
Panel 14: Tavla
Panel 15: Matta
Panel 16: Gardin
```

Id: `vardag-65` till `vardag-80`.

## Ark 6

```text
Panel 1: Badkar
Panel 2: Toalett
Panel 3: Dusch
Panel 4: Tandborste
Panel 5: Tvål
Panel 6: Handduk
Panel 7: Kam (hårkam)
Panel 8: Sax
Panel 9: Penna
Panel 10: Bok
Panel 11: Papper
Panel 12: Sudd
Panel 13: Linjal
Panel 14: Ryggsäck
Panel 15: Väska
Panel 16: Kopp
```

Id: `vardag-81` till `vardag-96`.

## Ark 7

```text
Panel 1: Glas (dricksglas)
Panel 2: Tallrik
Panel 3: Gaffel
Panel 4: Sked
Panel 5: Kniv
Panel 6: Kastrull
Panel 7: Stekpanna
Panel 8: Tekanna
Panel 9: Flaska
Panel 10: Burk
Panel 11: Kylskåp
Panel 12: Spis
Panel 13: Brödrost
Panel 14: Bil
Panel 15: Buss
Panel 16: Tåg
```

Id: `vardag-97` till `vardag-112`.

## Ark 8

```text
Panel 1: Cykel
Panel 2: Båt
Panel 3: Flygplan
Panel 4: Helikopter
Panel 5: Raket
Panel 6: Traktor
Panel 7: Lastbil
Panel 8: Brandbil
Panel 9: Motorcykel
Panel 10: Sparkcykel
Panel 11: Segelbåt
Panel 12: Ubåt
Panel 13: Luftballong
Panel 14: Tält
Panel 15: Väg
Panel 16: Bro
```

Id: `vardag-113` till `vardag-128`.

## Ark 9

```text
Panel 1: Trafikljus
Panel 2: Sol
Panel 3: Måne
Panel 4: Moln
Panel 5: Regn
Panel 6: Regnbåge
Panel 7: Blixt
Panel 8: Träd
Panel 9: Blomma
Panel 10: Löv
Panel 11: Gräs
Panel 12: Berg
Panel 13: Sjö
Panel 14: Strand
Panel 15: Kaktus
Panel 16: Ros
```

Id: `vardag-129` till `vardag-144`.

## Ark 10

```text
Panel 1: Solros
Panel 2: Hand
Panel 3: Fot
Panel 4: Öga
Panel 5: Näsa
Panel 6: Mun
Panel 7: Öra
Panel 8: Tand
Panel 9: Hår
Panel 10: Skägg
Panel 11: Hjärta
Panel 12: Tröja
Panel 13: Byxor
Panel 14: Klänning
Panel 15: Kjol
Panel 16: Skor
```

Id: `vardag-145` till `vardag-160`.

## Ark 11

```text
Panel 1: Stövlar
Panel 2: Strumpa
Panel 3: Keps
Panel 4: Hatt
Panel 5: Glasögon
Panel 6: Paraply
Panel 7: Knapp
Panel 8: Ring
Panel 9: Krona
Panel 10: Halsband
Panel 11: Boll
Panel 12: Ballong
Panel 13: Docka
Panel 14: Robot
Panel 15: Gunga
Panel 16: Rutschkana
```

Id: `vardag-161` till `vardag-176`.

## Ark 12

```text
Panel 1: Drake (pappersdrake)
Panel 2: Trumma
Panel 3: Gitarr
Panel 4: Piano
Panel 5: Trumpet
Panel 6: Fotbollsmål
Panel 7: Telefon
Panel 8: Dator
Panel 9: TV
Panel 10: Kamera
Panel 11: Nyckel
Panel 12: Hammare
Panel 13: Såg (verktyget)
Panel 14: Spik
Panel 15: Skruv
Panel 16: Stege
```

Id: `vardag-177` till `vardag-192`.

## Ark 13

```text
Panel 1: Spade
Panel 2: Hink
Panel 3: Kvast
Panel 4: Flagga
Panel 5: Brev
Panel 6: Kudde
Panel 7: Spöke
Panel 8: Skattkista
Panel 9: Tomte
Panel 10: Tomteluva
Panel 11: Tomtesäck
Panel 12: Släde
Panel 13: Ren (renen)
Panel 14: Renhorn
Panel 15: Nisse
Panel 16: Nisseluva
```

Id: `vardag-193` till `jul-8`.

## Ark 14

```text
Panel 1: Nissedörr
Panel 2: Julgran
Panel 3: Julgransljus
Panel 4: Julgranskula
Panel 5: Julgransstjärna
Panel 6: Girland
Panel 7: Glitter
Panel 8: Julklapp
Panel 9: Presentpapper
Panel 10: Önskelista
Panel 11: Julkort
Panel 12: Julbock
Panel 13: Adventsstjärna
Panel 14: Adventsljusstake
Panel 15: Adventskalender
Panel 16: Adventskrans
```

Id: `jul-9` till `jul-24`.

## Ark 15

```text
Panel 1: Julkrans
Panel 2: Julstrumpa
Panel 3: Julhjärta
Panel 4: Pepparkaka
Panel 5: Pepparkaksgubbe
Panel 6: Pepparkakshus
Panel 7: Pepparkakshjärta
Panel 8: Kavel
Panel 9: Kakform
Panel 10: Lussekatt
Panel 11: Gröt
Panel 12: Öronmuffar
Panel 13: Julskinka
Panel 14: Köttbulle
Panel 15: Prinskorv
Panel 16: Sill
```

Id: `jul-25` till `jul-40`.

## Ark 16

```text
Panel 1: Tomteverkstad
Panel 2: Clementin
Panel 3: Tomtebloss
Panel 4: Polkagris
Panel 5: Polkagriskäpp
Panel 6: Chokladask
Panel 7: Marsipangris
Panel 8: Nötknäppare
Panel 9: Valnöt
Panel 10: Glögg
Panel 11: Glöggmugg
Panel 12: Lucia
Panel 13: Luciakrona
Panel 14: Luciatåg
Panel 15: Stjärngosse
Panel 16: Stjärngossestrut
```

Id: `jul-41` till `jul-56`.

## Ark 17

```text
Panel 1: Snöbollskrig
Panel 2: Ljus
Panel 3: Tändsticka
Panel 4: Brasa
Panel 5: Eldstad
Panel 6: Vedträ
Panel 7: Lykta
Panel 8: Marschall
Panel 9: Ängel
Panel 10: Bjällra
Panel 11: Kyrka
Panel 12: Stjärnfall
Panel 13: Krubba
Panel 14: Åsna
Panel 15: Snöflinga
Panel 16: Snögubbe
```

Id: `jul-57` till `jul-72`.

## Ark 18

```text
Panel 1: Snöboll
Panel 2: Snölykta
Panel 3: Snöängel
Panel 4: Snöfort
Panel 5: Snöskyffel
Panel 6: Snöskor
Panel 7: Snöskoter
Panel 8: Snöplog
Panel 9: Istapp
Panel 10: Isbjörn
Panel 11: Pingvin
Panel 12: Iglo
Panel 13: Pulka
Panel 14: Kälke
Panel 15: Skidor
Panel 16: Skidbacke
```

Id: `jul-73` till `jul-88`.

## Ark 19

```text
Panel 1: Skridskor
Panel 2: Ishockeyklubba
Panel 3: Vantar
Panel 4: Halsduk
Panel 5: Mössa
Panel 6: Täckjacka
Panel 7: Termos
Panel 8: Domherre
Panel 9: Gran
Panel 10: Kotte
Panel 11: Skidlift
Panel 12: Kakburk
Panels 13-16: leave completely empty (transparent).
```

Id: `jul-89` till `jul-100`.

## Ark 20

Ord som liknar andra ord (#1291). Stil och layout som ovan.

```text
Panel 1: Apelsin
Panel 2: Zucchini
Panel 3: Palsternacka
Panel 4: Badring
Panel 5: Ratt
Panel 6: Parasoll
Panel 7: Pensel
Panel 8: Slev
Panel 9: Lime
Panel 10: Persika
Panel 11: Mugg
Panel 12: Plommon
Panel 13: Gummistövel
Panel 14: Förstoringsglas
Panel 15: Visp
Panel 16: Fjäder
```

Id: `vardag-201` till `vardag-216`.
