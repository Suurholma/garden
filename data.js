/* Crops, beds and jobs. Dates are for Göteborg: my own estimates from SMHI night temperatures, RHS advice and
   The Self-Sufficiency Garden (Huw Richards and Sam Cooper). Months count from 0. */
export const MN=['Januari','Februari','Mars','April','Maj','Juni','Juli','Augusti','September','Oktober','November','December'];
export const d=(m,day)=>(m-1)+(day-1)/30.5;            /* position in months from 1 January */

/* c colour, k text colour, sp/row spacing cm, bars: i indoors, b in bed, p plant out, h harvest */
export const C={
 chili:{n:'Chili',c:'#c63d22',sp:35,row:35,i:[d(2,10),d(3,1)],p:[d(6,5),d(6,15)],h:[d(8,10),d(10,1)],care:['Gror vid ungefär 21 °C. Sedan 16 till 18 °C och starkt ljus.','Egen liten kruka vid 2 till 3 cm höjd, sedan 11 cm kruka när rötterna syns undertill.','35 cm mellan plantorna. Butiken anger 30 till 50. Tätare ger mer per kvadratmeter men mindre per planta, så klipp bort blad som trängs och håll luftigt.','Vänta med att plantera ut tills nätterna håller sig över 7 °C, helst 10 till 12. Avhärda i två till tre veckor.','Första veckorna och kalla nätter: lägg fiberduk löst över och tyngd kanterna med stenar.','Håll jorden jämnt fuktig. Knopparna kan falla om den torkar ut.','I kruka: ge flytande gödsel med mycket kalium varje vecka när den blommar.','Över 30 °C sätter den mindre frukt, så vädra och skugga växthuset.']},
 tomato:{n:'Tomat',c:'#e2752f',k:'#1a0d04',sp:50,row:50,i:[d(3,25),d(4,7)],p:[d(5,20),d(6,15)],h:[d(7,20),d(10,1)],care:['Gror vid ungefär 18 °C. Skola om vid två riktiga blad, djupare om plantan är ranglig.','Plantera när nätterna håller sig över 10 °C. Först i växthuset, ute i juni.','Höga sorter: bind upp och ta bort tjuvskott varje gång du vattnar. Busktomater: låt tjuvskotten vara.','Höga sorter: toppa efter fyra klasar ute och sju i växthuset.','Ojämn vattning spräcker frukten. Vattna jorden, inte bladen.','Inte i samma bädd två år i rad, och inte nära potatis på grund av bladmögel.']},
 wsquash:{n:'Vintersquash',c:'#d98a1f',k:'#1e1000',sp:90,row:90,i:[d(5,1),d(5,10)],p:[d(6,1),d(6,15)],h:[d(9,1),d(10,5)],care:['Uchiki Kuri behöver ungefär 92 dagar. Pumpan Jack O’Lantern behöver ungefär 115, så plantera ut den så tidigt det går i juni.','Gror vid ungefär 20 °C.','80 till 100 cm mellan plantorna. Rankorna får gärna hänga över kanten.','Vattna ofta vid roten när den sätter frukt.','Skörda före första frosten.','Kan hålla upp till ett halvår om den förvaras rätt.']},
 squash:{n:'Sommarsquash',c:'#f2c230',k:'#241a00',sp:90,row:90,i:[d(5,1),d(5,10)],p:[d(6,1),d(6,15)],h:[d(7,15),d(9,25)],care:['Gror vid 18 till 21 °C.','Varje planta behöver ungefär en kvadratmeter.','Vattna ofta vid roten när den sätter frukt.','Skörda vid 10 till 12 cm längd, flera gånger i veckan.','Kallt väder på försommaren kan stoppa fruktsättningen. Det brukar gå över.']},
 beans:{n:'Bönor',c:'#4f8f3a',sp:15,row:45,i:[d(4,25),d(5,15)],b:[d(6,1),d(6,20)],p:[d(6,1),d(6,15)],h:[d(7,20),d(9,20)],care:['Så 5 cm djupt. Tål ingen frost alls.','Låga sorter med 15 cm avstånd. Klättrande en per käpp.','Vattna ordentligt från blomningen.','Skörda ofta, så fortsätter den att ge.']},
 kale:{n:'Grönkål',c:'#2f5d50',sp:45,row:45,i:[d(3,15),d(4,20)],b:[d(4,15),d(6,20)],p:[d(5,15),d(6,20)],h:[d(9,1),d(12,1)],care:['Så 1 cm djupt. Plantera ut vid 10 till 15 cm höjd.','30 till 60 cm mellan plantorna, beroende på sort.','Finmaskigt nät på bågar håller fjärilar och duvor borta.','Vattna tills den rotat sig, sedan bara vid lång torka.','Plocka blad från september och in på vintern.']},
 lettuce:{n:'Sallat',c:'#8cbf3f',k:'#14200a',sp:20,row:30,i:[d(2,15),d(3,20)],b:[d(4,10),d(7,31)],p:[d(4,10),d(5,15)],h:[d(5,15),d(10,1)],care:['Så 1 cm djupt, lite med några veckors mellanrum.','Plocksallat med 15 cm avstånd, huvudsallat 30 cm.','Plocksallat är klar efter fyra till sex veckor.','Håll fuktigt och skugga i värme, annars går den i blom.','Passar bra på våren, innan de värmekrävande grödorna ska in. Fiberduk skyddar kalla nätter.']},
 beetroot:{n:'Rödbetor',c:'#8a1f4c',sp:10,row:30,b:[d(4,15),d(7,10)],h:[d(6,25),d(10,15)],care:['Så 2,5 cm djupt när jorden är minst 7 °C.','Gallra till 10 cm för större betor.','Vattna var tionde till fjortonde dag vid torka.','Dra upp varannan när de är stora som golfbollar.']},
 carrot:{n:'Morötter',c:'#e58a1f',k:'#1e1000',sp:6,row:20,b:[d(5,15),d(7,5)],h:[d(8,10),d(10,31)],care:['Så 1 cm djupt, direkt i bädden. Flyttas de blir rötterna greniga.','Sådd efter mitten av maj undviker den första morotsflugan enligt brittiska råd. Täck ändå med finmaskigt nät.','Gallra till 5 till 7 cm.','Klara 12 till 16 veckor efter sådd.']},
 broad:{n:'Bondbönor',c:'#7a9a4a',k:'#10180a',sp:20,row:45,b:[d(4,15),d(5,31)],h:[d(7,10),d(8,31)],care:['Så 5 cm djupt direkt i bädden, 20 cm mellan plantorna. De tål kyla bättre än andra bönor.','60 till 90 cm höga. Sätt stöd om det blåser mycket.','Leta efter svarta bladlöss i topparna. Nyp av toppen när de första baljorna har kommit.','Skördetiden är en uppskattning. Plocka när baljorna är fyllda men skalen fortfarande mjuka.']},
 flowers:{n:'Blommor',c:'#c76aa0',k:'#1d0714',edge:1,sp:25,row:25,i:[d(3,20),d(4,30)],b:[d(4,20),d(5,31)],p:[d(6,1),d(6,15)],h:[d(7,10),d(10,5)],care:['Aster sås inomhus 6 till 8 veckor före utplanteringen. Zinnia och rosenskära sås inomhus i april. Blåklint och solros kan sås direkt i bädden.','Plantera i kanten och i luckor, så lockar de pollinerare och nyttodjur. Plocka buketter ofta, så kommer det fler blommor.','Trädgårdsnattviol är tvåårig, och stockros och nejlika blommar oftast först året efter sådden. Ge dem en fast plats vid stugan.','Luktärt har giftiga baljor som liknar ärtor. Så den aldrig bredvid ärtorna. Håll också spanska flaggan borta från bönorna.']},
 basil:{n:'Basilika',c:'#5fa03c',k:'#0f1c08',edge:1,sp:20,row:20,i:[d(4,1),d(5,10)],p:[d(6,5),d(6,15)],h:[d(7,1),d(9,15)],care:['Så inomhus, varmt och ljust.','Tål ingen kyla. Plantera när nätterna håller sig över 10 °C, hos chilin eller i kruka.','Nyp av topparna ofta, så blir plantan tät och går inte i blom.']},
 peas:{n:'Ärtor',c:'#6aa06a',k:'#0c1a0c',sp:7.5,row:30,i:[d(3,1),d(3,31)],b:[d(4,20),d(6,15)],p:[d(4,15),d(5,15)],h:[d(6,20),d(9,1)],care:['Så 5 cm djupt när jorden är ungefär 10 °C.','Sätt upp nät eller ris när du planterar.','Vattna ordentligt vid blomningen och igen två veckor senare.','Skydda mot duvor och sniglar. Skörda ofta.','Så aldrig luktärt i närheten: baljorna liknar varandra, men luktärtens är giftiga.']},
 cucumber:{n:'Gurka',c:'#1f8a4c',sp:60,row:60,i:[d(5,8),d(5,15)],p:[d(6,5),d(6,20)],h:[d(7,20),d(9,10)],care:['Välj en frilandssort till bäddarna. Så en halv centimeter djupt i 7 cm krukor inomhus.','Plantera med 60 cm avstånd när salladen är borta och nätterna håller sig över 10 °C.','Sätt en 1,6 m lång käpp vid varje planta och bind ihop topparna. Bind upp stjälkarna när de klättrar.','Vattna jämnt. Ojämn vattning ger beska gurkor.','Gödsla varannan vecka och skörda ofta.','I växthus: ta bort hanblommorna om sorten har sådana, annars kan frukten bli besk.']},
 radish:{n:'Rädisor',c:'#d6336c',sp:4,row:15,b:[d(4,15),d(8,31)],h:[d(5,1),d(9,30)],care:['Så 1 cm djupt. Ute från mitten av april.','Den snabbaste grödan i bädden. Den lämnar plats åt något annat.','Så en kort rad varannan vecka.','Håll fuktigt, annars blir de träiga och starka.']},
 spinach:{n:'Mangoldspenat',c:'#3b7a57',sp:20,row:30,i:[d(3,15),d(4,15)],b:[d(4,1),d(6,5)],p:[d(4,25),d(5,25)],h:[d(5,20),d(10,31)],care:['Så 1 cm djupt, två frön ihop, och behåll den starkaste.','20 cm mellan plantorna ger stora plantor att plocka av i månader.','Plocka de yttre bladen och låt mitten växa vidare.']},
 spen:{n:'Spenat',c:'#2f8a4e',sp:10,row:20,b:[[d(4,1),d(4,30)],[d(8,1),d(9,5)]],h:[[d(5,15),d(6,25)],[d(9,15),d(10,31)]],care:['Så 2 cm djupt, tidigt på våren eller på sensommaren. Mitt i sommaren går den lätt i blom.','Klipp eller plocka när bladen är ungefär 10 cm, så kommer det nya.','Håll jämnt fuktigt.']},
 aub:{n:'Aubergine',c:'#5b2a6e',sp:55,row:60,i:[d(2,1),d(3,5)],p:[d(5,29),d(6,12)],h:[d(8,15),d(10,1)],care:['Så en halv centimeter djupt, vid 24 till 30 °C. Den kan ta två till fyra veckor på sig att gro.','Behöver växthuset hela sommaren, i en egen stor kruka.','4 till 6 frukter per planta. Plocka dem medan skalet är blankt.']},
 fennel:{n:'Fänkål',c:'#b9cf8a',k:'#14200a',sp:30,row:40,i:[d(6,10),d(6,25)],p:[d(7,15),d(8,1)],h:[d(9,10),d(10,15)],care:['Så 1 till 2 cm djupt, ett frö i varje liten kruka. Tidig sådd går lätt i blom, och skadade rötter gör det värre.','Plantera hela jordklumpen när ärtorna är borta, med 30 cm avstånd.','Håll jorden jämnt fuktig. Torka får den att gå i blom.','Skär av knölen när den är ungefär 10 cm bred.']},
 radic:{n:'Rosensallat',c:'#8c2f4b',sp:30,row:30,i:[d(6,15),d(7,5)],p:[d(7,15),d(8,5)],h:[d(9,1),d(10,15)],care:['Röd och lite besk sallat som bildar små huvuden till hösten.','Så i juni eller början av juli och plantera efter ärtorna, med 30 cm avstånd.','Skörda före frosten, eller täck med fiberduk.']},
 parsley:{n:'Persilja',c:'#3f8f3a',sp:8,row:20,b:[d(4,1),d(6,30)],h:[d(6,20),d(10,31)],care:['Så 1 cm djupt, direkt i krukan. Den gror långsamt, på ungefär tre veckor.','Lägg fröna i ljummet vatten ett dygn före sådden, så går det fortare.','Plocka de yttre bladen. Håll jorden fuktig.']},
 pak:{n:'Pak choi',c:'#a5cf7a',k:'#14200a',sp:15,row:15,i:[[d(3,10),d(4,20)],[d(7,1),d(7,15)]],b:[d(4,10),d(4,30)],p:[[d(4,15),d(5,20)],[d(7,25),d(8,10)]],h:[[d(5,15),d(6,25)],[d(9,1),d(10,15)]],care:['Så 1 cm djupt. Den trivs i den svala våren, gärna under fiberduk.','15 cm mellan plantorna på våren, 25 cm på hösten när de blir större.','Så igen i början av juli för hösten, efter lök eller potatis.','Vattna jämnt, annars går den i blom.']},
 onion:{n:'Lök',c:'#b98a4a',k:'#1a0f00',sp:15,row:10,i:[d(3,15),d(4,5)],p:[d(4,20),d(5,10)],h:[d(8,1),d(8,31)],care:['Köp sättlök. Tryck ner varje lök till två tredjedelar.','Starta i små krukor i slutet av mars och plantera ut när blasten är 10 cm.','15 cm avstånd, i förskjutna rader med 10 cm mellan. De behöver inte avhärdas.','Ta upp dem medan blasten fortfarande är grön, torka en dag ute och häng sedan upp dem.']},
 potato:{n:'Potatis',c:'#8d6b3f',sp:35,row:30,b:[d(4,15),d(5,15)],h:[d(7,1),d(9,15)],care:['Låt sättpotatisen gro ljust och svalt först.','Sätt 20 cm djupt med 35 till 40 cm avstånd och 30 cm mellan förskjutna rader.','Sätt dem i maj. Frost dödar blasten, så täck kalla nätter.','Håll den borta från tomaterna. De delar bladmögel.','Går också bra i krukor på 30 till 35 liter, två i varje.']},
 wsalad:{n:'Vintersallad',c:'#7fae9b',k:'#0c1a14',sp:15,row:15,i:[d(8,15),d(8,31)],p:[d(9,20),d(10,10)],h:[d(10,20),d(12,31)],care:['Vintersallat, mizuna, vinterportlak och bladgrönt som tål kyla. Så 1 cm djupt i små krukor.','Plantera när chilin är borta, och lägg fiberduk över.','Den växer knappt från mitten av oktober till slutet av februari, så den måste vara stor nog innan dess.','Plocka några yttre blad från varje planta. Lägg fiberduk över när det är riktigt kallt på natten.','Den växer igen på våren, tills den blommar i mars eller april.']},
 garlic:{n:'Vitlök',c:'#cfc6e6',k:'#1b1530',sp:12,row:30,p:[d(10,10),d(11,10)],care:['Sätt lösa klyftor i oktober för skörd i juli eller augusti 2028.','Ungefär 5 cm djupt med 10 till 15 cm avstånd.','Den ruttnar i stående vatten, så välj en bädd som dränerar bra.','Ingen färsk gödsel.']},
/* per: stays in place year after year. w: thirsty enough to count in the watering advice. */
 straw:{n:'Jordgubbar',c:'#d42a45',per:1,w:1,sp:35,row:60,h:[d(6,15),d(7,31)],care:['Ger mest år två och tre. Många byter ut plantorna efter ungefär fem år.','Täck blommorna med fiberduk om det blir frost. Plantorna ska vara torra när duken läggs på.','Vattna vid torka, särskilt när bären växer.','Lägg halm under bären och nät över innan de rodnar.','Klipp bort de gamla bladen efter skörden, men spara mitten av plantan.','Klipp bort revorna, eller låt några rota sig till nya plantor.']},
 wildst:{n:'Smultron',c:'#c23a4a',per:1,sp:30,row:30,h:[d(7,1),d(9,15)],care:['Så inomhus i mars eller april. Tryck bara fast fröna på jorden och håll den fuktig vid 15 till 20 °C. Det tar två till fyra veckor.','Plantera ut efter frosten, med 30 cm avstånd eller en till tre i en kruka.','Första året blir det få bär.']},
 chives:{n:'Gräslök',c:'#8a6bbf',per:1,sp:25,row:25,h:[d(4,20),d(10,1)],care:['Klipp några centimeter över jorden, så kommer nya blad.','Klipp ner den efter blomningen. Blommorna går att äta.','Dela plantan på våren när den blivit tät, ungefär vart tredje år.']},
 mint:{n:'Mynta',c:'#3f9b7a',per:1,sp:40,row:40,h:[d(5,20),d(9,30)],care:['Sprider sig kraftigt med utlöpare. Håll den i en kruka, gärna nergrävd i bädden.','Klipp ofta, så blir den tätare.','Klipp ner den när den börjar blomma.']},
 thyme:{n:'Timjan',c:'#7d8f5a',per:1,sp:25,row:25,h:[d(5,15),d(10,15)],care:['Vill ha sol och jord som dränerar bra. Vattna sparsamt.','Klipp lätt efter blomningen, men inte ner i det träiga.']},
 oregano:{n:'Oregano',c:'#a06a8c',per:1,sp:30,row:30,h:[d(6,1),d(9,30)],care:['Vill ha sol och ganska mager jord.','Smakar mest precis före blomningen.','Klipp ner de vissna stjälkarna på våren.']},
 rhubarb:{n:'Rabarber',c:'#c2506a',per:1,w:1,sp:100,row:100,h:[d(5,5),d(6,25)],care:['Dra och vrid loss stjälkarna, skär inte.','Sluta skörda omkring midsommar, så att plantan hinner samla kraft.','Ta aldrig alla stjälkar på en gång.','Bladen är giftiga. Ät bara stjälkarna.','Lägg på kompost på våren eller hösten.']},
 raspberry:{n:'Hallon',c:'#b3265e',per:1,w:1,sp:50,row:150,h:[d(7,10),d(8,31)],care:['Sommarhallon: klipp bort skotten som burit frukt efter skörden, och spara årets nya skott.','Hösthallon: klipp ner allt på senhösten eller tidigt på våren.','Bind upp skotten mellan trådar.','Vattna vid torka när bären växer.']},
 bushes:{n:'Bärbuskar',c:'#5c3b6e',per:1,sp:120,row:150,h:[d(7,10),d(8,20)],care:['Beskär på vårvintern innan knopparna sväller, eller på hösten efter skörden.','Ta bort döda grenar och några av de äldsta, så att busken blir luftig.','Svarta vinbär ger mest på unga grenar och tål hårdare beskärning än röda.','Nät över när bären börjar mogna, annars tar fåglarna dem.','Unga buskar: beskär inte, men vattna när det är torrt.']},
 apple:{n:'Äppelträd',c:'#7fae3c',k:'#10240f',per:1,sp:400,row:400,h:[d(8,20),d(10,10)],care:['Beskär i augusti eller september. Äpple tål också beskärning på vårvintern.','Ta bort döda grenar och grenar som korsar varandra, hellre lite varje år än mycket på en gång.','Gallra frukten om trädet bär mycket, så att grenarna inte knäcks och äpplena inte ruttnar mot varandra.','Plocka upp fallfrukt med larver i.','Sätt limringar runt stammen omkring månadsskiftet augusti och september mot frostfjäril.']},
 cherry:{n:'Körsbärsträd',c:'#8e1630',per:1,sp:400,row:400,h:[d(7,1),d(8,5)],care:['Beskär efter skörden, i juli till september. Inte på vårvintern, då blöder trädet.','Beskär lätt. Hård beskärning ökar risken för gummiflöde och silverglans.','Välj en torr dag, men inte mitt i en torrperiod.','Nät över innan bären mognar, annars tar fåglarna dem.']}
};

