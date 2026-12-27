// The big pool. Every game draws from here as well as from the party's own puzzles and questions, so no two games run the same.
// Only the big screen loads this. Don't read it if you want to play!
// Puzzles: [clue, answer]. Questions: best answer first, one line each; after the first comma come other ways to say it.
export const PUZZLES = [
  ['On the table', 'Sinigang on a rainy day'], ['On the table', 'The rice is still cooking'], ['On the table', 'Save me the crispy part'], ['On the table', 'Halo halo with extra ube'],
  ['On the table', 'Dried mangoes from Cebu'], ['On the table', 'Garlic rice and fried eggs'], ['On the table', 'A bucket of fried chicken'], ['On the table', 'Banana cue on a stick'],
  ['In the kitchen', 'Taste it before you add salt'], ['In the kitchen', 'Who left the fridge open'], ['In the kitchen', 'The secret is in the sauce'], ['In the kitchen', 'Too many cooks in here'],
  ['In the kitchen', 'That is not ice cream in the tub'], ['In the kitchen', 'Wash your own plate'],
  ['On the road', 'Are we there yet'], ['On the road', 'We missed our exit again'], ['On the road', 'Just five more minutes away'], ['On the road', 'Nobody remembers where we parked'],
  ['On the road', 'Roll down the window'], ['On the road', 'The map says turn around'], ['On the road', 'Keep your hands inside the jeepney'], ['On the road', 'Full tank and a good playlist'],
  ['At the airport', 'My suitcase is over the limit'], ['At the airport', 'Last call for boarding'], ['At the airport', 'Window seat please'], ['At the airport', 'Everyone check your passport'],
  ['At the beach', 'Sand in everything we own'], ['At the beach', 'Somebody forgot the sunscreen'], ['At the beach', 'Bury Dad in the sand'], ['At the beach', 'One last swim before lunch'],
  ['At the mall', 'I am only looking'], ['At the mall', 'Buy one take one'], ['At the mall', 'Meet me at the food court'], ['At the mall', 'It looked better online'], ['At the mall', 'Do you have this in my size'],
  ['Around the house', 'Who used all the hot water'], ['Around the house', 'The neighbors are singing again'], ['Around the house', 'It was like that when I got here'], ['Around the house', 'Turn off the lights when you leave'],
  ['Around the house', 'The dog ate my slipper'], ['Around the house', 'There is a lizard on the ceiling'], ['Around the house', 'Clean your room before they arrive'], ['Around the house', 'A drawer full of old chargers'],
  ['Around the house', 'Someone is at the gate'], ['Around the house', 'My other sock is missing'],
  ['On the phone', 'Can you hear me now'], ['On the phone', 'My battery is almost dead'], ['On the phone', 'Sorry wrong number'], ['On the phone', 'I will call you right back'],
  ['On the group chat', 'Seen by everyone'], ['On the group chat', 'Who made another group chat'], ['On the group chat', 'Please stop sending stickers'], ['On the group chat', 'Sorry I just saw this'], ['On the group chat', 'Delete that photo right now'],
  ['Something Mom says', 'Because I said so'], ['Something Mom says', 'Wear a jacket it is cold'], ['Something Mom says', 'Text me when you get there'], ['Something Mom says', 'Did you even look for it'], ['Something Mom says', 'This house is not a hotel'],
  ['Something Dad says', 'Ask your mother'], ['Something Dad says', 'I was just resting my eyes'], ['Something Dad says', 'We have food at home'], ['Something Dad says', 'I know a shortcut'],
  ['A little lie', 'I have read the terms'], ['A little lie', 'I am five minutes away'], ['A little lie', 'It was on sale'], ['A little lie', 'I did not see your message'], ['A little lie', 'I only had one slice'], ['A little lie', 'I love it thank you'],
  ['A promise', 'This is my last cookie'], ['A promise', 'I will wake up early tomorrow'], ['A promise', 'Just one more episode'], ['A promise', 'I will pay you back on Friday'],
  ['On karaoke night', 'Who picked this song'], ['On karaoke night', 'The microphone is mine'], ['On karaoke night', 'Everybody sing the chorus'], ['On karaoke night', 'A perfect score for screaming'],
  ['Game night', 'You are reading it upside down'], ['Game night', 'That is not in the rules'], ['Game night', 'Best two out of three'], ['Game night', 'Stop looking at my cards'], ['Game night', 'I let you win'],
  ['At the salon', 'Just a little off the top'], ['At the gym', 'I came here for the mirror'], ['At the clinic', 'This will not hurt a bit'], ['At the movies', 'Who is that guy again'], ['At the movies', 'The popcorn is gone already'],
  ['Rainy day', 'My umbrella is at home'], ['Rainy day', 'No classes in all levels'], ['Rainy day', 'Flooded street and rubber boots'],
  ['Good advice', 'Never shop when you are hungry'], ['Good advice', 'Measure twice and cut once'], ['Good advice', 'Always bring an extra shirt'], ['Good advice', 'Let sleeping dogs lie'],
  ['A place', 'The chocolate hills of Bohol'], ['A place', 'Sunset over Manila Bay'], ['A place', 'The night market in Taipei'], ['A place', 'Under the Eiffel Tower'],
  ['An animal, somewhere', 'A cat asleep on the keyboard'], ['An animal, somewhere', 'A rooster that sings at midnight'], ['An animal, somewhere', 'A goldfish with a big secret'], ['An animal, somewhere', 'Monkeys stole my sunglasses'],
  ['First thing in the morning', 'Snooze button champion'], ['First thing in the morning', 'Do not talk to me before coffee'], ['Late at night', 'Who is still awake'], ['Late at night', 'Instant noodles at midnight']
];
export const QUESTIONS = [
  ['Name something people pretend to like', `A bad gift, gift, gifts, present, regalo
Someone’s cooking, cooking, food, luto, ulam
Their boss, boss, coworkers, officemates
Exercise, gym, running, working out
Vegetables, gulay, salad, ampalaya
Small talk, relatives, in laws, neighbors
Art museums, art, museum, paintings, modern art
Black coffee, coffee, wine, whiskey, beer`],
  ['Name something you always forget to pack', `Toothbrush, toothpaste, tsinelas, slippers
Charger, phone charger, cable, power bank
Underwear, socks, panty, brief
Medicine, gamot, vitamins
Sunscreen, sunblock, lotion, shampoo
Towel, swimsuit, tuwalya
Earphones, headphones, airpods, earbuds
Passport, id, tickets, documents`],
  ['Name something people do in an elevator', `Look at their phone, phone, cellphone, text
Watch the numbers, look at the numbers, look up, stare
Keep quiet, silence, nothing, stand
Look in the mirror, mirror, fix hair, selfie
Press the button, push the button, close the door
Fart, utot, hold a fart
Greet someone, say hi, smile, chat, small talk, talk
Ask which floor, which floor, what floor, floor`],
  ['Name a food that’s impossible to eat neatly', `Burger, hamburger, sandwich
Tacos, taco, burrito, shawarma
Spaghetti, pasta, noodles, ramen
Crab, shrimp, alimango, hipon, seafood
Ribs, chicken wings, barbecue, wings, fried chicken
Mango, mangga, halo halo, ice cream
Pizza, pizza slice
Corn on the cob, corn, mais`],
  ['Name something you’d hate to find in your shoe', `A cockroach, cockroach, ipis, bug, insect
A spider, spider, gagamba
A lizard, lizard, butiki, frog, snake
A stone, rock, pebble, bato
Something wet, water, wet sock
Poop, dog poop, cat poop, tae
A rat, rat, mouse, daga
Chewing gum, gum, candy`],
  ['Name something people say to end a phone call', `I have to go, gotta go, sige na, i need to go
Okay bye, bye, goodbye, babay
Talk to you later, later, talk soon, call you later
My battery is dying, battery, lowbat, low battery
You’re breaking up, choppy, bad signal, no signal
Love you, i love you, ingat, take care
Someone’s calling me, another call, someone at the door, someone is here
I’m driving, driving, parking, i’m here`],
  ['Name something that’s always sticky', `Kids’ hands, kids, children, baby
Honey, syrup, pulot
Tape, glue, sticker, scotch tape
Kakanin, rice cake, biko, suman, malagkit
Gum, bubble gum, candy
The kitchen table, table, floor, kitchen
Spilled soda, soda, juice, soft drinks, coke
Fruit, mango, jackfruit, langka, banana`],
  ['Name something people do when nobody’s watching', `Dance, sayaw, dance alone
Pick their nose, nose, kulangot
Sing, sing loudly, karaoke
Eat, snack, eat from the fridge
Talk to themselves, talk to self
Fart, utot, burp
Walk around naked, naked, no clothes, take off clothes, hubad
Make faces in the mirror, mirror, funny faces, flex, pose`],
  ['Name something in the fridge nobody claims', `Old leftovers, leftovers, tira, ulam
Expired sauce, sauce, ketchup, mayonnaise, dressing
Vegetables, gulay, wilted vegetables, lettuce
A mystery container, container, tupperware, ice cream tub
Half an onion, onion, lemon, garlic
Expired milk, milk, yogurt, cheese
One last soda, soda, soft drinks, coke, juice, beer
Old cake, cake, birthday cake, bread, dessert`],
  ['Name a reason someone’s in the bathroom so long', `On their phone, phone, cellphone, scrolling, tiktok
Stomach ache, diarrhea, poop, constipated, lbm
Long shower, shower, bath, ligo, showering
Skincare, makeup, shaving
Hiding, hiding from chores, avoiding people
Singing, concert, singing in the shower
No toilet paper, toilet paper, tissue, no tissue
Crying, cry, thinking, reflecting`],
  ['Name something you’d save first in a flood', `Family, kids, children, people
Pets, dog, cat, pet
Phone, laptop, gadgets, computer
Documents, passport, papers, birth certificate
Money, wallet, jewelry, cash
Food, water, rice, canned goods
Clothes, damit, shoes, bags
Appliances, tv, refrigerator, ref, rice cooker`],
  ['Name something every tita has', `A fan, fan, abaniko, pamaypay
Perfume, cologne, pabango
Advice, unsolicited advice, opinions, chika
A big bag, bag, handbag, tote
White Flower, efficascent oil, katinko, ointment, vicks
Plants, plant, halaman, orchids
A group chat, group chat, viber, facebook, good morning quotes
Gold jewelry, jewelry, gold, alahas, earrings`],
  ['Name a question relatives always ask', `When are you getting married, married, wedding, kasal
Are you seeing anyone, boyfriend, girlfriend, jowa, bakit single ka pa
When will you have kids, kids, baby, anak
Did you gain weight, tumaba ka, weight, pumayat ka
Where do you work now, work, job, salary, sahod
Have you eaten, kumain ka na, eat
Do you remember me, remember me, naalala mo ba ako
When will you graduate, graduate, graduation, school, grades, course`],
  ['Name something people collect and never use', `Tote bags, eco bags, bags, paper bags, plastic bags
Hotel toiletries, shampoo, soap
Mugs, cups, tumblers, tumbler
Recipes, cookbooks, books
Kitchen gadgets, plates, good plates, china
Stationery, notebooks, pens, stickers
Old chargers, chargers, cables, wires, boxes, phone box
Makeup, lipstick, perfume, skincare, samples`],
  ['Name something that makes a baby stop crying', `Milk, bottle, dede, feeding
Being carried, carry, karga, hug, rocking
A song, singing, music, lullaby, baby shark
A toy, toys, rattle, laruan
A pacifier, pacifier, tsupon
A phone, cartoons, cocomelon, video, tv
Its mother, mother, mom, mama, nanay, mommy
A clean diaper, diaper, new diaper, diaper change`],
  ['Name something people line up for', `Food, restaurant, milk tea, jollibee, buffet
Concert tickets, concert, tickets, ticket
The bathroom, cr, toilet, restroom
Sales, sale, new phone, iphone, sneakers
Public transport, bus, train, mrt, jeep
Government papers, passport, license, lto, nbi
Theme park rides, rides, theme park, amusement park, roller coaster
The cashier, cashier, grocery, checkout, supermarket, bank, atm`],
  ['Name something people do while waiting for food', `Check their phone, phone, scroll, facebook, tiktok
Talk, kwentuhan, chat, chismis
Drink water, water, drink, drinks
Take photos, selfie, picture, photo
Eat the bread, bread, appetizer, chips
Watch the kitchen, look at the waiter, look at other tables, complain
Wipe the spoon and fork, spoon, fork, utensils, napkin, set the table
Go to the bathroom, bathroom, cr, wash hands`],
  ['Name something you’d find under a bed', `Dust, alikabok, dirt
Slippers, shoes, tsinelas
A lost sock, socks, sock, clothes
Storage boxes, box, boxes, luggage, suitcase
A cat, cat, dog, pet
A monster, multo, ghost, mumu
Toys, toy, laruan, lego, ball
Coins, money, barya, papers, books`],
  ['Name something people blame when they lose a game', `Cheating, cheater, madaya, the other team
Bad luck, luck, malas
Their teammate, teammates, partner, team
The rules, rules, didn’t know the rules
Lag, internet, wifi, the phone
Being tired, tired, hungry, sleepy, the noise
The controller, controller, keyboard, the ball, equipment
The referee, referee, judge, host, umpire`],
  ['Name something that’s better the next day', `Adobo, leftover adobo
Pizza, cold pizza
Curry, kare kare, stew, caldereta, mechado
Your mood, mood, feelings, sleep
Fried rice, sinangag, rice
Cake, dessert, leche flan
Spaghetti, pasta, lasagna
Sinigang, soup, sabaw, nilaga`],
  ['Name something you do before guests arrive', `Clean the house, clean, linis, sweep, mop
Cook, prepare food, food, luto
Hide the mess, hide, hide things
Take a shower, shower, get dressed, change clothes, ligo
Bring out the nice plates, plates, set the table, glasses
Clean the bathroom, bathroom, cr, change the towels
Light a candle, candle, air freshener, spray
Buy drinks, drinks, ice, grocery, buy food`],
  ['Name something people are bad at admitting', `They’re wrong, wrong, mistake, mali
They’re lost, lost, naliligaw
They farted, fart, utot
Their age, age, edad
They’re jealous, jealous, selos
They’re broke, no money, broke, walang pera
They’re in love, love, crush, feelings
They need help, help, tired, sick`],
  ['Name a sound that wakes everybody up', `A rooster, rooster, tilaok, chicken
An alarm clock, alarm
A dog barking, dog, barking, dogs
A crying baby, baby, crying
Construction, drill, hammer, motorcycle, tricycle
Karaoke, videoke, neighbor singing, loud music
Thunder, storm, rain, kulog
Someone shouting, shouting, mom, nanay, sigaw, fight`],
  ['Name something you’d find at a sari-sari store', `Chips, chichirya, snacks, junk food
Shampoo sachets, shampoo, sachet, soap, tingi
Soft drinks, softdrinks, coke, soda
Instant noodles, noodles, pancit canton, canned goods, sardines
Load, phone load, prepaid load
Candy, kendi, stork
Cigarettes, cigarette, yosi, beer, alcohol, gin
Eggs, egg, itlog, rice, bigas, oil, vinegar, soy sauce, sugar`],
  ['Name something people do on a plane', `Sleep, tulog, nap
Watch a movie, movie, movies, watch
Eat, food, snack
Look out the window, window, take photos, clouds
Listen to music, music, headphones, read, book
Pray, panic, hold hands, dasal
Talk to their seatmate, seatmate, talk, chat
Go to the bathroom, bathroom, cr, toilet, stretch, walk`],
  ['Name something that’s hard to do quietly', `Open a bag of chips, chips, open chips, chichirya
Sneeze, cough, bahing
Close a door, door, open a door, gate
Eat something crunchy, eat, chew, chicharon
Laugh, giggle, tawa
Fart, utot, burp
Walk in heels, heels, walk, stairs
Wash the dishes, dishes, cook, move furniture, chairs`],
  ['Name something you lose at least once a week', `Keys, key, susi
Phone, cellphone
The remote, remote, remote control
Pens, pen, ballpen, hair tie, hair ties
Socks, sock, medyas
Glasses, eyeglasses, salamin, wallet
Umbrella, payong, hanky, handkerchief
Their patience, patience, temper, money, sleep`],
  ['Name something you hope your date doesn’t do', `Look at their phone, phone, cellphone
Talk about their ex, ex, past relationships
Chew loudly, eat loudly, bad table manners, chew with mouth open
Show up late, late, not show up
Bring their mother, bring someone, mother, friends
Forget their wallet, wallet, make me pay, not pay
Smell bad, bad breath, body odor, smell, burp, fart
Be rude to the waiter, rude, waiter, shout`],
  ['Name something people overpack', `Clothes, damit, outfits, shirts
Shoes, sapatos, slippers
Underwear, socks, brief, panty
Toiletries, makeup, skincare, shampoo
Snacks, food, baon
Chargers, gadgets, cables, books
Medicine, gamot, vitamins, first aid
Towels, towel, swimsuit, jacket, pillow`],
  ['Name something people do in photos', `Smile, ngiti
Peace sign, peace, finger heart, v sign
Close their eyes, blink, pikit
Wacky pose, wacky, funny face, make a face
Suck in their stomach, stomach, hold breath, tummy
Jump, jump shot, talon
Look away, stolen shot, candid, tilt their head, head tilt
Hug, akbay, arm around someone, hold hands`],
  ['Name something that comes free with a big appetite', `A bigger belly, belly, tummy, weight, taba
Extra rice, unli rice, rice
Leftovers from others, leftovers, other people’s food
A nap, sleepy, food coma, antok
A big bill, bill, expenses, gastos
Stomach ache, indigestion, heartburn, burp
Tight pants, pants, tight clothes, new clothes
Teasing, jokes, asar, comments`],
  ['Name something kids ask for at the mall', `Toys, toy, laruan
Ice cream, sundae
The arcade, arcade, timezone, games, tokens
Fast food, jollibee, mcdo, fries, burger
Candy, cotton candy, chocolate, donuts
To go home, go home, to be carried, carry, uwi
Balloons, balloon, lobo, stickers
Rides, ride, carousel, play area, playground`],
  ['Name something people do on their birthday', `Eat cake, cake, blow candles, candles
Have a party, party, celebrate, handaan
Make a wish, wish, pray, church
Eat noodles, pancit, spaghetti, long life noodles
Treat their friends, treat, libre, eat out, restaurant
Take the day off, leave, sleep, travel, absent
Open gifts, gifts, presents, regalo
Post a selfie, selfie, post, photos, facebook, reply to greetings`],
  ['Name something you’d find in a glove compartment', `Papers, registration, car papers, or cr, documents
Tissue, wipes, napkins
Coins, money, barya, toll money
Sunglasses, shades, glasses
Candy, snacks, mints, food
A flashlight, flashlight, tools, charger, pen
A rosary, rosary, prayer card, air freshener
An umbrella, umbrella, receipts, parking tickets`],
  ['Name something that ruins a picnic', `Rain, ulan, bad weather, storm
Ants, langgam, bugs, insects
Forgetting something, forgot the food, no food, forgot the drinks
Heat, init, too hot, sun
Wind, hangin, windy
A fight, fighting, arguments, crying kids
Garbage, trash, basura, mud, no shade
Dogs, dog, stray dogs, cats, birds, animals`],
  ['Name something people do right after waking up', `Check their phone, phone, cellphone
Go to the bathroom, cr, pee, toilet
Go back to sleep, snooze, sleep, tulog
Drink coffee, coffee, kape, drink water
Stretch, unat, exercise
Pray, dasal, make the bed
Take a shower, shower, wash face, hilamos, brush teeth
Eat breakfast, breakfast, eat, almusal, cook`],
  ['Name something you’d be embarrassed to drop in public', `Your phone, phone, cellphone
Food, a tray of food, tray, lunch, ice cream
Underwear, bra, panty, napkin, sanitary pad
Coins, money, wallet, barya
False teeth, dentures, pustiso, wig
A glass, plate, glass, bottle
Everything in your bag, bag, keys, makeup
Someone’s baby, baby, child, kid`],
  ['Name something people whisper about', `Secrets, secret, chismis, gossip
Other people, neighbors, people, relatives
Crushes, crush, love, boyfriend
Money, utang, salary, debt
Food, hidden snacks, who ate it, where to eat
Surprise parties, surprise, gift, gifts
Someone’s outfit, outfit, clothes, hair, looks
Ghosts, ghost, multo, scary stories`],
  ['Name an excuse for not joining karaoke', `Sore throat, throat, paos, cough, sick
I can’t sing, can’t sing, bad voice, sintunado
I’m shy, shy, nahihiya, hiya
Later, mamaya, next time, not my turn
I’m eating, eating, food, still eating
I don’t know the song, don’t know the lyrics, song
I’m going home, going home, leaving, sleepy, tired
You go first, you sing, ikaw na, someone else, someone else sings better`],
  ['Name something people buy and use only once', `A treadmill, treadmill, gym equipment, exercise machine, dumbbells
A costume, costume, gown, barong, formal wear
A kitchen gadget, air fryer, blender, waffle maker, juicer
A book, planner, notebook, journal
A camping tent, tent, camping gear, snorkel
Makeup, lipstick, face mask, skincare
A guitar, guitar, ukulele, piano, musical instrument
Party decorations, decorations, balloons, christmas decor`],
  ['Name something you’d hear from the next table', `Gossip, chismis, chika
A loud phone call, phone call, video call, phone
Happy Birthday, birthday song, singing
A crying child, baby, crying, kids
An argument, fight, away, couple fighting
Loud laughing, laughing, tawa, laughter
Someone ordering, order, waiter, asking for the bill
Someone chewing, chewing, burp, slurping`],
  ['Name something people put on everything', `Ketchup, banana ketchup, catsup
Soy sauce, toyo, toyomansi
Vinegar, suka
Cheese, keso, mayonnaise
Hot sauce, chili, chili garlic, sili, spicy
Salt, pepper, magic sarap, seasoning, msg
Garlic, bawang, fried garlic, onion
Fish sauce, patis, bagoong, calamansi`],
  ['Name something people fix by hitting it', `The TV, tv, television
The remote, remote, remote control
An old computer, computer, laptop, printer, keyboard
A vending machine, vending machine
An electric fan, fan, aircon, radio
A ketchup bottle, ketchup, bottle, jar
A flashlight, flashlight, light, lamp
The car, car, engine, motorcycle, washing machine`],
  ['Name something people do when they’re lost', `Use a map app, waze, google maps, map, gps
Ask someone, ask for directions, magtanong, ask
Panic, cry, iyak
Pretend they aren’t, pretend, deny, keep going, keep driving
Call someone, call, phone
Go back, turn around, u turn, stop
Look for a landmark, landmark, signs, street signs
Blame someone, blame, argue, fight, get mad`],
  ['Name something you’d never lend a friend', `Money, pera, cash
Toothbrush, sipilyo
Underwear, brief, panty, bra
Phone, cellphone, laptop, password
Car, my car, motorcycle
Boyfriend or girlfriend, husband, wife, boyfriend, girlfriend, asawa
Clothes, favorite shirt, shoes, jewelry, bag
Their pet, pet, dog, cat`],
  ['Name something that takes longer than it should', `Traffic, commute, driving
Getting ready, makeup, getting dressed, choosing clothes
Government lines, government, lto, passport, line
Meetings, meeting, work
Goodbyes, goodbye, saying goodbye, paalam
Deciding where to eat, where to eat, choosing food, ordering
Cooking, cook, boiling water, food delivery, delivery
A phone update, update, loading, download`],
  ['Name something you’d find in a kid’s pocket', `Candy, candy wrapper, wrapper, gum
Stones, rock, rocks, bato, shells
Toys, toy car, small toy, lego
Coins, money, baon, barya
Tissue, used tissue, dirty tissue, hanky
An insect, bug, spider, gagamba
Biscuit crumbs, crumbs, biscuit, cookie, chips, food
Marbles, holen, rubber bands, teks, stickers`],
  ['Name something people do when the power goes out', `Light a candle, candle, candles, kandila
Use a flashlight, flashlight, phone light
Go outside, outside, talk to neighbors, go to the mall
Fan themselves, pamaypay, abaniko, complain about the heat, sweat
Sleep, tulog, nap
Check if the neighbors have power, check the neighbors, neighbors, check the breaker, call meralco
Tell ghost stories, ghost stories, play cards, games, guitar
Save their battery, battery, charge phone, power bank, generator`],
  ['Name a reason to leave a party early', `Work tomorrow, work, early day, school
Tired, sleepy, antok, pagod
The kids, kids, baby, babysitter
It’s boring, boring, bored, no fun
The drive home, far, traffic, long drive, malayo
The food ran out, no food, food
An ex showed up, ex, someone they don’t like, someone arrived
Not feeling well, sick, stomach ache, headache, drunk`],
  ['Name something you’d smell before you see', `Durian
Dried fish, tuyo, daing, fish
Garbage, trash, basura
Fresh bread, bread, pandesal, bakery
Barbecue, inihaw, bbq, isaw, smoke
Perfume, cologne, someone’s perfume, feet
Bagoong, shrimp paste, patis
A public toilet, toilet, cr, bathroom, pee`],
  ['Name something people do at a wedding', `Cry, iyak
Dance, sayaw, money dance
Eat, food, buffet, kain
Take photos, picture, pictures, selfie
Catch the bouquet, bouquet, garter, throw rice
Give a speech, speech, toast, tap glasses, message
Drink, alcohol, wine, beer, get drunk
Ask who’s next, who is next, when are you getting married, gossip, chismis`],
  ['Name something that’s always loud at a fiesta', `The band, band, drums, musiko, drum
Karaoke, videoke, singing
The host, emcee, mc, announcer
Fireworks, paputok
Uncles, tito, drunk people, lasing, relatives
Kids, children, kids playing
Dogs, dog, roosters, rooster, animals
The parade, parade, dancers, procession, crowd`],
  ['Name something people ask a waiter for', `The bill, bill, check, bill out
Water, service water, tubig
Extra rice, rice, more rice
Tissue, napkin, napkins
Sauce, ketchup, gravy, toyo, extra sauce
Take-out boxes, take out, takeout, box, balot
The menu, menu, order, best seller
The Wi-Fi password, wifi, password, where is the bathroom, bathroom`],
  ['Name something you check before leaving home', `Phone, cellphone
Keys, key, susi, lock, door
Wallet, money, pera
The stove, stove, gas, kalan
Lights, aircon, electric fan, plugs, appliances
The mirror, mirror, hair, face, outfit
Bag, id, company id, umbrella
The weather, weather, rain, traffic, waze`],
  ['Name something people name their pets', `Brownie, choco, chocolate, coco
Whitey, white, snow, puti
Blackie, black, itim, shadow
A food name, food, cookie, siopao, mochi, ube
A person’s name, max, bruno, bella, luna, celebrity
Bantay, muning, princess, lucky
Tiger, lion, bear, simba
Prince, king, queen, duke, rocky`],
  ['Name something that happens at every family reunion', `Too much food, food, eating, kain
Group photos, photo, picture, family picture
Nosy questions, questions, when are you getting married, chismis
Karaoke, videoke, singing
Games, bingo, prizes, dancing
Someone cries, drama, fight, crying, someone gets drunk
Kids running around, kids, running, noisy kids, children
Someone arrives late, late, latecomers, filipino time`],
  ['Name something people are always running out of', `Money, pera, cash
Time, oras
Phone battery, battery, lowbat, data, load
Toilet paper, tissue
Patience, pasensya, energy
Rice, milk, bigas, coffee, food
Clean clothes, clothes, socks, underwear, damit
Shampoo, soap, toothpaste, sabon`],
  ['Name something you’d do with a surprise day off', `Sleep, tulog, rest, pahinga
Watch a series, netflix, watch, movies, kdrama
Go to the beach, beach, travel, road trip, swimming
Go to the mall, mall, shopping, shop
Clean the house, clean, laundry, linis, chores
See friends, friends, family, eat out, kain
Run errands, errands, bills, bank
Play games, games, video games, mobile legends, basketball`],
  ['Name something that’s hard to share', `The last slice, last slice, pizza, food, dessert, fries
A blanket, blanket, kumot
A phone charger, charger, power bank
A bathroom, bathroom, cr
A bed, bed, pillow, kama
Money, secrets, password, netflix password
An umbrella, umbrella, payong
The remote, remote, tv, tv remote`],
  ['Name something you’d find on a dashboard', `A religious figure, sto nino, rosary, saint, cross
An air freshener, air freshener, freshener, pabango
Dust, alikabok, dirt
A bobblehead, bobble head, toy, stuffed toy, figurine
A phone, phone holder, phone mount, dashcam
Parking tickets, ticket, receipts, coins, sticker
Sunglasses, shades, glasses
Tissue, tissue box, wipes, alcohol, sanitizer`],
  ['Name something people eat with their hands', `Fried chicken, chicken, manok, chicken joy
Pizza, pizza slice
Burger, sandwich, hotdog
Fries, french fries, chips, chichirya
Crab, shrimp, seafood, alimango, hipon
Rice, kanin, kamayan, boodle fight
Barbecue, bbq, isaw, ribs, wings
Fruit, prutas, mango, banana`],
  ['Name something people always burn when they cook', `Rice, sinaing, tutong
Garlic, bawang, onion
Toast, bread, tinapay
Pancakes, pancake, eggs, itlog
Fish, isda, tuyo, daing
Meat, pork, steak, barbecue
Cookies, cake, brownies
Popcorn, water, the pot, kaldero`],
  ['Name something you’d find in every Filipino kitchen', `Rice, bigas, rice cooker, rice dispenser
Soy sauce, toyo
Vinegar, suka
A giant spoon and fork, giant spoon, big spoon, wooden spoon
Garlic, bawang, onion, sibuyas
A last supper picture, last supper, painting
Old ice cream tubs, ice cream tub, plastic containers, tupperware
Fish sauce, patis, bagoong`],
  ['Name something people put in halo-halo', `Ice, shaved ice, yelo
Leche flan, flan
Ube, ube halaya, purple yam
Milk, evaporated milk, gatas
Beans, red beans, monggo, munggo
Ice cream, sorbetes
Banana, saging, jackfruit, langka
Gulaman, sago, jelly, nata de coco, kaong`],
  ['Name something you’d order at a carinderia', `Adobo, chicken adobo, pork adobo
Extra rice, rice, kanin, garlic rice
Sinigang, soup, sabaw, nilaga, bulalo
Fried fish, fish, isda, bangus, tilapia
Menudo, afritada, kaldereta, mechado
Sisig, pork sisig, lechon kawali
Vegetables, gulay, pinakbet, chopsuey, monggo
Soft drinks, coke, softdrinks, soda`],
  ['Name a food people only eat when they’re sick', `Lugaw, arroz caldo, porridge, congee, rice porridge
Soup, sopas, chicken soup, sabaw, noodles
Crackers, skyflakes, biscuits
Bananas, banana, saging
Ginger tea, salabat, tea, ginger
Gatorade, pocari sweat, sports drink
Bread, toast, plain bread, tinapay
Oranges, orange, apple, fruit, calamansi juice`],
  ['Name something people drink in the morning', `Coffee, kape, barako, brewed coffee
Water, warm water, tubig
Milk, gatas, bear brand
Hot chocolate, milo, tsokolate, sikwate
Tea, tsaa, green tea
Orange juice, juice, calamansi juice
A smoothie, smoothie, shake, protein shake
Vitamins, yakult, probiotic`],
  ['Name a street food', `Fish balls, fishball, squid balls, kikiam
Isaw, bituka, intestines
Kwek-kwek, quail eggs, tokneneng
Balut, penoy, egg
Banana cue, turon, camote cue
Taho
Corn, mais, buttered corn
Barbecue, bbq, pork barbecue, betamax, adidas`],
  ['Name something you’d never eat again', `Balut, penoy
Ampalaya, bitter gourd, bitter melon
Insects, bugs, kamaru, crickets
Anything expired, expired food, spoiled food, panis
Raw meat, raw fish, kilawin, sushi
Durian
Really spicy food, spicy, sili, hot sauce
Hospital food, airplane food, cafeteria food`],
  ['Name something people do at an eat-all-you-can', `Skip lunch first, fast, not eat all day, don’t eat before
Go straight to the meat, meat, steak, lechon
Fill the whole plate, full plate, get too much, pile up food
Loosen their belt, belt, unbutton pants, wear loose pants
Go back five times, go back, second round, refill
Hide food in a bag, take food home, sneak food out
Complain they’re full, too full, busog, stomach ache
Skip the rice, no rice, avoid rice`],
  ['Name something people argue about at dinner', `Money, bills, pera
Politics, government, politiko, election
Who washes the dishes, dishes, hugas, chores
Phones at the table, phone, cellphone, gadgets
Grades, school, homework
Who gets the last piece, last piece, food, ulam
What to watch, tv, remote, movie
Boyfriends and girlfriends, boyfriend, girlfriend, jowa, relationship`],
  ['Name something you’d find at the bottom of a bag', `Coins, barya, loose change, money
Receipts, resibo, paper, tickets
Crumbs, biscuit crumbs, food
Candy wrappers, wrapper, candy, gum
Pens, pen, ballpen
Tissue, used tissue, wipes
Lipstick, lip balm, makeup, hair tie
Keys, key, susi`],
  ['Name something people do while brushing their teeth', `Look in the mirror, mirror, make faces
Use their phone, phone, scroll, watch videos
Walk around the house, walk, walk around
Sing, hum, kanta, dance
Think, daydream, stare
Get dressed, choose clothes, fix hair, comb hair
Sit on the toilet, pee, poop, toilet
Talk with their mouth full, talk, talk to someone`],
  ['Name something in the bathroom people don’t share', `Toothbrush, sipilyo
Towel, tuwalya
Razor, shaver, blade
Underwear, panty, brief
Bath sponge, sponge, loofah, panghilod
Soap, bar soap, sabon
Skincare, face wash, facial wash, makeup
Hairbrush, comb, suklay`],
  ['Name something people do to fall asleep', `Count sheep, sheep, count
Use their phone, phone, scroll, tiktok
Listen to music, music, podcast, rain sounds
Read a book, read, book
Drink milk, warm milk, milk, tea
Turn off the lights, lights, dark, patay ilaw
Pray, dasal, meditate, breathe
Watch a series, tv, netflix, movie`],
  ['Name something that keeps people up at night', `Their phone, phone, social media, tiktok
Coffee, kape, caffeine, milk tea
Noisy neighbors, neighbors, noise, karaoke, dogs
Mosquitoes, lamok, bugs
Worrying, problems, stress, overthinking
The heat, hot, init, no aircon
A crying baby, baby, kids
Scary movies, horror movie, ghosts, multo`],
  ['Name something people hide from their parents', `A boyfriend or girlfriend, boyfriend, girlfriend, jowa
Bad grades, grades, report card, bagsak
What they really spent, spending, money, price, online shopping
Tattoos, tattoo, piercing
Where they went, where they were, party, gala
Drinking or smoking, alcohol, smoking, vape, yosi, inom
Something they broke, broken things, broken vase, dent in the car
Snacks, food, junk food`],
  ['Name something moms always say', `Clean your room, clean up, linis
Because I said so, basta, i said so
Eat your food, eat, kumain ka na, finish your food
Take a jacket, jacket, umbrella, magdala ng payong
Where are you, nasaan ka na, what time are you coming home, come home
I told you so, told you, sabi ko sa yo
Get off your phone, phone, cellphone, kaka cellphone mo yan
When I was your age, noong panahon namin, back in my day`],
  ['Name something dads are always doing', `Fixing something, fix, repair, kumpuni
Sleeping in front of the TV, sleep, nap, tulog
Watching the news, news, watch tv, basketball
Telling bad jokes, jokes, dad jokes, corny jokes
Washing the car, car, carwash
Turning off lights, lights, electric bill, turn off aircon
Grilling, barbecue, cook, ihaw
Drinking coffee, coffee, kape, beer`],
  ['Name something a lolo always talks about', `The old days, noong araw, his youth, panahon namin
The war, war, giyera, japanese time
How cheap things were, prices, cheap, mura
His health, health, rayuma, back pain, medicine
Politics, politiko, presidents, government
Basketball, boxing, sports, sabong
His first job, work, job, hard work
Lola, how he met lola, courtship, ligaw`],
  ['Name something kids do when it’s quiet', `Draw on the walls, walls, drawing, write on the wall
Make a mess, mess, spill something, kalat
Eat something they shouldn’t, eat, candy, chocolate
Play with makeup, makeup, lipstick
Use a phone, phone, tablet, ipad, youtube
Cut something, scissors, cut their hair, hair
Sleep, tulog, nap
Hide, tago, hide something`],
  ['Name something kids are afraid of', `The dark, dark, dilim
Ghosts, multo, aswang, mumu, monsters
The dentist, dentist, doctor, injection, tusok
Their mother’s slipper, tsinelas, palo, belt, mom
Dogs, dog, aso
Clowns, clown, mascot
Thunder, kulog, lightning, kidlat
Insects, cockroach, ipis, spider, bugs`],
  ['Name something kids say to avoid sleeping', `I’m not sleepy, not sleepy, not tired
Five more minutes, five minutes, mamaya na, one more
I’m thirsty, water, thirsty, uhaw
I need to pee, pee, bathroom, cr, wiwi
I’m hungry, hungry, gutom, food
I’m scared, scared, takot, there’s a monster
Read me a story, story, one more story, book
I forgot my homework, homework, assignment`],
  ['Name something you’d find in a school bag', `Notebooks, notebook, kwaderno
Pencil case, pencil, pen, ballpen, lapis
Books, book, libro
Lunch box, lunch, baon, snacks
Water bottle, tumbler, water, tubig
An umbrella, umbrella, payong, raincoat
Old test papers, test paper, papers, assignment
A phone, cellphone, charger, calculator`],
  ['Name an excuse for not doing homework', `I forgot, forgot, nakalimutan
I left it at home, left it, naiwan
My dog ate it, dog, kinain ng aso
I was sick, sick, may sakit, fever
No internet, internet, wifi, brownout, no power
I didn’t know there was any, didn’t know, absent, no one told me
It was too hard, hard, didn’t understand, mahirap
I fell asleep, sleep, nakatulog, tired`],
  ['Name something that happens on the first day of school', `Introduce yourself, introductions, introduce, pakilala
Make new friends, friends, new classmates
Kids crying, crying, iyak
Finding the classroom, look for the room, getting lost, lost
Heavy traffic, traffic
New bags and shoes, new bag, new shoes, new uniform, uniform
Pick a seat, seat, seating arrangement, chairs
Waking up early, wake up early, late, puyat`],
  ['Name a school subject people were bad at', `Math, mathematics, algebra, geometry
Science, chemistry, physics, biology
History, araling panlipunan, social studies
English, grammar, spelling
PE, physical education, gym, sports
Filipino, tagalog, panitikan
Music, singing, recorder, flute
Art, drawing, home economics`],
  ['Name something people do during a boring class', `Sleep, tulog, nap
Draw, doodle, drawing
Pass notes, notes, write letters
Text, phone, cellphone, games
Talk to a seatmate, talk, chismisan, chismis, daldal
Look at the clock, clock, watch the time, count minutes
Look out the window, window, daydream, stare
Go to the bathroom, bathroom, cr, ask to go out`],
  ['Name something teachers hear every day', `May I go out, go to the bathroom, can i go to the cr
I forgot my homework, homework, assignment
Good morning, good morning teacher, good morning ma’am
He started it, he hit me, sumbong, teacher si ano
What page, what page is it, which page
Is this going to be graded, graded, is this on the test, will this be on the quiz
Can we go early, go home, early dismissal, uwian na
I don’t understand, please repeat, repeat, can you repeat that`],
  ['Name something you buy for a baby', `Diapers, diaper, lampin
Milk, formula, gatas, bottles
Clothes, damit, onesie, baru baruan
Toys, laruan, rattle
A stroller, stroller, car seat
A crib, crib, kuna, duyan
Baby wipes, wipes, powder, pulbos, lotion
Shoes, socks, mittens, booties`],
  ['Name something neighbors complain about', `Loud karaoke, karaoke, videoke, loud music, noise
Parking, blocked gate, car, parked cars
Barking dogs, dogs, dog, barking, tahol
Garbage, basura, trash
Smoke, siga, burning leaves, smell
Gossip, chismis, chismosa
Loud kids, kids, children, ball
Construction, repairs, drill, hammering`],
  ['Name something you’d borrow from a neighbor', `Sugar, asukal, salt, asin
A ladder, ladder, hagdan
Tools, hammer, martilyo, screwdriver
An egg, egg, itlog, rice, bigas
Chairs, monobloc chairs, upuan, table
The Wi-Fi, wifi, internet, password
Money, pera, cash
Ice, yelo, water, tubig`],
  ['Name something people do when a cockroach flies', `Scream, sigaw, shout
Run, takbo, run away
Throw a slipper, slipper, tsinelas, hit it
Jump on a chair, jump, climb a chair, chair
Call someone, call dad, call mom, ask for help
Spray it, baygon, spray, insecticide
Cover their head, hide, blanket, cover
Freeze, stand still, panic, cry`],
  ['Name something people do in the car during traffic', `Listen to music, music, radio, podcast
Sing, kanta, car karaoke
Use their phone, phone, scroll, text
Eat, snack, kain, chips
Sleep, tulog, nap
Complain, get mad, curse, reklamo
Honk, busina, beep
Talk, kwentuhan, call someone`],
  ['Name something you’d see on EDSA', `Traffic, trapik
Buses, bus, carousel
Billboards, billboard, ads, advertisements
Motorcycles, motor, riders, angkas
The MRT, mrt, train
Traffic enforcers, mmda, police, enforcer
Vendors, vendor, people selling, water and chicharon
Malls, mall, sm, megamall`],
  ['Name something people do in a jeepney', `Pay the fare, fare, bayad po, pass the fare
Shout para, para po, para, stop
Sleep, tulog, nap
Hold on to the rail, hold on, kapit, rail
Cover their nose, nose, smoke, face mask, hanky
Squeeze in, siksikan, move over, usog
Look for change, coins, barya, sukli
Listen to the radio, music, sounds, radio`],
  ['Name something people do at the airport', `Wait, hintay, sit, tambay
Line up, line, pila, check in
Cry, say goodbye, paalam, hug
Eat, food, kain, coffee
Sleep, tulog, nap on chairs
Shop, duty free, buy pasalubong, souvenirs
Repack their luggage, repack, weigh their bags, open their luggage
Look for the gate, gate, run to the gate, look at the screen`],
  ['Name something that goes wrong on vacation', `Bad weather, rain, ulan, typhoon, bagyo
Lost luggage, luggage, bag, lost bag
A delayed flight, delay, flight cancelled, missed flight
Getting sick, sick, diarrhea, stomach ache, fever
Getting lost, lost, naligaw
Running out of money, no money, budget, overspending
A bad hotel, hotel, room, airbnb
Sunburn, sunburned, insect bites, jellyfish`],
  ['Name something people bring to the beach', `Sunscreen, sunblock, lotion
Swimsuit, bikini, trunks, rash guard
Towel, tuwalya, sarong, mat
Food, baon, lechon, liempo, chips
Sunglasses, shades, hat
Drinks, beer, water, soda
Slippers, flip flops, tsinelas
A floater, salbabida, ball, floaties`],
  ['Name something you’d hate to lose on a trip', `Passport, id, visa
Phone, cellphone
Money, wallet, pera, credit card
Luggage, bag, suitcase, maleta
The tickets, ticket, boarding pass
A child, kids, travel buddy, companion
Camera, laptop, gadgets
Hotel key, room key, keycard, keys`],
  ['Name something people do in a hotel room', `Jump on the bed, jump, bed
Take the toiletries, toiletries, shampoo, soap, slippers
Take photos, picture, selfie, room tour
Turn the aircon to coldest, aircon, full blast, cold
Sleep, tulog, rest
Check the bathroom, bathroom, shower, bathtub
Watch TV, tv, cable, netflix
Open the mini bar, mini bar, fridge, free water, coffee`],
  ['Name something people steal from hotels', `Shampoo, soap, toiletries, conditioner
Slippers, tsinelas
Towels, tuwalya, bathrobe, robe
Coffee and tea, coffee, tea, sugar, creamer
Pens, pen, notepad, paper
Hangers, hanger
Pillows, pillow, unan, blanket
Bottled water, water, breakfast food, bread`],
  ['Name something people bring as pasalubong', `Food, delicacies, pagkain
Dried mangoes, mango, mangoes
Chocolates, chocolate, candy
Shirts, t shirt, clothes, damit
Keychains, keychain, ref magnet, magnet
Otap, barquillos, piaya, polvoron, cookies
Perfume, lotion, soap, sabon
Lechon, chicharon, longganisa, danggit`],
  ['Name something Filipinos bring when they go abroad', `Dried fish, tuyo, danggit, dilis
Instant pancit canton, pancit canton, noodles, lucky me
Dried mangoes, mango, mangoes
Bagoong, shrimp paste, patis
Canned goods, corned beef, sardines, spam
Efficascent oil, haplas, vicks, white flower, katinko
Tabo, dipper
Spice mixes, magic sarap, sinigang mix, seasoning`],
  ['Name something inside a balikbayan box', `Chocolates, chocolate, candy
Canned goods, spam, corned beef
Shoes, sapatos, sneakers
Soap, sabon, shampoo, lotion
Perfume, cologne, pabango
Clothes, damit, shirts, bags
Toys, laruan, stuffed toy
Coffee, kape, vitamins, toothpaste`],
  ['Name something people do on New Year’s Eve', `Light fireworks, fireworks, paputok, lusis, firecrackers
Jump, jump at midnight, talon
Wear polka dots, polka dots, round things, red clothes
Eat, media noche, food, round fruits
Make noise, noise, torotot, bang pots
Count down, countdown, greet everyone, happy new year
Make a resolution, resolution, wish, goals
Drink, inom, party, beer`],
  ['Name a New Year’s resolution people break', `Lose weight, diet, pumayat
Exercise, gym, work out
Save money, save, ipon, stop spending
Eat healthy, eat less, no rice, no sweets
Quit smoking or drinking, quit smoking, stop drinking, yosi, vape
Wake up early, sleep early, sleep more
Less phone time, phone, social media, screen time
Read more, read books, learn something new, study`],
  ['Name something you’d see at Christmas in the Philippines', `Parols, parol, lantern, christmas lights
Carolers, caroling, namamasko, kids singing
Simbang Gabi, church, misa de gallo, mass
Puto bumbong, bibingka
A Christmas tree, tree, decorations
Traffic, heavy traffic, crowds
Family, reunion, relatives, noche buena
Gifts, regalo, aguinaldo, monito monita`],
  ['Name a bad Christmas gift', `Socks, medyas
A mug, mug, mugs, tumbler
A picture frame, picture frame, frame
Towels, towel, face towel, bimpo
Nothing, no gift, wala, empty box
Old clothes, clothes in the wrong size, clothes, shirt, damit
A calendar, calendar, planner
A re-gifted gift, regift, used gift, soap`],
  ['Name something ninongs do at Christmas', `Hide, tago, hide from godchildren
Give money, money, aguinaldo, pera
Say next year, next year, sa susunod na lang, promise
Turn off their phone, phone off, not reply, seen, block
Give a gift, gift, regalo, toy
Go out of town, travel, bakasyon, leave
Pretend to be broke, broke, no money, walang pera
Ask whose kid you are, who are you, kanino kang anak, ang laki mo na`],
  ['Name something people do at a swimming party', `Swim, langoy, ligo, float
Eat, food, kain, barbecue
Jump in the pool, jump, dive, talon, cannonball
Sing karaoke, karaoke, videoke, sing
Push someone in, push, tulak
Sit by the side, sit, watch, feet in the water, bantay
Put on sunscreen, sunscreen, sunblock
Take photos, photo, picture, selfie`],
  ['Name something people do in church', `Pray, dasal
Sing, kanta, choir
Sleep, tulog, antok
Kneel, luhod, stand
Give an offering, offering, donation, abuloy, money
Listen to the homily, homily, sermon, listen, priest
Use a fan, fan, pamaypay, paypay
Look at people, chismis, look at crush, talk`],
  ['Name a superstition Filipinos still follow', `Don’t sweep at night, sweep, walis, sweeping at night
Tabi tabi po, say tabi tabi po, excuse spirits, nuno
Pagpag after a wake, pagpag, don’t go straight home
Knock on wood, knock, wood
Black cats are bad luck, black cat, cat
Don’t sleep with wet hair, wet hair, blind
A fork falls, a visitor comes, falling fork, fallen spoon, kubyertos, visitor
No weddings in the same year, sukob, siblings wedding, don’t try the wedding dress`],
  ['Name something people do when they have a crush', `Smile a lot, smile, ngiti, kilig
Stalk their profile, stalk, facebook, instagram, check their page
Get shy, shy, hiya, blush, pula
Tell their friends, friends, tell everyone, kwento
Daydream, think about them, dream, imagine
Dress up, makeup, fix hair, pabango, look good
Tease them, tease, joke around, asar
Send a message, message, text, chat, good morning text`],
  ['Name something people do after a breakup', `Cry, iyak
Eat ice cream, eat, ice cream, chocolates
Cut their hair, haircut, new hair, dye hair
Listen to sad songs, sad songs, music, hugot
Delete photos, delete pictures, unfriend, block, burn photos
Go out with friends, friends, party, inom, drink
Go to the gym, gym, exercise, glow up
Text their ex, text, call them, message, beg`],
  ['Name a reason to say no to a second date', `They were rude, rude, bastos, bad attitude
They talked about their ex, ex
They were boring, boring, no spark, no chemistry
They were late, late, no show
Bad breath, smell, body odor, mabaho
They made me pay, kuripot, cheap, didn’t pay
On their phone all night, phone, cellphone
They didn’t match the photo, looked different, photo, catfish, filter`],
  ['Name something people do to impress a date', `Dress up, nice clothes, porma, suit
Wear perfume, perfume, pabango, cologne
Pay for dinner, pay, treat, libre
Bring flowers, flowers, bulaklak, chocolates
Cook, cook for them, luto
Open doors, open the door, be a gentleman, pull the chair
Brag, talk about work, show off, yabang
Tell jokes, joke, funny, make them laugh`],
  ['Name something couples fight about', `Money, pera, spending, gastos
Jealousy, selos, other girls, third party, ex
Where to eat, food, saan kakain
Not replying, late reply, seen, text, phone
Chores, dishes, cleaning, laundry
In-laws, family, biyenan, mother in law
Being late, late, slow, long time to get ready
Snoring, sleep, blanket, aircon, temperature`],
  ['Name something people do at a high school reunion', `Compare lives, brag, yabang, who’s successful
Take group photos, photo, picture
Look at old photos, yearbook, old pictures, throwback
Look for their old crush, crush, first love, ex
Say you haven’t changed, you look the same, you gained weight, tumaba ka
Drink, inom, beer
Dance to old songs, dance, old songs, sayaw
Talk about teachers, teachers, memories, old stories, kwento`],
  ['Name something you’d find at a children’s party', `Balloons, lobo
A clown, clown, magician, mascot
Spaghetti, spag, sweet spaghetti
Cake, birthday cake, cupcakes
Loot bags, loot bag, giveaways, prizes
Hotdogs with marshmallows, hotdog, marshmallow
Games, trip to jerusalem, pabitin, palayok
Fried chicken, chicken, jollibee, ice cream`],
  ['Name a party game everybody knows', `Trip to Jerusalem, musical chairs
Bring Me
Charades, act it out, henyo, pinoy henyo
Newspaper dance, stop dance, paper dance
Pabitin, piñata, pinata, palayok
Limbo, limbo rock
Bingo, raffle, cards
Calamansi relay, relay, egg and spoon, sack race`],
  ['Name something people do when Happy Birthday is sung to them', `Smile awkwardly, smile, awkward, ngiti
Clap along, clap, palakpak
Look at the cake, stare at the cake, cake, candles
Cry, iyak, tears of joy
Sing along, sing, sing to themselves
Cover their face, blush, shy, hide, hiya
Close their eyes and wish, wish, make a wish, close eyes
Dance, sway, sayaw`],
  ['Name something people do in a group chat', `Seen zone everyone, seen, not reply, ignore
Send memes, memes, funny videos, stickers, gifs
Plan a trip that never happens, plan, plans, drawing, outing
Send good morning photos, good morning, greetings, quotes
Gossip, chismis, make another group chat
Mute it, mute, leave, leave the group
Share photos, photos, pictures
Fight, argue, politics, away`],
  ['Name something people do when it rains hard', `Sleep, tulog, nap, matulog
Eat hot soup, soup, lugaw, champorado, noodles
Stay home, stay indoors, walang pasok, stay inside
Close the windows, windows, window
Take in the laundry, laundry, sampay, clothes
Play in the rain, bathe in the rain, ligo sa ulan
Bring out buckets, bucket, timba, leaks, tulo
Look for an umbrella, umbrella, payong, raincoat`],
  ['Name something people buy before a typhoon', `Canned goods, sardines, corned beef, de lata
Water, tubig, bottled water
Instant noodles, noodles, pancit canton
Candles, candle, kandila, matches
Batteries, battery, flashlight
Rice, bigas, kanin
Bread, tinapay, biscuits
Medicine, gamot, first aid`],
  ['Name something people do to beat the heat', `Turn on the aircon, aircon, electric fan
Take a bath, shower, ligo, bath
Go swimming, swim, pool, beach
Eat halo-halo, halo halo, ice cream, ice candy
Drink cold water, water, cold drinks, tubig
Go to the mall, mall, sm
Wear thin clothes, sando, shorts, no shirt
Use a hand fan, fan, pamaypay, abaniko`],
  ['Name something people do when they find money on the street', `Pick it up, pick up, pulot, take it
Look around first, look around, check if anyone saw
Buy food, food, treat, spend it
Look for the owner, owner, return it, give it back
Step on it, step, cover it with foot
Give it to church, donate, charity, church
Buy a lottery ticket, lotto, bet
Walk past it, ignore it, leave it, fake money`],
  ['Name something people do with a big lottery win', `Buy a house, house, lot, condo, bahay
Buy a car, car, kotse
Travel the world, travel, vacation
Quit their job, quit, resign
Hide from relatives, hide, tell no one, tago
Pay off debts, debt, bayaran ang utang, utang, loans
Put it in the bank, save, bank, invest, business
Help family, family, parents, give to family`],
  ['Name something people do to save money', `Bring baon, baon, pack lunch, cook at home
Commute, walk, ride the bus, jeep
Wait for sales, sale, discount, coupons, vouchers
Skip the coffee shop, coffee, milk tea, no starbucks
Use a piggy bank, piggy bank, alkansya, coins
Turn off the aircon, aircon, lights, electricity
Buy secondhand, ukay, ukay ukay, used
Stay home, not go out, no gala`],
  ['Name something people always say is too expensive', `Gas, gasoline, diesel
Onions, onion, sibuyas, vegetables
Rent, condo, house, land
Concert tickets, concert, tickets
Coffee, starbucks, latte
Electricity, electric bill, kuryente, meralco
Weddings, wedding, kasal, catering
Hospital bills, hospital, medicine, dentist`],
  ['Name something people buy on sale and don’t need', `Clothes, damit, shirts
Shoes, sapatos, sneakers
Gadgets, phone case, headphones, electronics
Makeup, lipstick, skincare
Kitchen tools, kitchen, pans, plates, containers
Home decor, decor, candles, pillows, vases
Toys, collectibles, stuffed toy, blind box
Food, snacks, groceries`],
  ['Name something people do at the grocery', `Eat the free taste, free taste, samples, tikim
Forget the list, list, forget something
Push the cart, cart, basket, ride the cart
Compare prices, price, check the price, look for sale
Line up, line, pila, cashier
Squeeze the fruit, fruit, smell the melon, tomatoes
Sneak in snacks, snacks, junk food, chocolate
Check the expiry date, expiration, expiry, read labels`],
  ['Name something people haggle over', `Clothes, damit, divisoria, ukay
Fish, isda, seafood
Fruits and vegetables, vegetables, gulay, fruits, prutas
Souvenirs, keychain, pasalubong
A used car, car, motorcycle, kotse
Taxi fare, fare, tricycle, taxi
Land, house, lot, rent
Shoes, bags, sapatos, bag`],
  ['Name something people check in an online review', `The stars, stars, star rating, rating
Photos, pictures, picture, video
Bad comments, bad reviews, complaints, negative
The size, size, sizing, fit
If it’s fake, fake, original, authentic, legit
How fast it ships, shipping, delivery, fast delivery
The quality, quality, sira, material
The price, price, value for money, sulit`],
  ['Name something people do when a parcel arrives', `Open it right away, open, unbox, unboxing
Look for cash, pay, cash, bayad, cod
Hide it from the family, hide, tago
Wonder what it is, wonder, forgot what i ordered, surprised
Film it, video, take a video, photo
Try it on, try it, sukat, fit
Pop the bubble wrap, bubble wrap, pop
Get disappointed, disappointed, wrong size, return it`],
  ['Name something people use their phone for', `Social media, facebook, tiktok, instagram
Texting, text, chat, messages
Calls, call, tawag
Photos, camera, selfie, picture
Games, mobile legends, laro
Videos, youtube, netflix
Alarm, clock, time, flashlight
Banking, gcash, pay bills, online shopping`],
  ['Name something people do when their phone is at one percent', `Look for a charger, charger, charge
Panic, scream, stress
Borrow a power bank, power bank
Send one last text, text, message, tell mom
Lower the brightness, brightness, lower, dim
Turn it off, turn off, airplane mode, low power mode
Keep using it, keep scrolling, ignore, nothing
Finish the call, call, end the call`],
  ['Name something people do on a video call', `Look at themselves, look at self, own face, fix hair
Say can you hear me, can you hear me, hello hello
Forget to unmute, mute, unmute, on mute
Freeze, choppy, lag, bad signal
Wear pajamas below, pajamas, shorts, no pants
Do something else, eat, multitask, cook
Wave goodbye, wave, bye, kaway
Use filters, filter, background, virtual background`],
  ['Name something people forget', `Passwords, password, pin
Birthdays, birthday, anniversary
Names, name, pangalan
Where they parked, parking, car
Their keys, keys, susi, umbrella
What they were about to say, what to say, sasabihin
To drink water, water, medicine, vitamins
To reply, reply, text back, message`],
  ['Name something people use as a password', `Their birthday, birthday, birthdate, date
Their name, name, nickname, surname
1234, 123456, 12345678, numbers
Password
A pet’s name, pet, dog, cat
Their child’s name, child, kids, anak
An anniversary, anniversary, monthsary
Their crush, crush, i love you, boyfriend, girlfriend`],
  ['Name something people take too many photos of', `Themselves, selfie, self, ootd
Food, pagkain, coffee
Their baby, baby, kids, children, anak
Pets, dog, cat
Sunsets, sunset, sky, clouds
Their travels, travel, beach, hotel, view
Concerts, concert, singer, fireworks
Flowers, plants, halaman, bulaklak`],
  ['Name a chore everybody avoids', `Washing dishes, dishes, hugas pinggan
Cleaning the toilet, toilet, bathroom, cr
Ironing, iron, plantsa
Folding clothes, fold, tupi, laundry
Taking out the trash, trash, garbage, basura
Sweeping, sweep, walis, mop, dusting
Cleaning the fridge, fridge, refrigerator, ref
Washing the car, car, watering the plants`],
  ['Name something people hang on a wall', `A clock, clock, orasan
Family photos, photos, pictures, wedding photo
A calendar, calendar, kalendaryo
A mirror, mirror, salamin
Diplomas, diploma, medals, certificates
Paintings, painting, poster, art
A crucifix, cross, last supper, sto nino
A TV, tv, television, aircon`],
  ['Name something you’d find in every living room', `A TV, tv, television
A sofa, sofa, couch, sala set
Family pictures, pictures, photos, graduation photo
An electric fan, electric fan, fan, aircon
A coffee table, center table, table
A remote, remote, remote control
Curtains, curtain, kurtina, window
A clock, clock, orasan, calendar`],
  ['Name something people keep fixing but never replace', `Slippers, tsinelas, shoes
An electric fan, electric fan, fan
The car, car, kotse, motorcycle
The faucet, faucet, gripo, leak, pipe
The roof, roof, bubong
Eyeglasses, glasses, salamin
A phone charger, charger, cable, cord
Umbrella, payong, bag, zipper`],
  ['Name something people use tape for', `Wrapping gifts, gift, gifts, regalo
Closing boxes, box, boxes, balikbayan box
Broken glasses, glasses, eyeglasses
Hanging posters, posters, poster, decorations, balloons
Torn books, book, books, torn paper, money
Leaks, leak, hose, pipe
Wires, wire, cables, charger, cord
Removing lint, lint, hair, dust`],
  ['Name something people do at the barber or salon', `Fall asleep, sleep, tulog, close eyes
Gossip, chismis, talk, kwentuhan
Look in the mirror, mirror, stare
Show a photo, photo, picture, peg
Read a magazine, magazine, phone
Say it’s nice when it isn’t, say it’s nice, lie, pretend to like it
Get a massage, massage, hilot, shampoo
Change hair color, dye hair, color, rebond, highlights`],
  ['Name something people do at the gym', `Take mirror selfies, selfie, mirror, photos
Run on the treadmill, treadmill, run, takbo
Lift weights, weights, barbell, dumbbell
Rest between sets, rest, sit, pahinga
Use the phone, phone, scroll, listen to music
Look at other people, watch others, stare, tingin
Stretch, warm up, zumba
Drink water, water, protein shake`],
  ['Name an excuse for skipping the gym', `Tired, pagod, no energy
It’s raining, rain, ulan
Too busy, busy, no time, work
Muscle pain, sore, body pain, masakit katawan
Tomorrow instead, tomorrow, bukas na lang, next week
Just ate, busog, full, hungry
No gym buddy, no one to go with, alone, walang kasama
Clothes in the wash, no clothes, no shoes, laundry`],
  ['Name something people do when they’re nervous', `Bite their nails, nails, kuko
Sweat, pawis, sweaty hands
Shake their legs, shake, legs, nanginginig, trembling
Pray, dasal, sign of the cross
Go to the bathroom, pee, bathroom, cr, ihi
Pace around, walk back and forth, walk, pace
Laugh, tawa, smile, giggle
Talk fast, stutter, talk too much, utal`],
  ['Name something that makes people sweat', `The sun, heat, hot weather, init, summer
Exercise, gym, running, workout
Spicy food, spicy, sili, hot soup
Job interviews, interview, exam, test
Public speaking, speech, talking in front, presentation
A crush, crush, first date, date
A full jeep, jeepney, commute, mrt, traffic
No electricity, brownout, power outage, no aircon`],
  ['Name something people do when they’re hungry', `Get cranky, cranky, galit, mad, sungit
Open the fridge, fridge, ref, look for food
Cook noodles, cook, instant noodles, luto
Order delivery, delivery, order food, grab
Drink water, water, tubig, coffee
Ask what’s for dinner, what’s for dinner, ano ulam, what’s the food
Eat chips, snacks, biscuits, candy
Sleep it off, sleep, tulog`],
  ['Name something people say when they’re not okay', `I’m fine, fine, okay lang ako, i’m okay
Nothing, wala, nothing’s wrong
I’m just tired, tired, pagod lang
Whatever, bahala ka, ikaw bahala
Leave me alone, alone, iwan mo ako
Haha, lol, laughing emoji
It’s up to you, up to you, sige lang, sige
Don’t worry about me, don’t worry, wag mo ko isipin`],
  ['Name something people cry over', `Movies, movie, teleserye, kdrama
A breakup, breakup, ex, love, heartbreak
Onions, onion, sibuyas
Losing a pet, pet, dog, death
Grades, exam, failed test, school
Weddings, wedding, kasal
Work, boss, job, stress
Goodbyes, goodbye, airport, leaving`],
  ['Name something people laugh at when they shouldn’t', `Someone falling, fall, nadapa, trip, slip
A fart, fart, utot
A wrong lyric, wrong lyrics, wrong word, mispronounced word
Someone singing badly, off key, singing, sintunado
A priest’s mistake, church, priest, mass
A funny name, name, surname
Kids getting scolded, kids, scolded, someone getting scolded
A bad haircut, haircut, hair, wig, toupee`],
  ['Name something that’s embarrassing at a job interview', `Arriving late, late
A ringing phone, phone, cellphone
Forgetting your own answer, forget, blank, mental block, speechless
A stained shirt, stain, dirty clothes, wrong clothes
A growling stomach, stomach, hungry, fart
Calling them the wrong name, wrong name, wrong company
Food in your teeth, teeth, bad breath, tinga
An open zipper, zipper, fly, bukas ang zipper`],
  ['Name something people put on their résumé that isn’t true', `Hardworking, masipag, hard worker
Good English, fluent in english, english, languages
Computer skills, excel, microsoft office, photoshop
Works well under pressure, pressure, can work under pressure
Team player, teamwork, good with people
Punctual, on time, never late
Hobbies, reading, reading books, sports
Experience, years of experience, work experience, job title`],
  ['Name something your boss would never say', `Go home early, go home, uwi na, early out
You get a raise, raise, salary increase, increase
I was wrong, wrong, sorry, my mistake
Take a long vacation, vacation, leave, day off
No more meetings, no meeting, cancel the meeting
Lunch is on me, lunch, libre ko, my treat
Come in late, sleep in, be late
Don’t work so hard, relax, rest, take it easy`],
  ['Name something people do when the boss is away', `Leave early, go home early, uwi, undertime
Take a long lunch, lunch, long break
Chat with officemates, chat, chismis, kwentuhan
Use their phone, phone, facebook, tiktok
Sleep, tulog, nap
Order food, food, milk tea, snacks, eat
Play music, music, sing, dance
Shop online, online shopping, shopee, lazada`],
  ['Name something people do at an office party', `Dance, sayaw, dance number
Eat, food, buffet, kain
Avoid the boss, avoid, hide from boss
Win a raffle, raffle, prizes, rice cooker
Drink too much, drink, inom, lasing
Sing karaoke, karaoke, sing, videoke
Take group photos, photos, picture, photo booth
Exchange gifts, exchange gift, gifts, kris kringle`],
  ['Name something people win at a raffle', `A TV, tv, television
Appliances, electric fan, rice cooker, fridge
Cash, money, pera
Gift certificates, gift check, gc, voucher
A sack of rice, rice, bigas
A phone, phone, tablet, laptop
A grocery basket, groceries, grocery, noche buena package
Nothing, wala, a consolation prize, umbrella, mug`],
  ['Name an animal you’d hear in the Philippines at night', `A gecko, gecko, tuko
A dog, dog, aso
A cat, cat, pusa
A frog, frog, palaka
A rooster, rooster, manok, tandang
A cricket, crickets, kuliglig
A mosquito, mosquito, lamok
A rat, rat, daga, mouse, bat`],
  ['Name an animal you’d hate to find in the house', `A snake, snake, ahas
A rat, rat, daga, mouse
A bat, bat, paniki
A gecko, gecko, tuko, lizard, butiki
A frog, frog, palaka
A bee, bee, bees, bubuyog, wasp
A spider, spider, gagamba
A cockroach, cockroach, ipis`],
  ['Name something a dog does that annoys its owner', `Bark all night, bark, tahol, barking
Chew shoes, chew, slippers, ngatngat
Pee inside the house, pee, poop, ihi, tae
Beg for food, beg, steal food
Shed hair, hair, fur, balahibo
Jump on guests, jump, jump on people
Dig up the garden, dig, plants, hole
Run away, escape, takas, get lost`],
  ['Name something a cat thinks it owns', `The bed, bed, kama, pillow
The house, house, bahay
The sofa, sofa, couch, chair
Its owner, owner, me, humans, you
The keyboard, keyboard, laptop, computer
Every box, box, boxes
The kitchen table, table, counter, kitchen
The windowsill, window, roof, bubong`],
  ['Name a pet people have besides a dog or cat', `Fish, goldfish, isda
Bird, parrot, love birds, ibon
Hamster, guinea pig, mouse
Rabbit, bunny, kuneho
Turtle, pagong
Chicken, rooster, manok, sisiw
Snake, ahas, lizard, iguana
Spider, gagamba, tarantula`],
  ['Name something people do when they think they see a ghost', `Scream, sigaw, shout
Run, takbo, run away
Pray, dasal, sign of the cross, rosary
Hide under the blanket, blanket, hide, kumot, tago
Turn on the lights, lights, light, switch on the light
Freeze, can’t move, stand still, faint
Wake someone up, wake up someone, call someone, call mom
Take a photo, photo, picture, video`],
  ['Name something you’d see in a horror movie', `A ghost, ghost, white lady, multo
Blood, dugo
An old house, old house, haunted house, mansion
A creepy doll, doll, manika
A creaking door, door, pinto
Someone going in alone, going alone, splitting up
A dark forest, forest, gubat, cemetery
A mirror, mirror, bathroom, salamin`],
  ['Name something people do while watching a scary movie', `Cover their eyes, cover eyes, takip mata
Scream, sigaw, shout
Hug a pillow, pillow, hug someone, blanket
Laugh, tawa, joke
Look away, look at phone, phone
Eat popcorn, popcorn, eat, snacks
Warn the actor, talk to the screen, don’t go there, wag ka pumunta
Hold someone’s hand, hold hands, grab someone, kapit`],
  ['Name something annoying people do in a movie house', `Use their phone, phone, bright phone, text
Talk, daldal, chat, noisy
Tell the ending, spoiler, spoil, ending
Kick your seat, kick, sipa, seat
Chew loudly, noisy food, chips, plastic
Arrive late, late, block the view
Snore, hilik, sleep
Bring a crying baby, baby, kids, crying`],
  ['Name something that happens in every teleserye', `A slap, slap, sampal
Switched babies, switched at birth, lost child, nawawalang anak
Amnesia, lose memory, forget
A kidnapping, kidnap, hostage, warehouse
A rich mother-in-law, evil mother in law, rich mom, matapobre, kontrabida
A car accident, accident, car crash, coma
A wedding gets stopped, wedding, itigil ang kasal
A love triangle, triangle, kabit, third party, affair`],
  ['Name something people do at a concert', `Sing along, sing, kanta
Take videos, video, phone, picture
Scream, sigaw, shout
Dance, jump, sayaw, talon
Wave a lightstick, lightstick, wave, flashlight
Cry, iyak
Buy merch, merch, shirt, souvenir
Line up for hours, line, pila, wait`],
  ['Name a song everyone sings along to', `Happy Birthday
My Way
Dancing Queen, abba, mamma mia
Bohemian Rhapsody, queen, we are the champions
I Want It That Way, backstreet boys
Let It Go, frozen
Ang Huling El Bimbo, eraserheads, el bimbo
Jingle Bells, christmas in our hearts, jose mari chan, christmas song`],
  ['Name something Filipinos are famous for', `Singing, singers, karaoke, kanta
Hospitality, hospitable, welcoming, friendly
Boxing, manny pacquiao, pacquiao
Beauty queens, beauty pageant, miss universe
Beaches, beach, boracay, palawan, islands
Food, adobo, lechon, sinigang
Basketball, billiards, sports
Nurses, nurse, ofw, seafarers, caregivers`],
  ['Name something people do with their lips in the Philippines', `Point, turo, pointing
Kiss, halik, beso
Smile, ngiti
Pout, nguso, duck face
Whistle, sipol
Talk, gossip, chismis, daldal
Put on lipstick, lipstick, lip gloss, lip balm
Say psst, psst, sitsit`],
  ['Name a place Filipinos go in summer', `Boracay
Baguio, benguet, la trinidad
Palawan, el nido, coron
Batangas, laiya, anilao
La Union, elyu, san juan
Tagaytay, taal
Siargao, surigao
Pansol, laguna, hot spring, resort, swimming pool`],
  ['Name something people do in Baguio', `Eat strawberries, strawberry, strawberry taho
Shop at the night market, night market, ukay ukay, shopping
Row a boat, boat, burnham park, swan boat
Ride a horse, horse, wright park
Buy ube jam, ube jam, good shepherd, peanut brittle, broom
Wear jackets, jacket, hoodie, sweater
Take photos, picture, mines view, selfie
Complain about the cold, cold, lamig, ginaw`],
  ['Name something you’d see at a basketball court on a Sunday', `People playing, players, basketball players, game, liga
Rubber slippers, slippers, tsinelas, barefoot
Shirtless men, shirtless, no shirt, topless
Kids running around, kids, children, bata
A fight, fight, argument, suntukan
Fish ball vendor, vendor, fishball, food
A tent, tent, party, birthday, wake
Drying laundry, laundry, rice drying, clothes`],
  ['Name something people do when their team loses', `Blame the referee, referee, ref, luto
Cry, iyak, sad
Turn off the TV, tv, walk out, leave
Shout, sigaw, curse, mura
Say next time, next time, next year, bawi
Eat, drink, inom, beer
Pay the bet, bet, pusta, pay
Blame one player, player, coach, blame the coach`],
  ['Name something people cheat at', `Exams, exam, test, quiz
Cards, card game, tong its, poker
Diets, diet, eating
Relationships, love, partner, boyfriend, asawa
Taxes, tax, money
Board games, monopoly, scrabble
Hide and seek, taguan, tag, kids games
Lines, line, pila, singit`],
  ['Name a game Filipino kids play outside', `Patintero
Hide and seek, taguan, tagu taguan
Tumbang preso, tin can
Piko, hopscotch
Langit lupa, tag, habulan, mataya taya
Chinese garter, luksong tinik, jump rope, ten twenty
Basketball, football, badminton
Holen, marbles, teks, jolens`],
  ['Name something people wear only at home', `Pajamas, pajama, pambahay
Old shirts, shirts, shirt, old shirt, campaign shirt, torn shirt
A duster, duster, daster
House slippers, slippers, tsinelas
Boxers, underwear, brief
A towel, towel, tuwalya, bathrobe
Hair curlers, curlers, headband, face mask
Short shorts, shorts, sando`],
  ['Name something people wear that hurts', `High heels, heels, takong
Tight jeans, jeans, tight pants, skinny jeans
New shoes, shoes, leather shoes, sapatos
A bra, bra, underwire
Heavy earrings, earrings, hikaw
A necktie, necktie, tie, collar
Braces, retainers, retainer
A corset, corset, girdle, shapewear, barong`],
  ['Name something people wear to look smarter', `Glasses, eyeglasses, salamin
A suit, suit, coat, blazer, amerikana
A necktie, necktie, tie
A polo shirt, polo, collared shirt, long sleeves
Leather shoes, shoes, heels
A watch, watch, smartwatch, relo
A company ID, id, lanyard
A turtleneck, turtleneck, sweater, black shirt`],
  ['Name something people do in front of a mirror', `Fix their hair, hair, comb, suklay
Take a selfie, selfie, photo, picture
Pop pimples, pimple, tigyawat, check face
Put on makeup, makeup, lipstick
Flex, muscles, check their body, tummy
Practice a speech, practice, talk, talk to self
Dance, sayaw, sing
Brush their teeth, toothbrush, shave`],
  ['Name something people lie about', `Their age, age, edad
Their weight, weight, timbang
How much it cost, price, money, how much
Where they are, on the way, location, malapit na
Their salary, salary, sahod, income
Being busy, busy, sick, may sakit
Being single, single, relationship, boyfriend
Liking a gift, gift, food, compliments`],
  ['Name a prank people play on a friend', `Hide their things, hide, tago, hide their phone
Scare them, scare, gulat, takot
Send a fake text, fake text, fake message, prank call
Put salt in their drink, salt, hot sauce, food
Give them an empty box, empty box, empty gift, fake gift
Post on their account, facebook, post, hack
Draw on their face, face, marker, drawing
Pull the chair, chair, whoopee cushion, upuan`],
  ['Name something you’d find in a doctor’s waiting room', `Old magazines, magazine, newspaper
Sick people, patients, patient, coughing people
Chairs, chair, upuan, bench
A TV, tv, television
A receptionist, receptionist, secretary, nurse
A crying child, baby, kids, crying
Alcohol, hand sanitizer, sanitizer, face mask
A long line, line, pila, number`],
  ['Name something lola uses to cure everything', `Vicks, vaporub, ointment, efficascent oil
Prayer, dasal, holy water, rosary
Ginger tea, salabat, ginger, luya
Hot soup, soup, lugaw, tinola
Massage, hilot
Guava leaves, bayabas, herbs, oregano, lagundi
Warm water, water, tubig, hot water
A towel on the back, towel, bimpo, tuwalya`],
  ['Name something you’d hear at a wet market', `Prices being shouted, price, magkano, presyo
Suki, ate, kuya, ganda
Chopping meat, chopping, cleaver, knife, tadtad
Someone haggling, haggling, tawad, discount
Live chickens, chicken, manok, rooster
Fresh fish here, fish, isda, sariwa
Radio music, radio, music
Splashing water, water, boots, tubig`],
  ['Name something that’s never on time', `Friends, friend, barkada
Buses, bus, train, mrt
Flights, flight, airplane, plane
Government projects, construction, road works, government
Doctors, doctor, dentist
Salary, sahod, payday, bonus
Food delivery, delivery, rider, parcel
Parties, party, wedding, bride`],
  ['Name something people do when they say they’re on the way', `Still in the shower, shower, ligo, bath
Still in bed, bed, sleep, tulog
Getting dressed, dress, choosing clothes, bihis
Eating, eat, kain, breakfast
Looking for their keys, keys, look for something, wallet
Booking a ride, booking, book a grab, grab, taxi
Watching TV, tv, netflix, phone, scrolling
Putting on makeup, makeup, fix hair`]
];
