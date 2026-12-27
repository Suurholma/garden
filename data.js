/* Crops, beds and jobs. Dates are for Göteborg: my own estimates from SMHI night temperatures, RHS advice and
   The Self-Sufficiency Garden (Huw Richards and Sam Cooper). Months count from 0. */
export const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const d=(m,day)=>(m-1)+(day-1)/30.5;            /* position in months from 1 January */

/* c colour, k text colour, sp/row spacing cm, bars: i indoors, b in bed, p plant out, h harvest */
export const C={
 chili:{n:'Chili',c:'#c63d22',sp:45,row:45,i:[d(1,25),d(2,20)],p:[d(5,29),d(6,12)],h:[d(7,20),d(10,1)],care:['Germinates at about 21 °C. Afterwards 16 to 18 °C and bright light.','Own small pot at 2 to 3 cm tall, then a 13 cm pot when roots show underneath.','Nights must be at least 10 to 12 °C before it moves out. Harden off for two to three weeks.','Keep the soil evenly moist. Buds may drop if it dries out.','In pots, feed weekly with a high-potash liquid once it flowers.','Above 30 °C it sets less fruit, so air and shade the greenhouse.']},
 tomato:{n:'Tomato',c:'#e2752f',k:'#1a0d04',sp:50,row:50,i:[d(3,1),d(4,7)],p:[d(5,20),d(6,15)],h:[d(7,20),d(10,1)],care:['Germinates at about 18 °C. Pot up at two true leaves, deeper if leggy.','Plant when nights stay above 10 °C. Greenhouse first, outdoors in June.','Tall types: tie to a cane and remove side shoots each time you water. Bush types: leave the side shoots.','Tall types: stop the top at four trusses outdoors, seven in the greenhouse.','Uneven watering splits the fruit. Water the soil, not the leaves.','Not the same bed two years running, and not near potatoes because of blight.']},
 squash:{n:'Squash',c:'#f2c230',k:'#241a00',sp:90,row:90,i:[d(5,1),d(5,10)],p:[d(6,1),d(6,15)],h:[d(7,15),d(9,25)],care:['Germinates at 18 to 21 °C.','Each plant needs about one square metre.','Water often around the base once it fruits.','Pick courgettes at 10 to 12 cm, several times a week.','Cool weather in early summer can stop fruit from setting. It usually passes.']},
 beans:{n:'French beans',c:'#4f8f3a',sp:15,row:45,i:[d(4,25),d(5,15)],b:[d(6,1),d(6,20)],p:[d(6,1),d(6,15)],h:[d(7,20),d(9,20)],care:['Sow 5 cm deep. No frost at all.','Dwarf types 15 cm apart. Climbers one per cane.','Water well from flowering on.','Pick often and it keeps cropping.']},
 kale:{n:'Kale',c:'#2f5d50',sp:45,row:45,i:[d(3,15),d(4,20)],b:[d(4,15),d(6,20)],p:[d(5,15),d(6,20)],h:[d(9,1),d(12,1)],care:['Sow 1 cm deep. Plant out at 10 to 15 cm tall.','30 to 60 cm apart, depending on the type.','Fine mesh on hoops keeps butterflies and pigeons off.','Water until established, then only in long dry spells.','Pick leaves from September and on into winter.']},
 lettuce:{n:'Lettuce',c:'#8cbf3f',k:'#14200a',sp:20,row:30,i:[d(2,15),d(3,20)],b:[d(4,10),d(7,31)],p:[d(4,10),d(5,15)],h:[d(5,15),d(10,1)],care:['Sow 1 cm deep, a little every few weeks.','Loose-leaf 15 cm apart, heads 30 cm.','Loose-leaf is ready in four to six weeks.','Keep moist, and shade it in hot weather or it bolts.','Good under a tunnel in spring, before the warm crops go in.']},
 beetroot:{n:'Beetroot',c:'#8a1f4c',sp:10,row:30,b:[d(4,15),d(7,10)],h:[d(6,25),d(10,15)],care:['Sow 2.5 cm deep once the soil is at least 7 °C.','Thin to 10 cm for bigger roots.','Water every 10 to 14 days in dry spells.','Pull every second root at golf-ball size.']},
 carrot:{n:'Carrots',c:'#e58a1f',k:'#1e1000',sp:6,row:20,b:[d(5,15),d(7,5)],h:[d(8,10),d(10,31)],care:['Sow 1 cm deep, straight in the bed. Moving them forks the roots.','Sowing after mid-May avoids the first carrot fly in the UK advice. Cover with fine mesh anyway.','Thin to 5 to 7 cm.','Ready 12 to 16 weeks after sowing.']},
 peas:{n:'Peas',c:'#6aa06a',k:'#0c1a0c',sp:7.5,row:30,i:[d(3,1),d(3,31)],b:[d(4,20),d(6,15)],p:[d(4,15),d(5,15)],h:[d(6,20),d(9,1)],care:['Sow 5 cm deep once the soil is about 10 °C.','Put up netting or sticks when you plant.','Water well at flowering and again two weeks later.','Protect from pigeons and slugs. Pick often.']},
 cucumber:{n:'Cucumber',c:'#1f8a4c',sp:60,row:60,i:[d(5,8),d(5,15)],p:[d(6,5),d(6,20)],h:[d(7,20),d(9,10)],care:['Choose an outdoor variety for the beds. Sow half a centimetre deep in 7 cm pots, indoors.','Plant 60 cm apart after the salad is cleared, when nights stay above 10 °C.','Push in a cane at each plant, 1.6 m long, and tie the tops together. Tie the stems in as they climb.','Water evenly. Uneven watering makes them bitter.','Feed every other week, and pick often.','In a greenhouse, remove the male flowers if the variety has them, or the fruit can turn bitter.']},
 radish:{n:'Radish',c:'#d6336c',sp:4,row:15,b:[d(4,1),d(8,31)],h:[d(5,1),d(9,30)],care:['Sow 1 cm deep. Under a cover from about 1 April, outdoors from mid April.','The fastest crop in the bed. It frees its space for something else.','Sow a short row every other week.','Keep it moist, or it turns woody and hot.']},
 spinach:{n:'Perpetual spinach',c:'#3b7a57',sp:20,row:30,i:[d(3,15),d(4,15)],b:[d(4,1),d(6,5)],p:[d(4,25),d(5,25)],h:[d(5,20),d(10,31)],care:['Sow 1 cm deep, two seeds together, and keep the stronger one.','20 cm between plants gives you big plants to pick from for months.','Pick the outer leaves and let the middle grow on.']},
 pak:{n:'Pak choi',c:'#a5cf7a',k:'#14200a',sp:15,row:15,i:[[d(3,10),d(4,20)],[d(7,1),d(7,15)]],b:[d(4,1),d(4,20)],p:[[d(4,15),d(5,20)],[d(7,25),d(8,10)]],h:[[d(5,15),d(6,25)],[d(9,1),d(10,15)]],care:['Sow 1 cm deep. It likes the cool spring under a cover.','15 cm between plants in spring, 25 cm in autumn, when they grow bigger.','Sow again in early July for autumn, after onions or potatoes.','Water evenly, or it goes to flower.']},
 onion:{n:'Onions',c:'#b98a4a',k:'#1a0f00',sp:15,row:10,i:[d(3,15),d(4,5)],p:[d(4,20),d(5,10)],h:[d(8,1),d(8,31)],care:['Buy small bulbs, called sets. Bury each two thirds deep.','Start them in small pots in late March, and plant out when the leaves are 10 cm tall.','15 cm apart, in staggered rows 10 cm apart. They need no hardening off.','Lift them while the tops are still green, dry them for a day outdoors, then hang them up.']},
 potato:{n:'Potatoes',c:'#8d6b3f',sp:35,row:30,b:[d(4,15),d(5,15)],h:[d(7,1),d(9,15)],care:['Let the seed potatoes sprout in a light, cool place first.','Plant 20 cm deep, 35 to 40 cm apart, with 30 cm between staggered rows.','Under a tunnel you can start in mid April, outdoors in May. Frost kills the leaves, so cover them on cold nights.','Keep them away from the tomatoes. They share blight.','Also good in pots of 30 to 35 litres, two in each.']},
 wsalad:{n:'Winter salad',c:'#7fae9b',k:'#0c1a14',sp:15,row:15,i:[d(8,15),d(8,31)],p:[d(9,20),d(10,10)],h:[d(10,20),d(12,31)],care:['Winter lettuce, mizuna, claytonia and winter purslane. Sow 1 cm deep in small pots.','Plant in the greenhouse when the tomatoes come out.','It hardly grows from mid October to late February, so it has to be big enough by then.','Pick a few outer leaves from each plant. Lay fleece over it on hard frost nights.','It grows again in spring, until it flowers in March or April.']},
 garlic:{n:'Garlic',c:'#cfc6e6',k:'#1b1530',sp:12,row:30,p:[d(10,10),d(11,10)],care:['Plant single cloves in October, for harvest in July or August 2028.','About 5 cm deep, 10 to 15 cm apart.','It rots in standing water, so use a bed that drains well.','No fresh manure.']}
};