/* west, south, east, north in metres, tunnel, default crops */
export const B={
 greenhouse:{n:'Växthus',r:[6.2,5.9,8.8,8.3],in:[230,230],extra:1,def:['tomato','aub','basil','wsalad'],was:['chili,tomato,aub,basil,wsalad','chili,tomato,basil,wsalad'],note:'Allt växer i krukor här, 4 stora på ungefär 40 liter: flytta in Palava och Tigerella och lägg till 1 eller 2 auberginer. Basilika framför. Vintersallad när de är borta. Inget regn kommer in, så vattna krukorna varje varm dag.'},
 B01:{name:'Norr 1',s:'N1',r:[10.4,3.75,11.5,5.6],t:1,seq:1,def:['onion','spen'],was:['onion,pak'],note:'Lök först. När den är uppe i augusti sås spenaten Matador. Fiberduk förlänger hösten.'},B02:{name:'Norr 2',s:'N2',r:[11.9,4,12.95,6.1],def:['beans'],note:'Den låga brytbönan Ferrari. Vill ni ha klätterbönor också passar de längst i norr, där de inte skuggar någon bädd.'},B03:{name:'Norr 3',s:'N3',r:[13.4,4,14.5,6.05],cover:1,def:['lettuce','radish','spen','cucumber'],was:['lettuce,radish,spinach,pak,cucumber'],note:'Den tidiga bädden: påfylld med kompost i mars. Sallad från april, med fiberduk kalla nätter, sedan 3 gurkor i juni: Sonja och Lemon.'},B04:{name:'Norr 4',s:'N4',r:[14.85,4,15.9,6],def:['squash','flowers'],note:'En Terminator och en Gold Rush, som ger från juli. Solrosor längs norra kanten, där de inte skuggar någon bädd. Plocksallat i kanten tills squashen tar plats.'},
 B05:{name:'Söder 3',s:'S3',r:[10.4,1.45,11.5,3.55],t:1,def:['lettuce','spen','spinach'],edge:['lettuce','spen','spinach'],was:['lettuce,spen','tomato,basil'],note:'Salladsbädden, för blad varje dag. Dela den i tre delar och så en del åt gången, tätt. Spenat i april och augusti, sallat med lite rucola och senapssallad däremellan. Klipp vid ungefär 10 cm och lämna några centimeter, så växer det ut igen. När en del är trött gräver ni ner den och sår om. Fyra eller fem mangoldspenat längs norra kanten ger blad ända till hösten. Fiberduk skyddar vår och höst.'},B06:{name:'Söder 4',s:'S4',r:[11.9,1.5,12.95,3.65],def:['carrot','beetroot','onion'],edge:['onion'],was:['carrot,onion'],note:'Halva bädden morötter, Nantes i två omgångar, och halva rödbetor. Några rader lök emellan. Löken ersätter inte nätet mot morotsfluga.'},B07:{name:'Söder 5',s:'S5',r:[13.4,1.5,14.5,3.6],def:['kale','radish'],edge:['radish'],note:'Scarlet, Nero di Toscana och en Kalibos. Rädisor emellan medan kålen är liten.'},B08:{name:'Söder 6',s:'S6',r:[14.85,1.5,15.9,3.6],def:['wsquash','flowers'],note:'Två pumpor Jack O’Lantern. De går att lagra i upp till fyra månader. En sval sommar kan de bli sena. Blåklint i kanten.'},
 B09:{name:'Söder 2',s:'S2',r:[9,1.4,10.15,4.25],t:1,def:['chili','basil','wsalad'],edge:['wsalad'],was:['beetroot,spinach'],note:'Chilibädden: 20 plantor i tre rader, 7, 6 och 7, med ungefär 35 cm emellan. 7 Bulgarian Carrot, 7 Aji Blanco Cristal, 3 Hot Lemon och 3 Anaheim. Ställ de höga, Hot Lemon och Anaheim, i mittraden. Ingen tunnel: plantera i juni och lägg fiberduk över de första veckorna och kalla nätter. Basilika i kanten, och vintersallad när chilin är borta.'},B10:{name:'Söder 1',s:'S1',r:[7.4,1.4,8.65,4.9],def:['broad','peas','flowers','fennel','radic'],was:['broad,peas,flowers'],edge:['fennel','radic'],note:'Blom- och ärtbädden: bondbönor och ärtor på var sin halva. När ärtorna är slut i juli tar fänkål och rosensallat över deras halva, ungefär 8 plantor av varje. Rosenskära, zinnia, aster och blåklint i kanten. Ingen luktärt här.'},B11:{name:'Långbädden',s:'Lång',r:[12.1,8.35,16.6,9.2],def:['straw','bushes'],note:'Jordgubbar och vinbär, svarta och röda, gamla och unga. Låt nya jordgubbsrevor rota sig en bit från buskarna, som breder ut sig med åren.'},
 runt:{n:'Utanför bäddarna',out:1,def:['apple','cherry'],note:'Träd, buskar och annat som växer runt om.'},
 krukor:{n:'Krukor',out:1,def:['tomato','kale','parsley','chives','wildst'],note:'De numrerade platserna på kartan är förslag där det ser ledigt ut. Titta på plats först, och välj bort det ni inte har krukor till. Alla krukor ska ha hål i botten, och i värme behöver de vatten nästan varje dag. Det som står vid staketet kan nås utifrån.'},
 stuga:{n:'Stugan',out:1,cabin:1}};             /* not a bed: no size and not on the map */
