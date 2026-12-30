// The Church pack: Bible stories, verses and church life. How a pack is put together: pack-trivia.js. Don't read it if you want to play!
// It keeps to what every church shares. A verse has a third value, where it stands, which shows up once the puzzle is solved. Verses are word for word from the World English Bible or the
// King James Version, both in the public domain, and check-packs.mjs can compare them with the text. Other translations need a license, so don't quote from them.
export const ABOUT = { name: 'Church', note: 'Bible stories, verses, hymns and Sunday mornings' };
export const PUZZLES = [
  ['From the Psalms', 'The Lord is my shepherd', 'Psalm 23:1'], ['From the Psalms', 'Be still and know that I am God', 'Psalm 46:10'], ['From the Psalms', 'The heavens declare the glory of God', 'Psalm 19:1'], ['From the Psalms', 'Make a joyful noise unto the Lord', 'Psalm 100:1'],
  ['From the Psalms', 'My cup runneth over', 'Psalm 23:5'], ['From the Psalms', 'Your word is a lamp to my feet', 'Psalm 119:105'], ['From the Psalms', 'Taste and see that the Lord is good', 'Psalm 34:8'],
  ['From Proverbs', 'A soft answer turneth away wrath', 'Proverbs 15:1'], ['From Proverbs', 'Iron sharpens iron', 'Proverbs 27:17'], ['From Proverbs', 'A friend loves at all times', 'Proverbs 17:17'], ['From Proverbs', 'Pride goes before destruction', 'Proverbs 16:18'],
  ['Jesus said', 'I am the good shepherd', 'John 10:11'], ['Jesus said', 'I am the light of the world', 'John 8:12'], ['Jesus said', 'I am the bread of life', 'John 6:35'], ['Jesus said', 'You are the salt of the earth', 'Matthew 5:13'],
  ['Jesus said', 'Love your enemies', 'Matthew 5:44'], ['Jesus said', 'Blessed are the peacemakers', 'Matthew 5:9'], ['Jesus said', 'The truth will make you free', 'John 8:32'], ['Jesus said', 'My yoke is easy and my burden is light', 'Matthew 11:30'],
  ['Jesus said', 'I will make you fishers of men', 'Matthew 4:19'], ['Jesus said', 'With God all things are possible', 'Matthew 19:26'], ['Jesus said', 'Give us today our daily bread', 'Matthew 6:11'], ['Jesus said', 'You shall love your neighbor as yourself', 'Matthew 22:39'],
  ['Paul wrote', 'Pray without ceasing', '1 Thessalonians 5:17'], ['Paul wrote', 'Rejoice in the Lord always', 'Philippians 4:4'], ['Paul wrote', 'God loves a cheerful giver', '2 Corinthians 9:7'], ['Paul wrote', 'If God is for us who can be against us', 'Romans 8:31'],
  ['Paul wrote', 'I have fought the good fight', '2 Timothy 4:7'], ['Paul wrote', 'The greatest of these is love', '1 Corinthians 13:13'], ['Paul wrote', 'I can do all things through Christ', 'Philippians 4:13'],
  ['A verse to know by heart', 'For God so loved the world', 'John 3:16'], ['A verse to know by heart', 'In the beginning God created', 'Genesis 1:1'], ['A verse to know by heart', 'Be strong and courageous', 'Joshua 1:9'], ['A verse to know by heart', 'They shall mount up with wings as eagles', 'Isaiah 40:31'],
  ['A verse to know by heart', 'The joy of the Lord is your strength', 'Nehemiah 8:10'], ['A verse to know by heart', 'Faith without works is dead', 'James 2:26'], ['A verse to know by heart', 'We will serve the Lord', 'Joshua 24:15'], ['A verse to know by heart', 'To every thing there is a season', 'Ecclesiastes 3:1'],
  ['A Bible story', 'Daniel in the lions’ den'], ['A Bible story', 'David and Goliath'], ['A Bible story', 'Noah builds an ark'], ['A Bible story', 'Moses parts the Red Sea'], ['A Bible story', 'Jonah and the big fish'], ['A Bible story', 'The walls of Jericho fall down'],
  ['A Bible story', 'Joseph and his colorful coat'], ['A Bible story', 'Adam and Eve in the garden'], ['A Bible story', 'Samson gets a haircut'], ['A Bible story', 'Zacchaeus climbs a tree'], ['A Bible story', 'Peter walks on water'], ['A Bible story', 'Jesus calms the storm'],
  ['A Bible story', 'Five loaves and two fish'], ['A Bible story', 'Water turns into wine'], ['A Bible story', 'Paul and Silas sing in prison'], ['A Bible story', 'Queen Esther saves her people'], ['A Bible story', 'Gideon and his three hundred men'], ['A Bible story', 'Ravens bring Elijah his food'],
  ['A Bible story', 'A donkey talks to Balaam'], ['A Bible story', 'Naaman washes seven times'], ['A Bible story', 'Jacob dreams of a ladder'], ['A Bible story', 'Ruth stays with Naomi'], ['A Bible story', 'Solomon asks for wisdom'], ['A Bible story', 'Shadrach Meshach and Abednego'],
  ['A Bible story', 'A baby in a basket on the Nile'], ['A Bible story', 'The rooster crows for Peter'], ['A Bible story', 'Breakfast with Jesus on the beach'], ['A Bible story', 'The stone was rolled away'], ['A Bible story', 'Lazarus walks out of the tomb'],
  ['The first Christmas', 'The wise men follow a star'], ['The first Christmas', 'No room for them in the inn'], ['The first Christmas', 'Shepherds watching their flock'], ['The first Christmas', 'Gold and frankincense and myrrh'],
  ['Jesus told this one', 'The prodigal son comes home'], ['Jesus told this one', 'The good Samaritan stops to help'], ['Jesus told this one', 'One lost sheep out of a hundred'], ['Jesus told this one', 'A house built on the rock'], ['Jesus told this one', 'As small as a mustard seed'],
  ['A hymn', 'Amazing Grace'], ['A hymn', 'How Great Thou Art'], ['A hymn', 'Great Is Thy Faithfulness'], ['A hymn', 'It Is Well with My Soul'], ['A hymn', 'What a Friend We Have in Jesus'], ['A hymn', 'To God Be the Glory'], ['A hymn', 'The Old Rugged Cross'], ['A hymn', 'Blessed Assurance'],
  ['Heard on Sunday', 'Please silence your phones'], ['Heard on Sunday', 'The choir needs more tenors'], ['Heard on Sunday', 'Stay for lunch after the service'], ['Heard on Sunday', 'Turn to your neighbor and smile'], ['Heard on Sunday', 'Who left their Bible here'], ['Heard on Sunday', 'One last song before we go'],
  ['Heard on Sunday', 'We saved you a seat in front'], ['Heard on Sunday', 'And now for the announcements'], ['Heard on Sunday', 'Who is bringing the pancit'], ['Heard on Sunday', 'See you again next Sunday'], ['Heard on Sunday', 'Please stand for the opening song'],
  ['In the back row', 'Somebody is already asleep'], ['In the back row', 'Is it almost time for lunch'], ['In the back row', 'Pass the candy quietly']
];
export const QUESTIONS = [
  ['Name one of the four Gospels', `John, juan
Matthew, mateo
Mark, marcos
Luke, lucas, lukas`, 1],
  ['Name one of the first five books of the Bible', `Genesis
Exodus, exodo
Deuteronomy, deuteronomio
Leviticus, levitico
Numbers, mga bilang, bilang`, 1],
  ['Name a fruit of the Spirit besides love', `Joy, kagalakan, joyfulness
Peace, kapayapaan
Patience, longsuffering, pagtitiyaga, forbearance
Kindness, kabaitan, kagandahang loob
Self-control, self control, temperance, pagpipigil sa sarili, pagpipigil
Faithfulness, faith, katapatan
Goodness, kabutihan
Gentleness, meekness, kahinahunan`, 1],
  ['Name a piece of the armor of God', `Helmet of salvation, helmet, salvation
Shield of faith, shield, faith
Sword of the Spirit, sword, word of god
Breastplate of righteousness, breastplate, righteousness
Belt of truth, belt, truth
Shoes of peace, shoes, sandals, gospel of peace, boots`, 1],
  ['Finish it: “Blessed are…”', `The poor in spirit, poor
The peacemakers, peacemaker
The meek, gentle, humble
The merciful, mercy
The pure in heart, pure
Those who mourn, mourn, sad
The hungry for righteousness, those who hunger, hunger, hunger and thirst, thirst, hungry
The persecuted, persecuted for righteousness, persecution`, 1],
  ['Name something the Ten Commandments say not to do', `Kill, murder, pumatay
Steal, magnakaw, stealing
Lie, bear false witness, false witness, lying, magsinungaling
Commit adultery, adultery, cheat, mangalunya
Covet, envy, jealousy, want what others have, inggit
Worship other gods, other gods, have other gods
Make an idol, idols, idol, graven image, images
Misuse God’s name, name in vain, swear, use the lord’s name in vain`, 1],
  ['Name something God made in the first six days', `People, adam and eve, man, humans, tao
Light, liwanag, day and night
Animals, hayop, land animals
The sun, moon and stars, sun, moon, stars, araw, buwan, bituin
Land and sea, land, sea, dry land, earth, water, seas
Plants and trees, plants, trees, grass, halaman, puno
Birds and fish, birds, fish, ibon, isda, sea creatures
The sky, sky, heaven, langit, firmament`, 1],
  ['Name somebody on Noah’s ark', `Noah, noe
His wife, noah’s wife, asawa
Shem, sem
Ham
Japheth, jafet
The sons’ wives, daughters in law, sons wives, manugang
The animals, animals, hayop`, 1],
  ['Name a fisherman Jesus called to follow him', `Peter, simon peter, simon, pedro
Andrew, andres
John, juan
James, santiago`, 1],
  ['Name somebody seen in the fiery furnace', `Shadrach, sadrac
Meshach, mesac
Abednego, abed nego
A fourth man, angel, an angel, fourth man, son of god, jesus`, 1],
  ['Name a creature God sent as a plague on Egypt', `Frogs, frog, palaka
Locusts, locust, balang, grasshopper
Flies, fly, langaw
Gnats, lice, kuto, mosquitoes, mosquito, lamok`, 1],
  ['Name a place where the sower’s seed fell', `Good soil, good ground, good earth
Rocky ground, rocks, rock, stony ground, stones, batuhan
Among thorns, thorns, weeds, tinik
The path, path, road, roadside, wayside, daan`, 1],
  ['Name one of the seven churches in Revelation', `Ephesus, efeso
Philadelphia, filadelfia
Laodicea
Smyrna
Sardis
Pergamum, pergamos, pergamon
Thyatira`, 1],
  ['Name a church Paul wrote a letter to', `Romans, rome, roma
Corinthians, corinth, corinto
Ephesians, ephesus, efeso
Philippians, philippi, filipos
Galatians, galatia
Colossians, colossae, colosas
Thessalonians, thessalonica, tesalonica`, 1],
  ['Name something the Lord’s Prayer asks for', `Daily bread, bread, food, tinapay, kanin
Forgiveness, forgive us, forgive our debts, forgive our sins, patawad
Deliver us from evil, deliverance, evil, protection
Lead us not into temptation, temptation, tukso
Your will be done, god’s will, his will, thy will
Your kingdom come, kingdom, thy kingdom come, kaharian
God’s name be kept holy, hallowed be your name, holy name, hallowed be thy name`, 1],
  ['Name somebody in the Bible who came back to life', `Jesus, christ
Lazarus, lazaro
Jairus’ daughter, jairus, little girl
Tabitha, dorcas
The widow’s son in Nain, widow’s son, nain
Eutychus
The son Elijah prayed for, elijah, zarephath
The son Elisha prayed for, elisha, shunammite`, 1],
  ['Name a miracle Jesus did', `Turned water into wine, water to wine, wine, cana
Walked on water, walking on water
Fed five thousand people, feeding the 5000, five loaves and two fish, loaves, multiplied bread, multiplied food
Raised Lazarus, raised the dead, lazarus
Healed the blind, blind man, gave sight, bulag
Calmed the storm, storm, calming the storm, bagyo
Healed the sick, healing, lepers, leper, healed a leper
Filled the nets with fish, catch of fish, nets, many fish`, 1],
  ['Name a story Jesus told', `The prodigal son, prodigal son, lost son, alibughang anak
The good Samaritan, good samaritan, samaritan
The lost sheep, lost sheep, sheep
The sower, sower, seeds, manghahasik
The mustard seed, mustard seed, mustasa
The talents, talents, talent, servants
The ten virgins, ten virgins, virgins, lamps, bridesmaids
The lost coin, lost coin, coin`, 1],
  ['Name an animal from a Bible story', `Lion, lions, leon
Snake, serpent, ahas
Donkey, asno
Sheep, lamb, tupa
Fish, whale, big fish, isda, balyena
Dove, pigeon, kalapati
Camel, kamelyo
Rooster, raven, manok, tandang, uwak`],
  ['Name something David was known for', `Killing Goliath, goliath, giant, sling, slingshot, beat goliath
Being king, king, hari
Being a shepherd, shepherd, sheep, pastol
Writing psalms, psalms, songs, writer, poet
Playing the harp, harp, lyre, music, musician, alpa
Bathsheba, adultery, affair, sin
A heart for God, man after god’s own heart, faith, faithful
Hiding from Saul, running away, saul, cave`],
  ['Name somebody in the story of Moses', `Pharaoh, king of egypt, paraon, faraon
Aaron, brother, aron
Miriam, sister
Pharaoh’s daughter, princess, egyptian princess
Zipporah, his wife, wife, zippora
Joshua, josue
His mother, jochebed, mother, mom
Jethro, father in law, reuel`, 1],
  ['Name somebody in the Easter story', `Jesus, christ
Mary Magdalene, mary, magdalene, maria magdalena
Peter, pedro
Pilate, pontius pilate, pilato
Judas, judas iscariot, hudas
The soldiers, soldiers, roman soldiers, guards, sundalo
Barabbas, barabas
The angel at the tomb, angel, angels`, 1],
  ['Name a woman in the Bible', `Mary, mother of jesus, maria
Eve, eba
Ruth
Esther, ester
Sarah, sara
Mary Magdalene, magdalene
Martha, marta
Rebekah, rebecca`, 1],
  ['Name a king in the Bible', `David, haring david
Solomon, solomon the wise
Saul
Herod, herodes
Nebuchadnezzar, nabucodonosor
Pharaoh, king of egypt, paraon
Hezekiah
Ahab`, 1],
  ['Name a prophet', `Isaiah, isaias
Elijah, elias
Jeremiah, jeremias
Daniel
Moses, moises
Samuel
Jonah, jonas
Ezekiel, ezequiel`, 1],
  ['Name a place in the Bible', `Jerusalem, zion
Bethlehem, betlehem
Egypt, ehipto
Nazareth, nazaret
The Garden of Eden, eden, garden
Jericho, jerico
Galilee, sea of galilee, galilea
Babylon, babel, babilonia`, 1],
  ['Name a mountain or hill in the Bible', `Sinai, horeb, mount sinai
The Mount of Olives, mount of olives, olives, olivet
Calvary, golgotha, kalbaryo
Ararat, mount ararat
Zion, mount zion
Carmel, mount carmel
Moriah, mount moriah
Nebo, mount nebo`, 1],
  ['Name something people ate in the Bible', `Bread, tinapay, unleavened bread
Fish, isda
Manna
Lamb, sheep, meat, tupa
Honey, pulot, locusts and honey, locusts
Grapes, wine, ubas, alak
Figs, fig, igos
The forbidden fruit, fruit, apple, prutas, mansanas`],
  ['Name a job somebody had in the Bible', `Shepherd, pastol
Fisherman, fishermen, mangingisda
Carpenter, karpintero
Tax collector, tax, maniningil ng buwis
King, queen, hari
Priest, prophet, pari
Soldier, centurion, sundalo
Farmer, sower, tentmaker, magsasaka`],
  ['Name a way God got somebody’s attention in the Bible', `An angel, angel, angels, anghel
A dream, dream, dreams, vision, panaginip
A burning bush, burning bush, fire, apoy
A voice from heaven, voice, whisper, boses
A prophet, prophet, prophets, propeta
A talking donkey, donkey, asno
Writing on the wall, wall, handwriting
A bright light, light, lightning, thunder, liwanag`],
  ['Name a title people give Jesus', `Savior, tagapagligtas, redeemer
Son of God, anak ng diyos
Lord, panginoon
King of Kings, king
Messiah, christ, kristo, mesiyas
Lamb of God, lamb
Good Shepherd, shepherd
Prince of Peace, light of the world, emmanuel, immanuel`],
  ['Name a hymn everybody knows', `Amazing Grace
How Great Thou Art
Holy Holy Holy
What a Friend We Have in Jesus
Blessed Assurance
Great Is Thy Faithfulness
It Is Well with My Soul, it is well
To God Be the Glory`, 1],
  ['Name somebody you’d see in a nativity scene', `Baby Jesus, jesus, baby
Mary, maria, mother
Joseph, jose
The wise men, wise men, three kings, magi, tatlong hari
Shepherds, shepherd, pastol
An angel, angel, angels, anghel
Sheep, lamb, tupa
A donkey, donkey, cow, ox, animals, baka, camel`],
  ['Name something people do when the sermon runs long', `Fall asleep, sleep, nod off, tulog, idlip
Check their phone, phone, cellphone, text
Look at the time, watch, look at their watch, clock, oras
Take notes, write, notes
Go to the bathroom, cr, bathroom, toilet
Eat candy, candy, snack, eat, kendi
Whisper to a friend, whisper, talk, daldal, bulong
Doodle, draw, drawing`],
  ['Name something people bring to church', `A Bible, bible, bibliya
An offering, offering, money, tithes, ikapu, pera
Their phone, phone, cellphone
Their family, family, kids, children, friends, pamilya
A fan, fan, pamaypay, abaniko
A notebook, notebook, pen, notes
Water, tumbler, tubig, coffee
Candy, snacks, food, mints, kendi`],
  ['Name a reason a family gets to church late', `Traffic, trapik
Overslept, woke up late, slept late, tulog
The kids, kids, baby, children, mga bata
Nothing to wear, clothes, dressing up, makeup, bihis, hair
Breakfast, eating, almusal
No parking, parking
Rain, ulan, weather, baha, flood
Waiting for one person, waiting, dad, mom, shower, bathroom`],
  ['Name something you’d see at the front of a church', `A cross, cross, krus
A pulpit, pulpit, podium, stand
The pastor, pastor, preacher, priest, pari, speaker
A Bible, bible
A screen, screen, projector, tv, lyrics
The choir, choir, singers, worship team, koro
A piano, piano, organ, drums, guitar, instruments
Flowers, flower, bulaklak, candles`],
  ['Name something kids do at Sunday school', `Sing, songs, singing, kanta
Color, coloring, draw, crafts, art, drawing
Listen to a story, bible stories, stories, story, kwento
Memorize a verse, memory verse, memorize, verse
Eat a snack, snacks, eat, snack, kain
Play games, play, games, laro
Pray, prayer, dasal
Run around, run, takbo, make noise, ingay`],
  ['Name something people pray for', `Good health, health, healing, kalusugan
Their family, family, children, parents, pamilya
Money, provision, finances, pera, blessings
Passing an exam, exams, exam, board exam, good grades
Safe travels, safety, protection, travel, ingat
A husband or wife, love life, boyfriend, girlfriend, husband, wife, asawa
A job, job, work, trabaho, promotion
Forgiveness, patawad, strength, wisdom, guidance`],
  ['Name something people do right after church', `Eat lunch, lunch, eat, food, kain
Chat outside, talk, chat, kwentuhan, chismis, fellowship
Go to the mall, mall, shopping
Go home and nap, nap, sleep, go home, tulog, uwi
Take pictures, photos, pictures, selfie
Have a meeting, meeting, bible study, practice
Drink coffee, coffee, kape, merienda
Buy groceries, groceries, grocery, market, palengke`],
  ['Name something on the table at a church potluck', `Pancit, noodles, bihon
Fried chicken, chicken, manok
Rice, kanin
Spaghetti, pasta
Lumpia, lumpiang shanghai, shanghai
Adobo, pork, ulam, menudo
Fruit salad, salad, buko salad, macaroni salad
Cake, dessert, puto, kakanin, biko`],
  ['Name somebody who helps out on a Sunday', `The pastor, pastor, preacher, priest
The worship leader, worship leader, singers, choir, worship team, singer
An usher, usher, ushers, greeter, greeters
A Sunday school teacher, teacher, teachers
The sound team, sound man, tech team, multimedia, projector
A musician, pianist, drummer, guitarist, musicians
The cook, cooks, kitchen, food
The cleaner, janitor, cleaners, guard`],
  ['Name something people do at church camp', `Sing, worship, singing, kanta
Play games, games, laro
Sit around a bonfire, bonfire, campfire, siga
Pray, devotions, devotion, quiet time, bible study, dasal
Share testimonies, testimony, testimonies, share, cry
Eat together, eat, food, cook, kain
Stay up late, stay up, no sleep, puyat, talk all night
Swim, swimming, hike, langoy`],
  ['Name something Noah needed a lot of', `Wood, trees, kahoy
Food, hay, pagkain
Patience, faith, tiyaga
Helpers, help, family, sons
Tar, pitch, glue
Nails, hammer, tools, martilyo, pako
Animals, hayop
Cleaning supplies, broom, shovel, air freshener, walis`],
  ['Name something Jonah didn’t like inside the fish', `The smell, smell, stinky, baho, amoy
The dark, dark, darkness, no light, dilim
Being wet, wet, water, basa
No food, hunger, hungry, gutom
Being alone, alone, lonely, nobody to talk to
No space, small, tight, cramped, sikip
Seaweed, weeds, slime, slimy
No bathroom, bathroom, cr, toilet, no shower`],
  ['Name something Adam and Eve never had', `Clothes, clothing, damit, shoes
Parents, mom and dad, mother, father, magulang
A cellphone, phone, internet, wifi
Neighbors, friends, kapitbahay, kaibigan
A house, house, bahay, roof
Money, pera, bills
A childhood, childhood, birthday, toys, baby pictures
A belly button, belly button, navel, pusod`],
  ['Name something people thank God for', `Family, pamilya, children, parents
Life, buhay, another day, waking up
Good health, health, kalusugan
Food, pagkain, meal
Friends, kaibigan
A job, work, trabaho, money, blessings
Salvation, jesus, grace, forgiveness
A home, home, house, bahay`]
];
export const BONUS = [
  ['Somebody in the Bible', 'Humble Mary'], ['Somebody in the Bible', 'Young David'], ['Somebody in the Bible', 'Jacob and Esau'], ['Somebody in the Bible', 'John the Baptist'], ['Somebody in the Bible', 'Wise King Solomon'], ['Somebody in the Bible', 'Doubting Thomas'],
  ['In a Bible story', 'Golden calf'], ['In a Bible story', 'Fiery furnace'], ['In a Bible story', 'Forbidden fruit'], ['In a Bible story', 'A flock of sheep'], ['In a Bible story', 'A coat of many colors'], ['In a Bible story', 'Joyful shepherds'],
  ['A book of the Bible', 'Obadiah'], ['A book of the Bible', 'Book of Habakkuk'], ['At church', 'Choir practice'], ['At church', 'Hymn book'], ['At church', 'Baby dedication'], ['At church', 'Good morning church'],
  ['At church', 'Wobbly wooden pew'], ['At church', 'Potluck after church']
];
export const WORDS = {
  easy: `Noah’s ark|ark
Rainbow|bahaghari
Church|simbahan
Cross|krus
Bible|bibliya
Angel|anghel
Dove|kalapati
Sheep|lamb,tupa
Lion|leon
Donkey|asno
Snake|serpent,ahas
Camel|kamelyo
Fish|isda
Big fish|whale,balyena
Bread|tinapay
Grapes|ubas
Apple|forbidden fruit,mansanas
Crown|korona
King|hari
Star of Bethlehem|star,bethlehem star
Manger|sabsaban
Baby Jesus|jesus
Shepherd|pastol
Tent|tolda
Fishing net|net,lambat
Boat|bangka
Harp|lyre,alpa
Trumpet|trumpeta
Candle|kandila
Church bell|bell,kampana
Heart|puso
Sword|espada
Shield|kalasag
Helmet
Key|susi
Scroll
Oil lamp|lamp
Well|balon
Basket
Snake on a pole|bronze serpent
Slingshot|sling,tirador
Praying hands|pray,prayer,dasal
Piano
Microphone|mic
Sun and moon
Burning bush
Tree|puno
Locust|grasshopper,balang
Frog|palaka
Pyramid|egypt`,
  medium: `David and Goliath
Adam and Eve
Daniel in the lions’ den|daniel,lions den
Jonah and the big fish|jonah,jonah and the whale
Moses|moises
Parting the Red Sea|red sea,moses parts the red sea
Ten Commandments
Tower of Babel
Walls of Jericho|jericho
Jacob’s ladder
Joseph’s coat|coat of many colors
Samson
Baby Moses in a basket|baby moses,moses in the basket
Golden calf
Ark of the Covenant
Garden of Eden|eden
Fiery furnace|shadrach meshach and abednego
Talking donkey|balaam
Walking on water|peter walks on water
Water into wine|wedding at cana
Five loaves and two fish|loaves and fish
Calming the storm
The Last Supper|last supper
Empty tomb|resurrection
Three wise men|three kings,wise men,magi
Nativity scene|belen
Good Samaritan
Lost sheep
Lost coin
Prodigal son|lost son
Good Shepherd
House on the rock|wise man built his house
The sower|sower
Zacchaeus in a tree|zacchaeus
Fishers of men
Washing feet|wash their feet
Palm Sunday
Crown of thorns
Armor of God
Pillar of fire
Manna from heaven|manna
Water from the rock
Lost in the desert|wilderness
Plague of frogs|frogs
Baptism|binyag
Sunday school
Church choir|choir,koro
Pastor|preacher
Offering plate|offering,tithes
Worship team|praise and worship
Church wedding|wedding,kasal
Church picnic|potluck
Hymn book|hymnal
Stained glass window|stained glass
Christmas pageant|christmas play
Sleeping in church
Guardian angel`,
  hard: `Faith|pananampalataya
Hope|pag-asa
Grace|biyaya
Mercy|awa
Forgiveness|patawad
Peace|kapayapaan
Joy|kagalakan
Patience|pasensya,pagtitiyaga
Kindness|kabaitan
Self-control|self control
Wisdom|karunungan
Temptation|tukso
Heaven|langit
Eternal life|everlasting life,life after death
Salvation|saved
Repentance|repent
Sin|kasalanan
Miracle|himala
Blessing|biyaya,blessings
Promise|pangako
Creation|creation story
Covenant
Prophet|propeta
Disciple|disciples
Apostle Paul|paul
Tax collector
Angel of the Lord
Holy Spirit
Pentecost
Fruit of the Spirit
Lord’s Prayer|our father
Psalm|psalms
Parable|parables
Revelation
Exodus
Promised Land
Living water
Bread of life
Light of the world
Salt of the earth
Fight of faith|good fight
Mustard seed faith|mustard seed,faith like a mustard seed
Camel through the eye of a needle|eye of a needle
Love your neighbor
Love your enemies
Turn the other cheek
Seek and you will find|seek and ye shall find
Wolf in sheep’s clothing
Forbidden fruit
Writing on the wall
A house divided
The blind leading the blind|blind leading the blind
Kiss of Judas|judas kiss
Doubting Thomas
Wisdom of Solomon|king solomon
Road to Damascus
Mission trip|missionary
Testimony
Bible study
Second Coming
Judgment Day`
};
// Petal: the clue is on the big screen, the answers are on the cards.
export const CLUES = [
  ['Long ago', `Adam: The first man
Eve: She took the first bite of the fruit
Noah: He built the ark
Abraham: God promised him as many children as the stars
Sarah: She laughed, and had a baby at ninety
Isaac: The son almost given up on a mountain
Jacob: He dreamed of a ladder up to heaven
Joseph: His father gave him a coat of many colors
Moses: He led Israel out of Egypt
Ruth: She wouldn’t leave Naomi
David: The shepherd boy who became king
Goliath: A giant, beaten by one small stone
Samson: His strength went away with his hair
Jonah: He spent three days inside a fish
Daniel: He spent a night with lions`],
  ['In Jesus’ time', `Mary: The mother of Jesus
Peter: He walked on water, and then he sank
Paul: He was blinded by a light on the road to Damascus
Judas: He sold Jesus for thirty pieces of silver
Thomas: He wanted to see it before he believed it
Lazarus: Jesus called him out of his tomb
Martha: Too busy serving to sit down with her sister
Zacchaeus: He climbed a tree to see Jesus
Pilate: He washed his hands in front of the crowd
Matthew: He left his tax booth to follow Jesus
Nicodemus: He came to talk to Jesus at night
Stephen: They stoned him, and he forgave them
Gabriel: The angel with the news about baby Jesus
Andrew: The fisherman who brought his brother to Jesus
Timothy: Two letters in the Bible are for this young man`],
  ['Places', `Eden: The very first garden
Egypt: Pharaoh ruled here
Bethlehem: Jesus was born here
Nazareth: Jesus grew up here
Jericho: The walls came down after a lot of marching
Babel: The tower where the languages got mixed up
Nineveh: Jonah didn’t want to go here
Sinai: Moses got the Ten Commandments on this mountain
Galilee: The sea where Jesus calmed a storm
Jordan: The river where Jesus was baptized
Golgotha: The place of a skull
Cana: The wedding where water became wine
Ararat: The ark came to rest on these mountains
Patmos: The island where John saw his visions
Sodom: Lot ran away from this city`],
  ['Animals and things', `Manna: The bread God sent in the desert
Rainbow: God’s sign after the flood
Sling: David brought this to a sword fight
Donkey: Jesus rode it into Jerusalem
Dove: It came back with an olive leaf
Snake: It talked to Eve
Camel: It can’t get through the eye of a needle
Rooster: It crowed after Peter said no three times
Ravens: They brought Elijah his food
Manger: The first bed of baby Jesus
Star: The wise men followed it
Frogs: The second plague, and it jumped into the beds
Locusts: John the Baptist ate these with honey
Thorns: Soldiers made a crown out of these
Sheep: One got lost, and ninety-nine stayed behind`],
  ['At church', `Amen: The last word of a prayer
Pastor: The person who gives the sermon
Choir: A group that sings on Sunday
Pulpit: The preacher stands behind it
Offering: The part when the basket goes around
Baptism: You come out of this one wet
Communion: Bread and a cup, to remember Jesus
Easter: The morning the tomb was empty
Christmas: The birthday of Jesus
Genesis: The first book of the Bible
Psalms: The book of songs in the Bible
Sabbath: The day of rest
Pentecost: The day of the wind and the tongues of fire
Grace: God’s gift that nobody can earn
Faith: As small as a mustard seed, and it moves mountains`],
  ['Bible books', `Exodus: The second book, and the way out of Egypt
Proverbs: The book of short, wise sayings
Acts: What the apostles did after Jesus went up to heaven
Luke: A doctor wrote this Gospel
Mark: The shortest Gospel
John: The Gospel that starts with “In the beginning”
Job: He lost everything, and kept his faith
Isaiah: The prophet who wrote that a child would be born
Romans: Paul’s letter to the capital of the empire
Hebrews: The letter with a whole chapter about faith
Esther: The queen who saved her people
Leviticus: The third book, full of rules for the priests
Numbers: The fourth book, where Israel gets counted
Joshua: He led Israel after Moses died
Malachi: The last book of the Old Testament`],
  ['Bible people', `Solomon: The king who asked God for wisdom
Saul: The first king of Israel
Elijah: He went up to heaven in a whirlwind
Elisha: He picked up his teacher’s cloak and carried on
Gideon: He won with three hundred men, jars and torches
Deborah: The judge who sat under a palm tree
Samuel: A boy who heard God call his name at night
Hannah: She prayed for a son, and gave him to God
Rebekah: She gave water to ten camels, and married Isaac
Rachel: Jacob worked fourteen years for her
Leah: The bride Jacob didn’t expect
Esau: He sold his birthright for a bowl of stew
Cain: He killed his own brother
Aaron: The brother who spoke for Moses
Delilah: She got Samson to tell her his secret`],
  ['Parables', `Samaritan: The stranger who stopped to help
Prodigal Son: He spent it all, and his father ran to hug him
Sower: Some of his seed fell on the path
Lost Coin: A woman swept the whole house to find it
Talents: Two servants made more, and one buried his
Pearl: A merchant sold everything to buy it
Rich Fool: He planned bigger barns, and died that night
Lamps: Five girls forgot to bring oil for these
Vineyard: The last workers got the same pay here
Rock: The wise man built his house on this
Sand: The foolish man built his house on this
Weeds: An enemy planted these in the wheat
Goats: They go to the left, and the sheep to the right
Yeast: A little of it makes all the dough rise
Pigs: The runaway son ended up feeding these`],
  ['Jesus’ life', `Shepherds: They were out in the fields that night
Herod: The king who was afraid of a baby
Gold: The shiniest gift from the wise men
Myrrh: A gift for the baby, and nobody can spell it
Inn: It had no room
Elizabeth: Mary visited her, and her baby jumped for joy
Simeon: The old man who held baby Jesus in the temple
Magi: Visitors from the east
Tomb: The stone in front of it was rolled away
Cross: Simon of Cyrene helped carry it
Palms: People waved these when Jesus came to Jerusalem
Barabbas: The crowd wanted him free, and not Jesus
Magdalene: She thought the risen Jesus was the gardener
Emmaus: Two friends walked here with a stranger
Bread: Five loaves of it fed five thousand people`],
  ['Bible words', `Miracle: Something only God can do
Prayer: Talking with God
Gospel: A word that means good news
Disciple: Jesus picked twelve, and said follow me
Angel: It often starts with “Don’t be afraid”
Heaven: The city with a street of gold
Altar: A pile of stones, a fire and a gift for God
Temple: Solomon built the first one in Jerusalem
Prophet: A person who speaks for God
Parable: A story with a lesson in it
Forgive: Do it seventy times seven times
Tithe: A tenth of what you earn
Covenant: A promise between God and his people
Hosanna: The crowd shouted this as Jesus rode in
Trinity: Father, Son and Holy Spirit`]
];