/* west, south, east, north in metres, tunnel, default crops */
export const B={
 greenhouse:{n:'Greenhouse',r:[6.2,5.9,8.8,8.3],in:[230,230],def:['chili','tomato','wsalad'],note:'Room for about 5 chili on one side and 4 tomatoes on the other, with a path between. Winter salad takes over when they are cleared. The watering system fits well here: 9 plants, and no rain gets in.'},
 B01:{r:[10.4,3.75,11.5,5.6],t:1},B02:{r:[11.9,4,12.95,6.1]},B03:{r:[13.4,4,14.5,6.05],cover:1,def:['lettuce','radish','spinach','pak','cucumber'],note:'The early bed: topped up with compost and covered from mid March. Salad in spring, then 3 cucumbers in June.'},B04:{r:[14.85,4,15.9,6],def:['squash']},
 B05:{r:[10.4,1.45,11.5,3.55],t:1,def:['tomato'],note:'Bush tomatoes only: the tunnel is low.'},B06:{r:[11.9,1.5,12.95,3.65]},B07:{r:[13.4,1.5,14.5,3.6]},B08:{r:[14.85,1.5,15.9,3.6],def:['squash']},
 B09:{r:[9,1.4,10.15,4.25],t:1},B11:{r:[12.1,8.35,16.6,9.2]}};