/** Swaps the bed ids in a text (B03) for the names people see. The ids stay in the saved data. */
export const bedText=(t,name)=>t.replace(/\bB(0[1-9]|1[01])\b/g,b=>name(b));
/* crops of the same kind share pests and diseases, so they should not follow each other in a bed */
export const KIN={kale:'kale',pak:'kale',radish:'kale',squash:'squash',wsquash:'squash',cucumber:'squash',beans:'beans',broad:'beans',peas:'beans',onion:'onion',garlic:'onion'};
/* The beds' crops are saved when somebody presses reset. A saved list from before this time that equals an earlier suggestion (was) follows the plan. */
export const PLAN_AT=Date.UTC(2026,11,29,12);
export const followsPlan=(b,e)=>e.at<PLAN_AT&&!!B[b].was?.some(w=>w.split(',').sort().join()===e.v.split(',').sort().join());
/* possible places for pots on the map: position, name, how many pots, crops, text */
export const POTS=[
 {r:[9,8.4,11.9,9.1],n:'Norra staketet',q:4,k:['tomato'],t:'4 stora krukor, ungefär 40 liter, med tomat: Palava, Tigerella, Duo och Yellow Pearshaped. Varmast, för där lyser solen från söder. Sätt käpp.'},
 {r:[5.45,1.5,6.15,2.8],n:'Västra staketet',q:2,k:['kale'],t:'2 krukor på 15 till 20 liter med grönkål: Lerchenzungen och Kader. Håll fritt vid bron.'},
 {r:[16.75,1.6,17.3,5.9],n:'Östra staketet',q:5,k:['parsley','chives','wildst'],t:'5 mindre krukor med persilja, gräslök och smultron. Det blir ungefär 80 cm gång kvar mot bäddarna.'},
 {r:[10.4,6.5,14.5,7.2],n:'Norr om bäddarna',q:5,k:[],t:'Ledig plats för fler krukor, till exempel chiliplantor som blir över.'}];
