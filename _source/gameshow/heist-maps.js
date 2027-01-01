// The mansions. Each is 28 by 14 tiles, seen from above, and each has a trick of its own.
// # wall  . floor  T low furniture (light passes over it)  B tall furniture  G glass (light passes, people don't)  h somewhere to hide  ~ creaky boards  s snow
// $ where treasure may stand  * where the star comes out  X a way out  C the cell  P where guards start
// w W = where the sea comes to (w first)  o under a roof  S a statue  Z the lighthouse  O a counter that treasure rides on  D a vault door  K the button that opens it  1 2 3 4 = floor that lights up in turns  u n [ ] = gates that only let you go up, down, left, right  k a rack of costumes
// c = a curtain (people pass, light doesn't)  Y = something huge in the middle  e = donuts to eat  U = a pumpkin
// A a = walls or doors that take turns  l m = laser beams that take turns  p q r = holes in the wall, in pairs  < > ^ v = belts
import { W, H } from './heist-rules.js';
// More that goes by the clock, in tiles: fire = halls a dragon breathes into (x, y, w, h, which way), beds = a round that beds roll (corners, how many, how fast), spins = floors that turn (middle, half across, how fast, how much treasure rides along), sale = the shops that take turns paying double.
// tell = its trick in a line, for the big screen, where everybody reads it. What a thief and a guard read on their own phone is in TELLS.
const M = (id, name, twist, tell, look, rows, more = {}) => Object.assign({ id, name, twist, tell, look, rows: rows.trim().split('\n').map((r) => r.trim()) }, more);
export const MAPS = [
  M('lola', 'Lola’s House', 'Creaky floors', 'Boards that creak give a thief away.', 'lola', `
    #####XX##############XX#####
    #$.....$.##..$..$..##.....$#
    #..TT....##.TTTT...##.TT...#
    #........##.TTTT......TT...#
    #$..~~........~~.....~~...$#
    ####..######..######..######
    #....~~......~~......~~....#
    X.$.....TPP...CCC.PPT....$.X
    X.......TPP...CCC.PPT......X
    ####..######..######..######
    #$..~~........~~.....~~...$#
    #..TT....##.......T##...TT.#
    #$....$..##T.$.*.$T##.$...$#
    ############################`),
  M('museum', 'The Museum', 'Laser beams', 'A thief in a red beam sets off the alarm.', 'museum', `
    ####XX################XX####
    #.....$.l.....$......l....$#
    #..BB...l..BB....BB..l.BB..#
    #$.BB...##.BB....BB.##.BB..#
    #.......##..........##....$#
    ###mm#####$..PPPP..$#####mm#
    #......$##...PPPP...##$....#
    #$..TT.......**........TT..#
    #...TT......CCC........TT.$#
    #......$##$.CCC....$##$....#
    ###ll#####..........#####ll#
    #........m.TT..TT..m.......#
    #$......$m....$....m$.....$#
    ####XX################XX####`),
  M('hotel', 'The Grand Hotel', 'Secret vents', 'Thieves can crawl from one vent to the other.', 'hotel', `
    ##XX####################XX##
    #...$#$...p#q...$##.r.$#...#
    #....#.TT.....TT....TT.#...#
    #....#.................#..$#
    #$...##..####..####..###...#
    #.........$.......$........#
    #...T.PP.....CCC....PP.T...#
    #.$.T.PP.....CCC....PP.T.$.#
    #.........$.......$........#
    #$...##..####..####..###...#
    #....#........*........#..$#
    #....#.TT....TT.....TT.#...#
    #...$#$...r#p...$##.q.$#...#
    ##XX####################XX##`),
  M('yacht', 'The Yacht', 'Swinging lamps', 'The lamps swing with the waves and show who’s under them.', 'yacht', `
    ########XX###########XX#####
    #####$........TT........$###
    ###......................$##
    ##$..TT..######..####..T..##
    #....TT...$..$#..#..$#.T..$#
    #.............#..#...#.....#
    X.$..........PP.....PP....$#
    X......CCC...PP.....PP...*.#
    #......CCC#....#..#..#.....#
    #....TT..#$..$#..#..$#.T..$#
    ##$..TT..######..####..T..##
    ###......................$##
    #####$........TT........$###
    ########XX###########XX#####`, { lamps: [[6.5, 7, 0, 3.6, 1.75, .8, 0], [16, 4.6, 0, 2.6, 1.6, .7, 2], [16, 10.2, 0, 2.6, 1.6, .7, 4], [24.4, 7, 1.8, 0, 1.7, .9, 1]] }),
  M('train', 'The Night Train', 'Sliding doors', 'The doors slide open and shut by themselves.', 'train', `
    #####XX#############XX######
    #$.....#.......#.......#...#
    #.TT...A.$TT...a...TT..A..$#
    #$.....A..TT...a.$.....A...#
    #......#$......#......$#..$#
    ####..#####..#####..#####..#
    #........$..PP....PP.......#
    X..$..*.....PP.CCC.PP...$..X
    X..............CCC.........X
    ####..#####..#####..#####..#
    #......#$......#......$#..$#
    #$.....a..TT...A.$.....a...#
    #.TT...a.$TT...A...TT..a..$#
    #####XX#############XX######`, { cut: 1 }),
  M('castle', 'The Castle', 'Moving walls', 'The walls move. The way in may not be the way out.', 'castle', `
    ######XX############XX######
    #$......A..$....$...a.....$#
    #..BB...A..TTTT.....a..BB..#
    #$......#...........#.....$#
    #......$#..........$#$.....#
    ###aa######..AA..######aa###
    X....$....PP....PP....$....X
    X.........PP.CC.PP.........X
    #....$.T.....CC.....T.$....#
    ###AA######..aa..######AA###
    #......$#..........$#$.....#
    #$.BB...a..TT*.TT...A..BB.$#
    #.......a..$....$...A......#
    ############################`, { trim: 1 }),
  M('green', 'The Greenhouse', 'Bushes', 'A flashlight can’t see into a bush.', 'green', `
    ######XX############XX######
    #$....hh....$..$....hh....$#
    #..hh....TT......TT....hh..#
    #..hh.$..TT.hhhh.TT..$.hh..#
    #...........$..$...........#
    #.TT.$...hh......hh...$.TT.#
    X.TT..PP.hh.CCC..hh.PP..TT.X
    X.....PP....CCC.....PP.....X
    #........hh......hh........#
    #.$..$......hh**......$..$.#
    #..hh....TT......TT....hh..#
    #..hh.$..TT.hhhh.TT..$.hh..#
    #$....hh....$..$....hh....$#
    ######XX############XX######`),
  M('aqua', 'The Aquarium', 'Glass walls', 'Light goes through glass. People don’t.', 'aqua', `
    ####XX################XX####
    #$........$......$........$#
    #...GGGG....GGGG....GGGG...#
    #$..GGGG...$GGGG$...GGGG..$#
    #..........................#
    #GGG..GGGGG..PP..GGGGG..GGG#
    #$....G...$..PP..$...G....$#
    #.....G.....CCC......G.....#
    #GGG..GGG...CCC...GGGG..GGG#
    #....PP...$.....$*....PP...#
    #...GGGG....GGGG....GGGG...#
    #$..GGGG....GGGG....GGGG..$#
    #$........$......$........$#
    ####XX################XX####`),
  M('toys', 'The Toy Factory', 'Moving belts', 'Belts carry you along. Ride them.', 'toys', `
    ##XX####################XX##
    #.....$...$......$...$.....#
    #..>>>>>>>>>>>>>>>>>>>>>v..#
    #..^$...BB...TT...BB....v..#
    #$.^....BB...TT...BB...$v.$#
    #..^......$......$......v..#
    #..^...PP....CCC....PP..v..#
    #..^$..PP....CCC....PP.$v..#
    #..^....*.$......$......v..#
    #$.^....BB...TT...BB....v.$#
    #..^$...BB...TT...BB...$v..#
    #..^<<<<<<<<<<<<<<<<<<<<<..#
    #.....$...$......$...$.....#
    ##XX####################XX##`),
  M('snow', 'The Snow Lodge', 'Footprints', 'Snow keeps a thief’s footprints for a while.', 'snow', `
    #####XX##############XX#####
    #$ssssssss$sssssss$sssssss$#
    #ssBBssssssssBBssssssssBBss#
    #sssssss############sssssss#
    #s$sssss#$...TT...$#sssss$s#
    #sssBsss#..........#sssBsss#
    Xsssssss...PP..PP...sssssssX
    Xsss$......PP..PP......$sssX
    #sssBsss#....CCC...#sssBsss#
    #sssssss#$...CCC..$#sssssss#
    #s$sssss####....####sssss$s#
    #ssBBsssss.......*ssssssBBs#
    #$ssssssss$sssssss$sssssss$#
    #####XX##############XX#####`),
  M('stage', 'The Theater', 'Searchlights', 'Two spotlights wander by themselves.', 'stage', `
    ###XX##################XX###
    #.......$.$...**...$.$.....#
    #..B......................B#
    #$.B...TT..........TT.....B#
    #.....$..$.CCC...$....$...$#
    ####..####.CCC....####..####
    #..........................#
    #$.TTTTTT..PP..PP..TTTTTT.$#
    #........$.PP..PP.$........#
    #..TTTTTT..........TTTTTT..#
    #$........$......$........$#
    #..TTTTTT..TT..TT..TTTTTT..#
    #........$........$........#
    ###XX##################XX###`, { lamps: [[14, 7, 10.5, 4.6, 2.1, .43, 0, .67], [14, 7, 10.5, 4.6, 2.1, .37, 3.1, .59]] }),
  M('market', 'The Night Market', 'Guard dogs', 'The dogs smell thieves and bark.', 'market', `
    ######XX############XX######
    #$..........$..$..........$#
    #..TTT..TTT..TT..TTT..TTT..#
    #..TTT..TTT..TT..TTT..TTT..#
    #$.....$............$.....$#
    #..BB..T..PP....PP..T..BB..#
    X......T..PP.CC.PP..T......X
    X..$...T.....CC.....T...$..X
    #..BB..T............T..BB..#
    #$.....$.....*......$.....$#
    #..TTT..TTT..TT..TTT..TTT..#
    #..TTT..TTT..TT..TTT..TTT..#
    #$..........$..$..........$#
    ######XX############XX######`, { dogs: [[6, 4], [21, 9]] }),
  M('beach', 'The Beach House', 'High tide', 'The tide comes in and goes out. In the water everybody’s slow.', 'beach', `
    ####XX################XX####
    #$....#$.....$$.....$#....$#
    #..TT.#..TT......TT..#.TT..#
    #..TT....TT.CCCC.TT....TT..#
    #$....#.....CCCC.....#....$#
    ####..##..PP....PP..##..####
    #WW$......PP....PP......$WW#
    XWWW.WW..WW.$**$.WW..WW.WWWX
    XWWWWWWWWWWWWWWWWWWWWWWWWWWX
    #$wwWWwwBWW$WWWW$WWBwwWWww$#
    #wwwwwwwBwwwwwwwwwwBwwwwwww#
    #ww$wwwwwwwBwwwwBwwwwwww$ww#
    #$wwwwwww$wwwwwwww$wwwwwww$#
    ####XX################XX####`),
  M('garden', 'The Statue Garden', 'Living statues', 'A thief who stands still looks like a statue.', 'garden', `
    ######XX############XX######
    #$..........$..$..........$#
    #..S..##..S......S..##..S..#
    #.....##............##.....#
    #.S$.....S..$..$..S.....$S.#
    #....##.....####.....##....#
    X..S.##.PP........PP.##.S..X
    X.......PP..CCCC..PP.......X
    #.S..$....S.CCCC.S....$..S.#
    #....##..............##....#
    #$...##.S..*....*..S.##...$#
    #..S.....##..SS..##.....S..#
    #$......$##$....$##$......$#
    ######XX############XX######`),
  M('light', 'The Lighthouse', 'The big light', 'One huge light goes round and round.', 'light', `
    #####XX##############XX#####
    #$...........$$...........$#
    #..BB...##........##...BB..#
    #..BB...##.TT..TT.##...BB..#
    #$...........**...........$#
    ####..PP............PP..####
    X.....PP.$...ZZ...$.PP.....X
    X..$.........ZZ.........$..X
    ####......##....##......####
    #$....$...##.$$.##...$....$#
    #..TT.......CCCC.......TT..#
    #..TT..BB...CCCC...BB..TT..#
    #$.....BB.$......$.BB.....$#
    #####XX##############XX#####`, { sweep: [14, 7, .2, .62, 16] }),
  M('roof', 'The Rooftop', 'Fireworks', 'Every rocket lights up the whole roof.', 'roof', `
    ####XX################XX####
    #oo...$....oooooo....$...oo#
    #o$o..TT...o$oo$o...TT..o$o#
    #ooo..TT...oooooo...TT..ooo#
    #....$..BB........BB..$....#
    #.......ooo......ooo.......#
    X..oo.PPooo.CCCC.oooPP.oo..X
    X..oo.PPooo.CCCC.oooPP.oo..X
    #.......o$o......o$o.......#
    #..$....BB........BB....$..#
    #ooo..TT...oooooo...TT..ooo#
    #o$o..TT.$.o*oo*o.$.TT..o$o#
    #ooo......$oooooo$......ooo#
    ####XX################XX####`),
  M('sushi', 'The Sushi Bar', 'Treasure on the move', 'Treasure rides round on the belts.', 'sushi', `
    ######XX############XX######
    #$.......BB..$$..BB.......$#
    #..........................#
    #..OOOOOOO........OOOOOOO..#
    #..OOOOOOO..TTTT..OOOOOOO..#
    #..........................#
    X...$.PP.BB.CCCC.BB.PP.$...X
    X.....PP.BB.CCCC.BB.PP.....X
    #..........................#
    #..OOOOOOO..TTTT..OOOOOOO..#
    #..OOOOOOO........OOOOOOO..#
    #..........*....*..........#
    #$......$.TT....TT.$......$#
    ######XX############XX######`, { loops: [[3.5, 3.5, 9.5, 4.5, 3, 1.1], [18.5, 3.5, 24.5, 4.5, 3, -1.1], [3.5, 9.5, 9.5, 10.5, 3, -1.1], [18.5, 9.5, 24.5, 10.5, 3, 1.1]] }),
  M('haunt', 'The Haunted House', 'Ghosts', 'A ghost that floats by blows out the guards’ flashlights.', 'haunt', `
    ####XX################XX####
    #$.....#$..........$#.....$#
    #..TT..#..TT....TT..#..TT..#
    #..TT.....TT....TT.....TT..#
    #$.....#.....$$.....#.....$#
    ###..###...######...###..###
    X....$....PP....PP....$....X
    X.........PP.CC.PP.........X
    #.$..BB......CC......BB..$.#
    ###..###..########..###..###
    #......#............#......#
    #$.TT..#$.BB....BB.$#..TT.$#
    #..TT.....BB*$$*BB.....TT..#
    #####XX##############XX#####`, { ghosts: [[8, 7, 6.5, 5, 0, .31, 0, .47], [20, 7, 6.5, 5, 0, .29, 2.2, .41], [14, 7, 11.5, 3.6, 0, .23, 4.1, .53]] }),
  M('bank', 'The Bank', 'Floor buttons', 'Step on a button and every vault opens for a few seconds.', 'bank', `
    ###XX##################XX###
    #....$..#$.$....$.$#..$....#
    #..TT...#....$$....#...TT..#
    #..TT...#$..K..K..$#...TT..#
    #$......####DDDD####......$#
    #.....$..............$.....#
    X...BB..K..PP..PP..K..BB...X
    X...BB.....PP..PP.....BB...X
    #$....$..............$....$#
    #.......K...CCCC...K.......#
    ###DD##.....CCCC.....##DD###
    #K....#..............#....K#
    #$.$.$#...$.*..*.$...#$.$.$#
    #######XX##########XX#######`),
  M('pine', 'The Mountain Camp', 'Fog', 'No flashlight can see into the fog.', 'pine', `
    #####XX##############XX#####
    #$......$..........$......$#
    #..B......B..$$..B......B..#
    #.....TT............TT.....#
    #$.B..TT.B........B.TT..B.$#
    #.......B..........B.......#
    X..$......PP....PP......$..X
    X....B....PP.CC.PP....B....X
    #.B.....B....CC....B.....B.#
    #$.....$............$.....$#
    #..TT.....B..$$..B.....TT..#
    #..TT..B............B..TT..#
    #$.......$..*..*..$.......$#
    #####XX##############XX#####`, { fog: [[14, 3.4, 11, .8, 2.1, .17, 0, .3], [14, 10.6, 11, .8, 2.1, .15, 2.6, .27], [14, 7, 11.5, 1.6, 1.9, .2, 4.2, .33], [5.5, 7, 1.6, 4.6, 1.8, .3, 1, .21], [22.5, 7, 1.6, 4.6, 1.8, .26, 3.3, .19]] }),
  M('club', 'The Karaoke Club', 'Light-up floor', 'The dance floor lights up in turns.', 'club', `
    ####XX################XX####
    #$....##$...CCCC...$##....$#
    #..TT.##....CCCC....##.TT..#
    #..TT..................TT..#
    #$......$..........$......$#
    ##..##..112233332211..##..##
    X....$..112233332211..$....X
    X...PP..334411114433..PP...X
    #$..PP..33$411114$33..PP..$#
    ##..##..221144441122..##..##
    #.......221144441122.......#
    #$.TT.....*......*.....TT.$#
    #.....$.TT..$..$..TT.$.....#
    ####XX################XX####`),
  M('mall', 'The Mall', 'Alarm tags', 'Stolen things beep until they’re out of the house.', 'mall', `
    ########XX########XX########
    #$....#.....$..$.....#....$#
    #.TTT....TT......TT....TTT.#
    #$....#..TT.$..$.TT..#....$#
    ###..##..............##..###
    #........BB......BB........#
    X..$..PP....CCCC....PP..$..X
    X.....PP....CCCC....PP.....X
    #........BB......BB........#
    ###..##......**......##..###
    #$....#..TT.$..$.TT..#....$#
    #.TTT....TT......TT....TTT.#
    #$....#.....$..$.....#....$#
    ########XX########XX########`, { tags: 2.4 }),
  M('metro', 'The Metro Station', 'One-way gates', 'You can go through a gate, but you can’t go back.', 'metro', `
    ####XX################XX####
    #$.....$.....$$.....$.....$#
    #..TT......TT..TT......TT..#
    #$.....$............$.....$#
    ##nn##uu##nn####nn##uu##nn##
    #....$................$....#
    X...PP...$..CCCC..$...PP...X
    X...PP......CCCC......PP...X
    #....$....*......*....$....#
    ##uu##nn##uu####uu##nn##uu##
    #$.....$............$.....$#
    #..TT......TT..TT......TT..#
    #$.....$.....$$.....$.....$#
    ####XX################XX####`),
  M('costume', 'The Costume Shop', 'Disguises', 'Thieves can dress up as guards.', 'costume', `
    ###XX##################XX###
    #$....#..$........$..#....$#
    #..BB.#.....TTTT.....#.BB..#
    #..BB....k..TTTT..k....BB..#
    #$....#..............#....$#
    ##..###..$..####..$..###..##
    X...k...PP........PP...k...X
    X.......PP..CCCC..PP.......X
    #$........$.CCCC.$........$#
    ##..###..............###..##
    #.....#..k.BB..BB.k..#.....#
    #$.TT....$.BB..BB.$....TT.$#
    #.....#$.....**.....$#.....#
    ###XX##################XX###`),
  M('dragon', 'Dragon’s Castle', 'Dragon fire', 'The dragon breathes fire down the halls.', 'dragon', `
    #######XX##########XX#######
    #$....#..$........$..#....$#
    #..TT.#....TT..TT....#.TT..#
    #..TT....##......##....TT..#
    #$....#..#$......$#..#....$#
    ####..##............##..####
    X....PP....YYYYYY....PP....X
    X....PP..$.YYYYYY.$..PP....X
    ####..##...YYYYYY...##..####
    #$....#..............#....$#
    #..BB.#.....CCCC.....#.BB..#
    #..BB....#..CCCC..#....BB..#
    #$....#..#$..**..$#..#....$#
    #######XX##########XX#######`, { fire: [[0, 6, 11, 2, -1, 0], [11, 1, 6, 5, 0, -1], [17, 6, 11, 2, 1, 0]] }),
  M('ward', 'The Hospital', 'Rolling beds', 'Thieves ride along under the sheets.', 'ward', `
    ####XX################XX####
    #$....#$....$##$....$#....$#
    #.TT.....TT..##..TT.....TT.#
    #$....#......##......#....$#
    ##..####..########..####..##
    #..........................#
    X....PP.BB$.CCCC.$BB.PP....X
    X....PP.BB$.CCCC.$BB.PP....X
    #..........................#
    ##..####..########..####..##
    #$....#......##......#....$#
    #.TT.....TT..##..TT.....TT.#
    #$....#$..*.$##$.*..$#....$#
    ####XX################XX####`, { beds: [[2.5, 5.5, 25.5, 8.5, 5, 1.7]] }),
  M('opera', 'The Opera House', 'Velvet curtains', 'People walk through a curtain. Light doesn’t.', 'opera', `
    ####XX################XX####
    #$.....c$...$..$...$c.....$#
    #...TT.c............c.TT...#
    #......c....YYYY....c......#
    #$....$c....YYYY....c$....$#
    ##cccc##ccccc##ccccc##cccc##
    X...PP.....c....c.....PP...X
    X...PP..$..c....c..$..PP...X
    ##cccc##...cCCCCc...##cccc##
    #$.....c...#CCCC#...c.....$#
    #..TTT.c.TT......TT.c.TTT..#
    #......c............c......#
    #.$....c$...*..*...$c....$.#
    ####XX################XX####`),
  M('mega', 'The Mega Mall', 'Flash sale', 'Treasure in the shop with the gold sign pays double.', 'mega', `
    ####XX################XX####
    #$....$..#........#..$....$#
    #..TTT......TTTT......TTT..#
    #..TTT...#........#...TTT..#
    #$....$..#..PPPP..#..$....$#
    ####..####........####..####
    X..........................X
    X...BB..YY..CCCC..YY..BB...X
    X.......YY..CCCC..YY.......X
    ####..####........####..####
    #$....$..#..PPPP..#..$....$#
    #..TTT...#........#...TTT..#
    #$....$.....*..*.....$....$#
    ####XX################XX####`, { sale: [[1, 1, 8, 4], [19, 9, 8, 4], [19, 1, 8, 4], [1, 9, 8, 4]] }),
  M('wok', 'The Golden Wok', 'Giant lazy Susans', 'The round floors turn and take everybody along.', 'wok', `
    #####XX##############XX#####
    #.......#..$.$$.$..#.......#
    #.......#..........#.......#
    #..........TT..TT..........#
    #..........TT..TT..........#
    #.......#..........#.......#
    X.......#PP.CCCC.PP#.......X
    X........PP.CCCC.PP........X
    #.......#..........#.......#
    #......##..$....$..##......#
    #..........TT**TT..........#
    #..........TT..TT..........#
    #.......#..........#.......#
    #####XX##############XX#####`, { spins: [[4.5, 3.5, 2.6, .62, 3], [23.5, 3.5, 2.6, -.62, 3], [4.5, 10.5, 2.6, -.62, 3], [23.5, 10.5, 2.6, .62, 3]] }),
  M('donut', 'The Donut Shop', 'Sugar rush', 'Eat a donut and run super fast for a while.', 'donut', `
    ####XX################XX####
    #$.....###..$..$..###.....$#
    #..TT....#........#....TT..#
    #..TT.......TTTT.......TT..#
    #$....$..####ee####..$....$#
    #.....e.##........##.e.....#
    X..PP..$#..CCC.YYY.#$..PP..X
    X..PP......CCC.YYY.....PP..X
    #.......##.....YYY##.......#
    #$....e..###....###..e....$#
    #..BB..................BB..#
    #..BB....#..TTTT..#....BB..#
    #$.....$##$.*..*.$##$.....$#
    ####XX################XX####`),
  M('xmas', 'The Christmas Store', 'Surprise gifts', 'Everything is wrapped. Nobody knows what’s inside.', 'xmas', `
    ####XX################XX####
    #$......#..$....$..#......$#
    #..TT...#...TTTT...#...TT..#
    #..TT......................#
    #$....$.#....YY....#.$....$#
    ###..####...YYYY...####..###
    X...PP....B.YYYY.B....PP...X
    X...PP....B......B....PP...X
    ###..####..........####..###
    #$.....$#...CCCC...#$.....$#
    #..BB.......CCCC.......BB..#
    #.......#..........#.......#
    #$TT....#$..*..*..$#....TT$#
    ####XX################XX####`, { wrapped: 1 }),
  M('spooky', 'The Halloween Store', 'Laughing pumpkins', 'Pumpkins light up and laugh when a thief walks by.', 'spooky', `
    ######XX############XX######
    #$..U....$.#....#.$....U..$#
    #......BB..#....#..BB......#
    #..TT..BB..........BB..TT..#
    #..TT.....U..$$..U.....TT..#
    #$.....##....TT....##.....$#
    X...PP.##..........##.PP...X
    X...PP....U.CCCC.U....PP...X
    #......##...CCCC...##......#
    #$..U..##..........##..U..$#
    #......BB.*U.YY.U*.BB......#
    #..TT..BB..$.YY.$..BB..TT..#
    #$.......$#......#$.......$#
    ######XX############XX######`),
  M('panda', 'The Panda Zoo', 'Panda hugs', 'Pandas hug whoever comes close.', 'panda', `
    ####XX################XX####
    #$....BB..$......$..BB....$#
    #..TT..B....TTTT....B..TT..#
    #..TT.......TTTT.......TT..#
    #$....$...$......$...$....$#
    #BB..BB..............BB..BB#
    X........PP.CCCC.PP........X
    X...$....PP.CCCC.PP....$...X
    #BB..BB..............BB..BB#
    #$....$...$......$...$....$#
    #..TT....BB..**..BB....TT..#
    #..TT..B.B...TT...B.B..TT..#
    #$....BB..$..TT..$..BB....$#
    ####XX################XX####`, { dogs: [[10.5, 2.5], [17.5, 11.5], [14, 9.3]], pandas: 1 })
];
const TELLS = {
  lola: ['Boards creak under you. Walk around them.', 'Boards creak under thieves. Listen.'],
  museum: ['Run through a red beam and the alarm goes off.', 'A thief in a red beam sets off the alarm and lights up.'],
  hotel: ['Step on a vent and you pop out of the other one.', 'Thieves crawl into one vent and pop out of the other.'],
  yacht: ['The lamps swing with the waves. Stay out of their light.', 'The lamps swing with the waves. Watch who they show.'],
  train: ['Doors slide open and shut. Watch the lights.', 'Doors slide open and shut. Watch the lights.'],
  green: ['Hide in a bush. A flashlight can’t see you there.', 'Your flashlight can’t see into a bush. Get close to look.'],
  aqua: ['Light goes through glass, so you can be seen through it.', 'Your light goes through glass. You don’t.'],
  snow: ['Snow keeps your footprints for a while.', 'Thieves leave footprints in the snow. Follow them.'],
  stage: ['Two spotlights wander by themselves. Stay out of them.', 'Two spotlights wander by themselves. Watch who they show.'],
  market: ['The dogs smell you and bark. They don’t bite.', 'A dog that barks has found a thief.'],
  garden: ['Stand still in the light and they take you for a statue.', 'A thief who stands still looks like a statue. Get close to look.'],
  light: ['One huge light goes round and round. Stay behind something.', 'One huge light goes round and round. Watch who it shows.'],
  roof: ['Rockets light up everything. Get under a roof before they burst.', 'Every rocket lights up the thieves. Look fast.'],
  sushi: ['Treasure rides round on the belts. Grab it as it comes by.', 'Treasure rides round on the belts. Wait where it comes by.'],
  haunt: ['A ghost blows out the guards’ flashlights. Stay near one.', 'A ghost blows out your flashlight. Keep away from it.'],
  bank: ['Step on a button and every vault opens for a few seconds.', 'Thieves step on buttons to open the vaults. Watch the buttons.'],
  pine: ['No flashlight can see into the fog. Move along with it.', 'Your flashlight can’t see into the fog. Get close to look.'],
  club: ['The dance floor lights up in turns. Step where it’s dark.', 'The dance floor lights up in turns. Watch who it shows.'],
  mall: ['Whatever you take beeps until you’re out. Be quick.', 'Stolen things beep. Follow the beeps.'],
  costume: ['Walk into the costumes and you look like a guard for a while.', 'Thieves can dress up as guards. One of you may be a fake.'],
  dragon: ['The dragon growls, then breathes fire. It makes you drop your treasure.', 'Dragon fire lights thieves up, and they drop what they carry.'],
  ward: ['Stand on a rolling bed and ride along under the sheet.', 'Somebody may be under a sheet. Touch the bed to catch them.'],
  opera: ['Walk through a curtain and the light can’t follow.', 'Your light stops at a curtain. You don’t.'],
  mega: ['Treasure from the shop with the gold sign pays double.', 'The shop with the gold sign pays double. They’ll go there.'],
  wok: ['The round floors turn. Stand on one and it takes you along.', 'The round floors turn, and your flashlight turns with them.'],
  donut: ['Walk over a donut and you run super fast for a while.', 'Walk over a donut and you run super fast. So do they.'],
  xmas: ['Pick up a gift to see what it is. It may be a heavy one.', 'Every gift hides a treasure. Nobody knows which one.'],
  spooky: ['Pumpkins laugh when you pass. Go around them.', 'A laughing pumpkin has just seen a thief.'],
  panda: ['A panda’s hug holds you, but nobody can catch you in it.', 'A panda’s hug holds you for a moment. Go around them.']
};
export const tellOf = (id, role) => { const m = mapOf(id), t = TELLS[m.id]; return !t || !role ? m.tell : t[role === 't' ? 0 : 1]; };
export const START = 'lola'; // the first one a room ever plays: it explains itself
export const mapOf = (id) => MAPS.find((m) => m.id === id) || MAPS[0];