export const FRAME={x:5.3,y:.4,w:12.1,h:8.8};

/* id, first month, last month, text, tip, date label, crop */
export const JOBS=[
 ['seeds',0,0,'Order seeds','Pick early chili, bush or cherry tomatoes for the beds, and one or two squash types.','Now'],
 ['light',0,0,'Set up a grow light and a warm spot','January windows are too dark for chili. It needs about 21 °C to germinate. No light? Buy young chili plants in May instead.','Before 25 Jan','chili'],
 ['last',0,0,'Fill in what grew where in 2026','Under Beds. It warns you if tomatoes would follow tomatoes or potatoes.','Now'],
 ['tape',0,1,'Measure B09, B01, B05 and B03 with a tape','Under Build. Don\'t buy wood or tubes before this.','Before you buy'],
 ['chi',0,1,'Sow chili indoors','Earlier only helps if the light is good.','25 Jan to 20 Feb','chili'],
 ['chi2',1,2,'Give each chili its own pot','When they are 2 to 3 cm tall.','','chili'],
 ['clean',1,1,'Clean the greenhouse','Wash the panels inside and out. Light matters most in spring.'],
 ['let1',1,2,'Sow the first lettuce indoors','For the covered bed.','15 Feb to 20 Mar','lettuce'],
 ['cov1',1,1,'Get wood, hose, plastic and compost for B03','The list is in the 3D model under Build it. Buy the plastic made for greenhouses, because sun breaks the ordinary kind.','Before March','cover'],
 ['cov2',1,2,'Weed B03 and top it up with compost','Up to about 3 cm below the edge. That is 4 sacks of 50 litres for 10 cm.','Before mid March','cover'],
 ['cov3',2,2,'Build the lid for B03 and shut it','Two weeks before you sow, so that the soil gets warmer first.','About 15 March','cover'],
 ['cov4',2,3,'Sow and plant salad under the cover','When the soil is at least 7 °C a finger deep. Radish, spinach and pak choi from about 1 April, lettuce plants from about 10 April.','1 to 20 April','cover'],
 ['cov5',4,4,'Open the lid on B03 for the summer','When nights stay above 5 °C. Shut it on a cold night.','Mid to late May','cover'],
 ['cov6',5,5,'Clear the salad and plant the cucumbers in B03','','5 to 20 June','cover'],
 ['cuc1',4,4,'Sow cucumbers indoors','Half a centimetre deep, two seeds in each 7 cm pot. Keep the stronger one.','8 to 15 May','cucumber'],
 ['cuc2',5,5,'Plant out the cucumbers','Harden off first. One cane at each plant, tops tied together.','5 to 20 June','cucumber'],
 ['cuc3',6,7,'Tie in the cucumbers','And pick them while they are small and firm.','','cucumber'],
 ['tom1',2,2,'Sow greenhouse tomatoes indoors','About 18 °C. Sow a couple more than you need.','1 to 20 March','tomato'],
 ['tom2',2,3,'Sow the outdoor tomatoes indoors','Bush or cherry types.','25 Mar to 7 Apr','tomato'],
 ['pea1',2,2,'Sow peas indoors','Or wait and sow in the bed from late April.','March','peas'],
 ['kal1',2,3,'Sow kale indoors','','15 Mar to 20 Apr','kale'],
 ['bld',2,3,'Build the lids for B09, B05 and B01','Once the one on B03 has worked for a few weeks. Change what annoyed you first.','Before May'],
 ['water',2,3,'Look for standing water south of the beds','Many crops do badly with wet roots. If it stays for days, pick another bed for that crop.'],
 ['weed',3,3,'Weed the beds and add compost','Many beds were full of grass in December. Get the roots out.'],
 ['oni1',2,3,'Start onion sets in small pots','','15 March to 5 April','onion'],
 ['oni2',3,4,'Plant out the onions','When the leaves are 10 cm tall.','20 Apr to 10 May','onion'],
 ['pot1',2,3,'Let the seed potatoes sprout','In a light, cool place for a few weeks.','From mid March','potato'],
 ['pot2',3,4,'Plant the potatoes','20 cm deep. Mid April under a tunnel, May outdoors.','','potato'],
 ['spi1',2,3,'Sow perpetual spinach','In small pots, or under the cover on B03 from about 1 April.','20 Mar to 15 Apr','spinach'],
 ['pak1',2,3,'Sow pak choi','In small pots, or under the cover on B03 from about 1 April.','March to mid April','pak'],
 ['rad1',3,7,'Sow a short row of radish','Every other week, wherever there is a gap.','','radish'],
 ['tom3',3,3,'Pot up the tomatoes','At two true leaves. Set leggy ones deeper.','','tomato'],
 ['chi3',3,3,'Move chili to 13 cm pots','When roots show at the bottom.','','chili'],
 ['let2',3,6,'Sow a short row of lettuce','Every three weeks or so, for salad all summer.','','lettuce'],
 ['bee',3,6,'Sow beetroot','Soil at least 7 °C.','15 Apr to 10 Jul','beetroot'],
 ['pea2',3,5,'Sow or plant peas, with netting','Soil about 10 °C.','','peas'],
 ['squ1',4,4,'Sow squash indoors','One seed per pot. They grow fast, so not earlier.','1 to 10 May','squash'],
 ['bea1',4,4,'Sow beans indoors, or wait for June','','By 15 May','beans'],
 ['car',4,6,'Sow carrots in the bed','Cover with fine mesh at once.','15 May to 5 Jul','carrot'],
 ['hard',4,4,'Harden off chili and tomatoes','Outside by day, in at night. Two to three weeks for chili.','From about 10 May'],
 ['tom4',4,5,'Plant the greenhouse tomatoes','Only when nights stay above 10 °C. Keep fleece ready.','20 May to 5 Jun','tomato'],
 ['kal2',4,5,'Plant out kale under mesh','At 10 to 15 cm tall.','15 May to 20 Jun','kale'],
 ['chi4',4,5,'Plant chili in the greenhouse','Nights of 10 to 12 °C.','29 May to 12 Jun','chili'],
 ['tom5',5,5,'Plant the outdoor tomatoes','Close the tunnel flaps on cold nights.','1 to 15 June','tomato'],
 ['squ2',5,5,'Plant out squash','Harden off first. Two plants in a small bed.','1 to 15 June','squash'],
 ['bea2',5,5,'Sow or plant beans outdoors','','From 1 June','beans'],
 ['wat1',3,4,'Set up the watering system and test it','Run it with every dripper in a cup for ten minutes. The cups should be about equally full.','Before the tomatoes go in'],
 ['wat2',9,9,'Drain the watering system and take it in','Water left inside freezes and splits it.','Before frost'],
 ['cane',5,5,'Put up canes and strings','For tall tomatoes, climbing beans and big chilies.'],
 ['shake',6,7,'Shake the greenhouse tomato flowers','Open vents let insects in. A tap on open flowers helps too.','','tomato'],
 ['bush',6,6,'Net the krusbär and vinbär before they ripen','Birds find them first.'],
 ['stop',7,7,'Stop the tops of tall tomatoes','Four trusses outdoors, seven in the greenhouse.','Early August','tomato'],
 ['oni3',7,7,'Lift and dry the onions','While the tops are still green, on a dry day.','August','onion'],
 ['pak2',6,6,'Sow pak choi again for autumn','In small pots. It goes out after the onions, in late July or early August, 25 cm apart.','1 to 15 July','pak'],
 ['cat',7,7,'Look for caterpillars on the kale','Under the leaves. Remove them by hand.','','kale'],
 ['tleaf',7,8,'Take off the lowest tomato leaves','Below the next truss to ripen, for air and light.','','tomato'],
 ['chi6',7,7,'Water the chili less','It helps the fruit ripen before the nights get cold.','From about 20 August','chili'],
 ['ws1',7,7,'Sow winter salad for the greenhouse','The book sows it in mid September. Here it needs a head start before the light goes.','15 to 31 August','wsalad'],
 ['ws2',8,9,'Plant winter salad in the greenhouse','As soon as tomatoes and chilies come out, 15 cm apart.','20 Sep to 10 Oct','wsalad'],
 ['cuc4',8,8,'Pull up the cucumbers when they stop','','','cucumber'],
 ['let3',7,7,'Last lettuce sowing','Cover it from late September.','Early August','lettuce'],
 ['night',7,8,'Close the tunnel flaps at night again','Nights usually drop below 10 °C between 26 August and 11 September.','Late August'],
 ['green',8,8,'Pick the last outdoor tomatoes','Green ones ripen indoors.','Before frost','tomato'],
 ['chi5',8,8,'Pick chili, or bring plants inside','Before it falls below 10 °C.','','chili'],
 ['kal3',8,9,'Start picking kale','Lower leaves first.','','kale'],
 ['squ3',8,8,'Harvest winter squash before frost','','','squash'],
 ['frost',9,9,'Clear the tender crops','First frost comes around 18 to 29 October, but before 7 or 12 October one year in ten.'],
 ['film',9,9,'Take the plastic off the tunnels','Before the first snow. Store it dark and dry.'],
 ['write',9,9,'Write down what worked in each bed','In the bed notes. Next year\'s rotation starts here.'],
 ['gar1',9,10,'Plant garlic for 2028','In a free bed that drains well. Cloves about 5 cm deep.','10 Oct to 10 Nov'],
 ['mulch',10,11,'Cover the empty beds with compost','A few centimetres. Worms take it down over winter.'],
 ['ws3',10,11,'Pick winter salad sparingly','A few leaves from each plant. Air the greenhouse on mild days.','','wsalad'],
 ['snow',11,11,'Keep snow off the greenhouse','Brush it off with a soft broom from outside, before it gets heavy.','When it snows'],
 ['seed28',11,11,'Plan 2028','Read your bed notes and harvest log before you order seeds.']];