export const FRAME={x:5.3,y:.4,w:12.1,h:8.8};

/* Seeds to buy: crop, product number in the shop, name, days in the bed (the shop's figure), when, why, 1 = in the basic list.
   Chosen from Runåbergs fröer; stock, price and days read from the product pages on 28 December 2026. */
export const SEED_PRICE=55, SEED_DATE='28 december 2026', seedUrl=id=>`https://www.runabergsfroer.se/?p=${id}`;
export const SEEDS=[
 ['chili',695,'Bulgarian Carrot',58,'Tidig','Till sås. Orange, 6 till 7 cm och starkare än jalapeño, ofta 20 till 30 frukter på en kompakt planta.'],
 ['chili',397,'Anaheim M',68,'Stor och mild','Till sås: ger mängden, medan de starka ger hettan. Frukter på 15 till 20 cm, gröna först och röda efter ungefär 95 dagar. Blir upp till en meter hög.'],
 ['chili',396,'Hot Lemon',65,'Rolig','Till gul sås. Stark med tydlig citronsmak. 60 till 70 cm hög i växthus.'],
 ['chili',797,'Habanero Tropical',75,'Rolig','Till riktigt het och fruktig sås. Osäkrast här: behöver mer värme och längre tid inne än de andra, så den varmaste platsen i växthuset.'],
 ['tomato',670,'Chilega',62,'Tidig till sen','Till växthuset. Mycket söt körsbärstomat som börjar tidigt och håller på länge. Hög, så bind upp den.'],
 ['tomato',730,'Koralik',64,'Tidig till sen','Till en bädd med lågt lock. Stod frisk på västkusten när butikens andra sorter fick bladmögel. Gödsla lagom, annars blir den för hög för locket.'],
 ['tomato',422,'Cheerio',55,'Tidig','Till bädden. Körsbärstomat på buskig planta som tål kyligt väder bättre än de flesta.'],
 ['tomato',426,'Gelbe Dattelwein',70,'Rolig','Till växthuset. Gula droppar, minst 50 i varje klase. Hög, så bind upp den.'],
 ['tomato',944,'New York',77,'Sen','Till växthuset. Orange bifftomat, den som gett mest av alla butiken odlat. Tung, så den behöver kraftigt stöd och mycket vatten.'],
 ['wsquash',135,'Uchiki Kuri',92,'Till lagring','Orange frukter på 1 till 2,5 kg med nötig smak. Håller länge om den får mogna och torka.'],
 ['wsquash',130,'Gold Nugget',85,'Tidig','Säkrast om sommaren blir kall. Buskig planta med ungefär 5 små frukter som går att lagra.'],
 ['squash',694,'Saffron',50,'Tidig','Mycket snabb, gul och slät.'],
 ['squash',111,'Tondo Chiaro di Nizza',50,'Rolig','Klotrund. Skörda vid 10 till 15 cm och fyll den i ugnen.'],
 ['beans',467,'Eva',54,'Tidig','Klätterböna, en av de snabbaste. Tunga baljor på minst 25 cm.'],
 ['beans',469,'Blauhilde',67,'Senare','Lila klätterböna som tar över när Eva avtar. Lila bönor är mindre känsliga för dåligt väder.'],
 ['kale',243,'Westland Winter',70,'Till vintern','En av de tåligaste. Kan ofta plockas ända till mars.'],
 ['kale',951,'Dazzling Blue',72,'Rolig','Blå och lila palmkål som klarade vintern bland de bästa i butikens försök.'],
 ['lettuce',190,'Black Seeded Simpson',42,'Tidig','Till salladsbädden, om Cardinale inte räcker. Den tidigaste plocksallaten, och sen att gå i blom.',1],
 ['lettuce',163,'Maravilla de Verano',65,'Sommar','Krispiga huvuden som står emot blomning i värme.'],
 ['lettuce',725,'Tarengo',65,'Höst','Står färdig länge och är bland de sista att skörda. Så den senast i juli.'],
 ['beetroot',1080,'Forono',58,'Till lagring','Lång och lätt att skiva. Kan hålla upp till ett år i lager. Så en omgång på våren och en i juni.'],
 ['beetroot',911,'Egyptisk Plattrund',55,'Tidig','För den första sådden: går inte så lätt i blom.'],
 ['beetroot',352,'Chioggia',60,'Rolig','Rosa och vita ringar inuti. Går också att lagra.'],
 ['carrot',48,'Autumn King',130,'Till lagring','Butikens favorit för lång lagring. Så den först, i andra halvan av maj, annars hinner den inte bli klar.'],
 ['carrot',38,'Amsterdam Forcing',80,'Tidig','Den snabbaste. 11 till 13 cm och söt. Kan sås ända till början av juli.'],
 ['peas',494,'Norli',54,'Tidig','Tålig sockerärt på 60 cm, om ni vill ha ärtor.'],
 ['cucumber',666,'Sonja',58,'Tidig till sen','För friland: gav fina gurkor ute även utan gurkväder, och fortsätter till frosten.'],
 ['cucumber',92,'Crystal Apple',58,'Rolig','Runda, ljusgula frilandsgurkor. Plocka dem vid 3 till 5 cm.'],
 ['radish',733,'Raxe',25,'Flera sådder','Håller sig fast längre än de flesta. Så en kort rad varannan vecka.'],
 ['radish',299,'French Breakfast',24,'Rolig','Avlång, röd och vit. Skörda i tid, annars blir den svampig.'],
 ['spinach',360,'Erbette',50,'Hela säsongen','Grön mangold med tydlig spenatsmak. Plockas till sen höst och övervintrar ofta.'],
 ['spinach',362,'Fireworks',55,'Rolig','Stjälkar i vitt, gult, orange och rosa.'],
 ['pak',949,'Pac Choi Green',50,'Vår och höst','Kompakt. Går lätt i blom på försommaren, så höstsådden i juli är säkrast.'],
 ['pak',13,'White Celery Mustard',60,'Höst','Pak choi med långa vita stjälkar. Klarar flera minusgrader.'],
 ['wsalad',981,'Étampes',60,'Vinter','Butiken skördar den i februari. Så dubbelt så tätt: årets frö gror sämre än vanligt.'],
 ['wsalad',8,'Kyona/Mizuna',40,'Höst och vår','Mild och snabb. Klipp ner den så växer den ut igen.'],
 ['wsalad',9,'Tatsoi',45,'Höst','Låga mörkgröna rosetter som tål en hel del frost.']];

