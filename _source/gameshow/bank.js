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
Tissue, tissue box, wipes, alcohol, sanitizer`]
];