export const KEY=['Get ready, and sow chili at the end of the month.','Chili should be sown by the 20th. The rest is preparation.','Tomatoes go in now. They don\'t need to be earlier.','Get the beds ready. Only hardy crops go outside.','Frost is mostly over, but nights are still too cold for tomato, chili, squash and cucumber.','The big planting month.','Water, tie up and start picking.','Peak harvest. Cold nights return at the end of the month.','Bring in the tender crops before frost.','Clear, cover and write down what worked.','Feed the soil, and pick kale and winter salad.','Rest. Look after the roof and plan the next year.'];
/* repeating checks: id, name, tip, first month, last month, days between, crop that must be in the plan */
export const ROUNDS=[
 ['air','Air the greenhouse and covers','On sunny days. Shut them again before evening while nights are cold.',2,8,1],
 ['drip','Look at the watering system','Every dripper working, and water in the tank. They clog.',4,8,3],
 ['weeds','Weed','Half an hour. Small weeds come out easily.',3,8,7],
 ['slugs','Look for slugs','In the evening, on squash, lettuce and new plants.',4,8,3],
 ['side','Remove side shoots on tall tomatoes','',5,7,7,'tomato'],
 ['feedt','Feed the tomatoes','In pots every 10 to 14 days once fruit has set.',5,7,12,'tomato'],
 ['feedc','Feed the chilies','In pots weekly once they flower.',5,7,7,'chili'],
 ['pickit','Pick what is ripe','Courgettes, beans and peas two or three times a week.',5,8,3],
 ['wsal','Look at the winter salad','Remove rotting leaves. Water only if the soil is dry.',9,11,10,'wsalad']];
export const BUILD=[['b1','Measure the beds','Both widths, both lengths and both diagonals, in the boxes above.'],['b2','Check that the bed boards are sound','Push a screwdriver into them. Hinges need firm wood.'],['b3','Read the note in the 3D model','It says what has been checked and what has not.'],['b4','Buy the parts for one lid','From the list in the 3D model, with your own sizes. Start with B03.'],['b5','Have someone handy look at the design','Before you use it.']];
export const TB=['B09','B01','B05','B03'],MF=[['w1','Width, south end'],['w2','Width, north end'],['l1','Length, west side'],['l2','Length, east side'],['d1','Diagonal 1'],['d2','Diagonal 2']];