/* The seed box. kv: seed-<product number> is the tick "we have it", pack-<id> an own packet as crop|year|name ('' when removed). */
/* the packets read from the photos of 28 December 2026: crop, name. Fixed ids, so two phones cannot add them twice. */
export const HOME=[['chili','Anaheim'],['tomato','Tigerella'],['tomato','Duo'],['tomato','Yellow Pearshaped'],['tomato','Palava F1'],['squash','Terminator F1'],['cucumber','Lemon'],['carrot','Nantes 2'],['beetroot','Tonda di Chioggia'],['beetroot','Chioggia'],['radish','Saxa 2'],['beans','Ferrari, låg brytböna'],['broad','Express'],['peas','Progress N.9'],['kale','Scarlet'],['kale','Lerchenzungen'],['kale','Kader'],['kale','Nero di Toscana, palmkål'],['','Kalibos, spetskål'],['spinach','White Silver 3, mangold'],['fennel','Preludio F1, fänkål'],['radic','Rossa di Verona, rosensallat'],['','Rucola'],['wsalad','Vit, vintersallad'],['','Senapssallad'],['chives','Bajkal'],['parsley','Moskrul 2, persilja'],['basil','Gustosa'],['wildst','Rügen, smultron'],['flowers','Trädgårdsnattviol'],['flowers','Aster Semi-Tall mix'],['flowers','Aster Prinette mix'],['flowers','Blåklint Polka Dot'],['flowers','Spanska flaggan'],['flowers','Luktärt Knee-Hi'],['flowers','Rosenskära'],['flowers','Stockros'],['flowers','Studentnejlika Brinnande kärlek'],['flowers','Zinnia Sunbow'],['flowers','Solros Valentine'],['','Rödklöver, gröngödsling'],['','Vitklöver, gröngödsling'],
 /* ordered from Runåbergs, December 2026 */ ['chili','Bulgarian Carrot'],['chili','Hot Lemon'],['chili','Aji Blanco Cristal'],['cucumber','Sonja'],['wsquash','Jack O’Lantern, pumpa'],['squash','Gold Rush, gul'],['aub','Black Beauty'],['spen','Matador'],['lettuce','Cardinale']];
export const homeId=i=>'pack-h'+String(i+1).padStart(2,'0');
export const packText=(crop,year,name)=>`${crop}|${year}|${name}`;
export const packs=kv=>Object.entries(kv).filter(([k,x])=>k.startsWith('pack-')&&typeof x?.v==='string'&&x.v).map(([k,x])=>{
  const [crop,year,...name]=x.v.split('|');
  const known=HOME.find((h,i)=>homeId(i)===k)?.[0]||'';               // added before the crop was in the app
  return {id:k.slice(5),crop:Object.hasOwn(C,crop)?crop:known,year:/^20\d\d$/.test(year)?Number(year):0,name:name.join('|')};
}).filter(p=>p.name);
export const toBuy=kv=>SEEDS.filter(s=>s[6]&&kv['seed-'+s[1]]?.v!==true);

/* id, first month, last month, text, tip, date label, crop */
export const JOBS=[
 ['seeds',0,0,'Beställ fröer','En färdig lista med länkar finns under Grödor. Lök köper ni som sättlök i en trädgårdsbutik på våren, inte som frö.','Nu'],
 ['light',0,1,'Beställ odlingslampa, timer och såjord','Listan finns under Bygg. Fönstret är för mörkt för chili i februari. Ingen lampa? Köp små chiliplantor i maj i stället.','Före 10 feb','chili'],
 ['lamp1',0,1,'Bygg ställningen till lampan','Ritning och kaplista finns under Bygg. Mät panelen innan du sågar.','Före 10 feb','chili'],
 ['lamp2',1,2,'Tänd lampan när de första skotten syns','Samma dag. Ställ timern på 07 till 21. Flytta krukorna från värmemattan och ta bort locket eller plasten.','Efter sådden','chili'],
 ['tape',0,1,'Mät B09, B01, B05 och B03 med måttband','Under Bygg. Köp inte virke eller slang innan det är gjort.','Innan du köper','tun'],
 ['chi',1,2,'Så chili inomhus','28 frön för 20 plantor: 9 Bulgarian Carrot, 9 Aji Blanco Cristal, 5 Hot Lemon och 5 Anaheim. Ett frö i varje 7 cm kruka, ungefär 1 cm djupt. På värmemattan, med 21 till 28 °C i jorden. Kolla med termometer.','10 feb till 1 mars','chili'],
 ['chi2',2,2,'Ge varje chili en egen kruka','När de är 2 till 3 cm höga.','','chili'],
 ['clean',1,1,'Tvätta växthuset','Mjuk svamp och milt diskmedel, ut- och invändigt. Gammal plast kan spricka: använd handskar och skyddsglasögon, och kliv inte upp på taket.','','gh'],
 ['gh1',0,2,'Mät och fota växthuset','Takskivornas längd och bredd, avståndet mellan reglarna, hur skivorna sitter fast, golvet och väggarna. Känn efter om stommen är stadig.','Innan ni köper något','gh'],
 ['gh2',1,2,'Mät ljuset i växthuset','Efter tvätten, mitt på en jämnmulen dag. Mät ute och inne med en ljusmätarapp och samma telefon. Skriv upp båda värdena i växthusets anteckningar. En tumregel: under hälften av ljuset inne betyder nya takskivor, eller bladgrönt i stället för tomat.','Före takluckorna','gh'],
 ['gh3',2,3,'Fråga föreningen och köp material till takluckorna','Två lätta luckor på högst 7 kg styck, två automatiska fönsteröppnare, gångjärn, svetsat nät, haspar och stormkedja. Mät först.','Mars eller april','gh'],
 ['gh4',3,4,'Bygg takluckor och låga ventiler','En lucka på varje taksida, ungefär 60 x 90 cm, och ett nätat hål långt ner på två väggar. Skruva fast nätet inifrån. Då kan dörren vara låst. Ritning under Bygg.','Innan tomaterna planteras','gh'],
 ['gh5',3,4,'Skaffa krukor och jord till växthuset','4 kärl på ungefär 40 liter till tomat och aubergine. Alla ska ha hål i botten. Det blir ungefär 160 liter jord.','Före 20 maj','gh'],
 ['gh6',4,5,'Häng upp en min- och maxtermometer','I skugga, i höjd med plantorna. Blir det ofta över 30 °C med öppna luckor behövs mer öppning eller skuggväv. Skriv också upp när tujan skuggar en solig dag.','När plantorna flyttar in','gh'],
 ['gh7',9,9,'Ta in fönsteröppnarna och haspa takluckorna','Annars kan vintersolen öppna en lucka som sitter fast. Öppna för hand milda dagar.','Före frosten','gh'],
 ['let1',1,2,'Så den första sallaten inomhus','Till B03.','15 feb till 20 mars','lettuce'],
 ['cov1',1,1,'Skaffa virke, slang och plast till B03','Listan finns i bygganvisningen under Bygg. Köp plast som är gjord för växthus, för solen bryter ner vanlig plast.','Före mars','tun'],
 ['duk',2,3,'Köp fiberduk','Till chilin, salladen och jordgubbsblommorna. Ungefär 2,5 x 4 m räcker över en bädd. Lägg den löst och tyngd kanterna med stenar. Inget att bygga.','Före april'],
 ['cov2',1,2,'Rensa B03 och fyll på kompost','Upp till ungefär 3 cm under kanten. Det blir 4 säckar à 50 liter för 10 cm.','Före mitten av mars','cover'],
 ['cov3',2,2,'Bygg locket till B03 och stäng det','Två veckor innan du sår, så att jorden hinner bli varmare.','Omkring 15 mars','tun'],
 ['cov4',3,3,'Så och plantera sallad i B03','När jorden är minst 7 °C ett finger djupt. Spenat och sallatsplantor från ungefär 10 april, rädisor från mitten av april. Fiberduk över kalla nätter.','10 till 30 april','cover'],
 ['cov5',4,4,'Öppna locket på B03 för sommaren','När nätterna håller sig över 5 °C. Stäng det en kall natt.','Mitten till slutet av maj','tun'],
 ['cov6',5,5,'Ta bort salladen och plantera gurkorna i B03','','5 till 20 juni','cover'],
 ['cuc1',4,4,'Så gurka inomhus','En halv centimeter djupt, två frön i varje 7 cm kruka. Behåll den starkaste.','8 till 15 maj','cucumber'],
 ['cuc2',5,5,'Plantera ut gurkorna','Avhärda först. En käpp vid varje planta, med topparna ihopbundna.','5 till 20 juni','cucumber'],
 ['cuc3',6,7,'Bind upp gurkorna','Och skörda dem medan de är små och fasta.','','cucumber'],
 ['tom1',2,3,'Så tomaterna inomhus','Inte tillsammans med chilin: tomat växer fortare och blir rangliga om de står inne för länge. Ungefär 18 °C. Palava, Tigerella, Duo och Yellow Pearshaped, en planta av varje till krukorna ute. Så ett par fler än du behöver. Blir växthuset klart kan ni så från början av mars.','25 mars till 7 april','tomato'],
 ['pea1',2,2,'Så ärtor inomhus','Eller vänta och så i bädden från slutet av april.','Mars','peas'],
 ['kal1',2,3,'Så grönkål inomhus','','15 mars till 20 apr','kale'],
 ['bld',2,3,'Bygg locken till B09, B05 och B01','Börja med B09, för där ska chilin stå. När locket på B03 har fungerat några veckor. Ändra först det som störde dig.','Före maj','tun'],
 ['water',2,3,'Se efter om vatten blir stående söder om bäddarna','Många grödor klarar blöta rötter dåligt. Står det kvar i flera dagar, välj en annan bädd för den grödan.'],
 ['mail',3,3,'Slå på frostmejlen igen','På GitHub: Actions, Frostvarning. Den stänger av sig själv efter 60 dagar utan ändringar. Kör den en gång för hand och se att ett testmejl kommer.','Före första planteringen'],
 ['bus1',1,2,'Beskär bärbuskarna','Ta bort döda grenar, och på de gamla buskarna några av de äldsta. Låt de unga buskarna vara.','Innan knopparna sväller','bushes'],
 ['str1',3,3,'Rensa jordgubbarna','Ta bort vissna blad och ogräs, och lägg lite kompost mellan plantorna.','April','straw'],
 ['str2',4,5,'Ha fiberduk redo till jordgubbsblommorna','Frost under blomningen tar bären. Täck på kvällen och ta av duken på dagen.','När de blommar','straw'],
 ['str3',5,5,'Lägg halm och nät hos jordgubbarna','Innan bären rodnar.','Juni','straw'],
 ['str4',6,7,'Klipp bort de gamla jordgubbsbladen','Spara mitten av plantan. Ta bort revorna eller låt några rota sig.','Efter sista skörden','straw'],
 ['rha1',5,5,'Sluta skörda rabarber','Så att plantan hinner samla kraft till nästa år.','Omkring midsommar','rhubarb'],
 ['chv1',5,6,'Klipp ner gräslöken','Då kommer nya, mjuka blad.','Efter blomningen','chives'],
 ['ras1',7,8,'Klipp bort hallonskotten som burit frukt','Gäller sommarhallon. Spara årets nya skott.','Efter skörden','raspberry'],
 ['app1',5,6,'Gallra äpplena','Om det sitter många. Ta bort de minsta och de skadade, så att de andra får plats.','När karten är liten','apple'],
 ['app2',7,8,'Beskär äppelträdet','Döda grenar och grenar som korsar varandra. Hellre lite varje år.','Augusti eller september','apple'],
 ['app3',7,8,'Sätt limringar på äppelträdet','Mot frostfjäril. Honorna kryper upp längs stammen på hösten.','Månadsskiftet augusti och september','apple'],
 ['app4',7,9,'Plocka upp fallfrukten','Särskilt den med larver i, så blir det färre nästa år.','','apple'],
 ['che1',5,6,'Sätt nät över körsbärsträdet','Om det är litet nog. Kolla nätet ofta, så att ingen fågel fastnar.','Innan bären rodnar','cherry'],
 ['che2',6,8,'Beskär körsbärsträdet lätt','En torr dag. Vänta inte till vårvintern, då blöder trädet.','Direkt efter skörden','cherry'],
 ['cab1',2,3,'Gå runt stugan och leta skador','Tak, fönster, fasad, vindskivor och vattenbrädor. Leta efter flagnad färg, sprickor och mjukt trä. Skriv upp felen under Bäddar, Stugan.','Mars eller april','cabin'],
 ['safe1',2,3,'Märk och fota verktyg, stuga och växthus','Det hjälper vid polisanmälan och hos försäkringen. Ta hem batteriverktyg och annat värdefullt efter varje besök.','Första besöken','cabin'],
 ['safe2',1,3,'Kolla vad hemförsäkringen täcker på kolonilotten','Fråga om stugan, växthuset och saker som förvaras där.','','cabin'],
 ['safe3',3,4,'Byt telefonnummer med grannarna på lotten','Fråga dem och föreningen vad som brukar stjälas. Kom också överens om vem som vattnar när ni är borta.','','cabin'],
 ['cab2',3,3,'Slå på vattnet och leta läckor','Om stugan har vatten. Titta på rören innan du öppnar kranen.','När frosten är över','cabin'],
 ['cab3',3,4,'Testa brandvarnaren','Byt batteri om den är tyst. Titta också till brandsläckaren.','Första besöken','cabin'],
 ['cab4',4,7,'Laga och måla det som behövs','Skrapa bort lös färg först. Träet ska vara rent och torrt.','Torra dagar','cabin'],
 ['cab5',9,9,'Stäng av och töm vattnet i stugan','Om stugan har vatten. Vatten som blir kvar fryser och spräcker rören.','Före frosten','cabin'],
 ['cab6',9,10,'Rensa hängrännor och stuprör','Annars rinner vattnet över och fryser.','När löven har fallit','cabin'],
 ['cab7',9,10,'Stäng stugan för vintern','Ta hem mat och sånt som inte tål frost. Kolla fönster, dörr och lås.','Sista besöket','cabin'],
 ['weed',3,3,'Rensa bäddarna och lägg på kompost','Många bäddar var fulla av gräs i december. Få med rötterna.'],
 ['oni1',2,3,'Starta sättlök i små krukor','','15 mars till 5 april','onion'],
 ['oni2',3,4,'Plantera ut löken','När blasten är 10 cm.','20 apr till 10 maj','onion'],
 ['pot1',2,3,'Låt sättpotatisen gro','Ljust och svalt i några veckor.','Från mitten av mars','potato'],
 ['pot2',3,4,'Sätt potatisen','20 cm djupt, i maj.','','potato'],
 ['spi1',2,3,'Så mangoldspenat','I små krukor. Den ska till norra kanten av B05 när den är stor nog.','20 mars till 15 apr','spinach'],
 ['pak1',2,3,'Så pak choi','I små krukor, eller i B03 från ungefär 10 april.','Mars till mitten av april','pak'],
 ['rad1',3,7,'Så en kort rad rädisor','Varannan vecka, där det finns en lucka.','','radish'],
 ['tom3',3,4,'Skola om tomaterna','Vid två riktiga blad. Sätt rangliga plantor djupare.','','tomato'],
 ['chi3',3,3,'Flytta chilin till 11 cm krukor','När rötterna syns undertill. 25 sådana krukor får plats under lampan, men inte 20 på 13 cm. Tomaterna får då stå i det ljusaste fönstret.','','chili'],
 ['sal1',3,3,'Så första delen av salladsbädden','Spenat i en tredjedel av B05. En påse räcker till ungefär en del. Räfsa slätt, så i täta rader eller bredså, täck tunt och vattna försiktigt. I täta rader är det lättare att se vad som är ogräs.','April','spen'],
 ['let2',3,6,'Så nästa del av salladsbädden','En tredjedel av B05 ungefär var tredje vecka, med Cardinale och lite rucola eller senapssallad. Så om en del när den är trött, efter två eller tre skördar. Sallat gror dåligt över 18 °C, så så på kvällen och håll jorden sval och fuktig i värme.','','lettuce'],
 ['spe2',7,8,'Så spenat för hösten','I B01 efter löken, och i en del av B05.','1 augusti till 5 september','spen'],
 ['aub1',1,2,'Så aubergine inomhus','Två eller tre frön, en halv centimeter djupt, på värmemattan. Behåll den bästa plantan.','1 februari till 5 mars','aub'],
 ['aub2',4,5,'Plantera auberginen i växthuset','I en stor kruka, när nätterna är 10 till 12 °C.','29 maj till 12 juni','aub'],
 ['bee',3,6,'Så rödbetor','Jorden minst 7 °C.','15 apr till 10 juli','beetroot'],
 ['pea2',3,5,'Så eller plantera ärtor, med nät','Jorden ungefär 10 °C.','','peas'],
 ['squ1',4,4,'Så sommarsquash inomhus','Ett frö per kruka. De växer fort, så inte tidigare.','1 till 10 maj','squash'],
 ['bea1',4,4,'Så bönor inomhus, eller vänta till juni','','Senast 15 maj','beans'],
 ['car',4,6,'Så morötter i bädden','Täck med finmaskigt nät direkt.','15 maj till 5 juli','carrot'],
 ['hard',4,4,'Avhärda chili och tomater','Ute på dagen, inne på natten. Två till tre veckor för chili.','Från ungefär 10 maj'],
 ['tom4',4,5,'Flytta in tomaterna i växthuset','Först när nätterna håller sig över 10 °C. Ha fiberduk redo.','20 maj till 5 juni','gh'],
 ['kal2',4,5,'Plantera ut grönkål under nät','Vid 10 till 15 cm höjd.','15 maj till 20 juni','kale'],
 ['chi4',5,5,'Plantera ut chilin i B09','20 plantor i tre rader, ungefär 35 cm emellan. När nätterna håller sig över 7 °C, helst 10 till 12. Lägg fiberduk över de första veckorna och kalla nätter, men ta av den när det är varmt eller plantorna blommar.','5 till 15 juni','chili'],
 ['squ2',5,5,'Plantera ut sommarsquash','Avhärda först. Två plantor i en liten bädd.','1 till 15 juni','squash'],
 ['wsq1',4,4,'Så vintersquash inomhus','Ett frö per kruka. Börja i början av maj, så hinner den mogna.','1 till 10 maj','wsquash'],
 ['wsq2',5,5,'Plantera ut vintersquash','Avhärda först. Två plantor i en liten bädd.','1 till 15 juni','wsquash'],
 ['bea2',5,5,'Så eller plantera bönor ute','','Från 1 juni','beans'],
 ['bro1',3,4,'Så bondbönor i B10','5 cm djupt, 20 cm mellan plantorna.','15 april till 31 maj','broad'],
 ['flo1',2,3,'Så aster inomhus','En halv till en centimeter djupt, vid 18 till 21 °C. De vill inte bli störda i rötterna, så ge varje planta en egen kruka.','20 mars till 15 apr','flowers'],
 ['flo2',3,3,'Så zinnia och rosenskära inomhus','Ljust, så att de inte blir rangliga.','April','flowers'],
 ['flo3',3,4,'Så blåklint och solros ute','Blåklint i kanten på B08 och B10. Solros längs norra kanten på B04, i maj.','20 april till 31 maj','flowers'],
 ['flo4',5,5,'Plantera ut aster, zinnia och rosenskära','I kanten på B10. Avhärda i 7 till 10 dagar först.','1 till 15 juni','flowers'],
 ['flo5',4,6,'Så nattviol, stockros och studentnejlika vid stugan','Räkna med blommor först 2028. Så dem där de kan stå kvar.','Maj till juli','flowers'],
 ['bas1',3,4,'Så basilika inomhus','Varmt och ljust.','1 april till 10 maj','basil'],
 ['bas2',5,5,'Plantera basilika hos chilin','I kanten av B09. När nätterna håller sig över 10 °C.','5 till 15 juni','basil'],
 ['cane',5,5,'Sätt upp käppar och snören','Till höga tomater, klätterbönor och stora chiliplantor.'],
 ['shake',6,7,'Skaka tomatblommorna i växthuset','Öppna luckor släpper in insekter. En knackning på öppna blommor hjälper också.','','gh'],
 ['scale',6,6,'Ta med en våg till kolonin','En köksvåg eller hängvåg räcker. Skriv in vikten längst ner under Grödor.','Början av juli'],
 ['bush',6,6,'Sätt nät över krusbär och vinbär innan de mognar','Fåglarna hittar dem först.','','bushes'],
 ['stop',7,7,'Toppa de höga tomaterna','Fyra klasar ute, sju i växthuset.','Början av augusti','tomato'],
 ['oni3',7,7,'Ta upp och torka löken','Medan blasten fortfarande är grön, en torr dag.','Augusti','onion'],
 ['pak2',6,6,'Så pak choi igen för hösten','I små krukor. Den planteras ut efter löken, i slutet av juli eller början av augusti, med 25 cm avstånd.','1 till 15 juli','pak'],
 ['cat',7,7,'Leta efter larver på grönkålen','Under bladen. Plocka bort dem för hand.','','kale'],
 ['tleaf',7,8,'Ta bort de nedersta tomatbladen','Under nästa klase som mognar, för luft och ljus.','','tomato'],
 ['chi6',7,7,'Vattna chilin mindre','Det hjälper frukten att mogna innan nätterna blir kalla.','Från ungefär 20 augusti','chili'],
 ['ws1',7,7,'Så vintersallad inomhus','Boken sår i mitten av september. Här behöver den ett försprång innan ljuset försvinner.','15 till 31 augusti','wsalad'],
 ['ws2',8,9,'Plantera vintersallad i B09','Så fort chilin är borta, med 15 cm avstånd. Lägg fiberduk över.','20 sep till 10 okt','wsalad'],
 ['cuc4',8,8,'Dra upp gurkorna när de slutar ge','','','cucumber'],
 ['let3',7,7,'Sista sallatssådden','Täck den från slutet av september.','Början av augusti','lettuce'],
 ['night',7,8,'Stäng locken på natten igen','Nätterna brukar gå under 10 °C mellan 26 augusti och 11 september.','Slutet av augusti','tun'],
 ['chi7',7,8,'Lägg fiberduk över chilin kalla nätter','Så hinner fler mogna. Nätterna brukar gå under 10 °C mellan 26 augusti och 11 september.','Från slutet av augusti','chili'],
 ['chi5',8,8,'Plocka all chili före frosten','Även de gröna, som går bra att använda. Några plantor kan grävas upp och få mogna klart inne i kruka.','Senast slutet av september','chili'],
 ['kal3',8,9,'Börja plocka grönkål','De nedre bladen först.','','kale'],
 ['squ3',8,8,'Skörda vintersquashen före frosten','','','wsquash'],
 ['fen1',5,5,'Så fänkål inomhus eller i växthuset','Ett frö i varje liten kruka. Inte tidigare, då går den lätt i blom.','10 till 25 juni','fennel'],
 ['fen2',6,7,'Plantera fänkålen efter ärtorna','På ärthalvan i B10. Rör rötterna så lite som möjligt och vattna ordentligt.','15 juli till 1 augusti','fennel'],
 ['ros1',5,6,'Så rosensallat i små krukor','','15 juni till 5 juli','radic'],
 ['ros2',6,7,'Plantera rosensallaten efter ärtorna','På ärthalvan i B10, bredvid fänkålen.','15 juli till 5 augusti','radic'],
 ['smu1',2,3,'Så smultron inomhus','Tryck bara fast fröna på jorden. Täck inte med jord.','Mars till 20 april','wildst'],
 ['pot3',3,5,'Så persilja och gräslök i krukor','Persiljan gror långsamt, på ungefär tre veckor.','April till juni','parsley'],
 ['pot4',5,5,'Plantera krukorna ute','De fyra tomaterna vid norra staketet, två av grönkålen och smultronen. Platserna finns på kartan under Bäddar. Avhärda i 7 till 10 dagar först.','1 till 15 juni','tomato'],
 ['clo1',3,7,'Så klöver där det är bar jord','Vitklöver i gångarna mellan bäddarna och rödklöver på en ledig, solig fläck för bina. Inte i bäddarna, för den kommer tillbaka år efter år.','April till augusti'],
 ['frost',9,9,'Ta bort de frostkänsliga grödorna','Första frosten kommer omkring 18 till 29 oktober, men före 7 eller 12 oktober ett år av tio. Frostvarningarna slutar när du bockar av detta.'],
 ['film',9,9,'Ta av plasten från locken','Före första snön. Förvara den mörkt och torrt.','','tun'],
 ['write',9,9,'Skriv ner vad som fungerade i varje bädd','I bäddens anteckningar. Nästa års växtföljd börjar här.'],
 ['gar1',9,10,'Sätt vitlök för 2028','I en ledig bädd som dränerar bra. Klyftorna ungefär 5 cm djupt.','10 okt till 10 nov','garlic'],
 ['mulch',10,11,'Täck de tomma bäddarna med kompost','Några centimeter. Maskarna drar ner den under vintern.'],
 ['ws3',10,11,'Plocka vintersallad sparsamt','Några blad från varje planta. Lyft på fiberduken milda dagar.','','wsalad'],
 ['snow',11,11,'Håll snön borta från växthuset','Borsta av den utifrån med en mjuk borste innan den blir tung.','När det snöar'],
 ['seed28',11,11,'Planera 2028','Läs bäddarnas anteckningar och skördeloggen innan du beställer fröer.']];
export const KEY=['Förberedelser. Inget behöver sås än.','Så chilin från den 10:e. Resten är förberedelser.','Tomaterna sås i slutet av månaden. De behöver inte sås tidigare.','Gör bäddarna klara. Bara tåliga grödor ute.','Frosten är mest över, men nätterna är fortfarande för kalla för tomat, chili, squash och gurka.','Den stora planteringsmånaden.','Vattna, bind upp och börja skörda.','Mest skörd. Kalla nätter kommer tillbaka i slutet av månaden.','Ta in de känsliga grödorna före frosten.','Röj, täck och skriv ner vad som fungerade.','Mata jorden, och plocka grönkål och vintersallad.','Vila. Se till taket och planera nästa år.'];
/* repeating checks: id, name, tip, first month, last month, days between, crop that must be in the plan */
export const ROUNDS=[
 ['air','Vädra växthuset och locken','Soliga dagar. Stäng före kvällen så länge nätterna är kalla.',2,8,1,'air'],
 ['weeds','Rensa ogräs','En halvtimme. Små ogräs är lätta att dra upp.',3,8,7],
 ['slugs','Leta efter sniglar','På kvällen, på squash, sallat och nya plantor.',4,8,3],
 ['side','Ta bort tjuvskott på höga tomater','',5,7,7,'tomato'],
 ['feedt','Gödsla tomaterna','I kruka var tionde till fjortonde dag när frukten har satt sig.',5,7,12,'tomato'],
 ['feedc','Gödsla chilin','I kruka varje vecka när den blommar.',5,7,7,'chili'],
 ['pickit','Skörda det som är moget','Squash, bönor och ärtor två till tre gånger i veckan.',5,8,3],
 ['wsal','Titta till vintersalladen','Ta bort ruttna blad. Vattna bara om jorden är torr.',9,11,10,'wsalad']];
export const BUILD=[['b1','Mät bäddarna','Båda bredderna, båda längderna och båda diagonalerna, i rutorna ovanför.'],['b2','Kontrollera att bäddens brädor är friska','Tryck in en skruvmejsel. Gångjärnen behöver fast trä.'],['b3','Läs varningarna i bygganvisningen','Där står vad som är kontrollerat och inte.'],['b4','Köp delarna till ett lock','Från listan i bygganvisningen, med dina egna mått. Börja med B03.'],['b5','Låt någon händig titta på ritningen','Innan du använder locket.']];
export const TB=['B09','B01','B05','B03'],MF=[['w1','Bredd, södra änden'],['w2','Bredd, norra änden'],['l1','Längd, västra sidan'],['l2','Längd, östra sidan'],['d1','Diagonal 1'],['d2','Diagonal 2']];

/* Frost: what is out in the garden, read from the ticks. Used by the page and by the daily e-mail (tools/frost.mjs).
   OUT: jobs that put something in the ground or the greenhouse, and the crop that frost kills, if any. */
const OUT={fen2:'',ros2:'',pot4:'tomato',cov4:'',oni2:'',rad1:'',let2:'',bee:'',pea2:'',bro1:'',flo3:'',flo4:'',bas2:'basil',car:'',kal2:'',pot2:'potato',tom4:'tomato',chi4:'chili',aub2:'aub',sal1:'',spe2:'',squ2:'squash',wsq2:'wsquash',bea2:'beans',cov6:'cucumber',cuc2:'cucumber'};
/** done(id) tells whether a job is ticked. any: something is planted. tender: crops to protect. indoors: those in the greenhouse. */
export function planted(done){
 if(done('frost'))return{any:false,tender:[],indoors:[],tunnel:[]};              // the tender crops are cleared: the season is over
 const ids=Object.keys(OUT).filter(done);
 return{any:ids.length>0,tender:[...new Set(ids.map(i=>OUT[i]).filter(k=>k&&!(k==='cucumber'&&done('cuc4'))))],indoors:[['tom4','tomato'],['aub2','aub']].filter(x=>done(x[0])).map(x=>x[1]),tunnel:done('chi4')?['chili']:[]};
}
