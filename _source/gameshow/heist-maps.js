// The mansions. Each is 28 by 14 tiles, seen from above, and each has a trick of its own.
// # wall  . floor  T low furniture (light passes over it)  B tall furniture  G glass (light passes, people don't)  h somewhere to hide  ~ creaky boards  s snow
// $ where treasure may stand  * where the star comes out  X a way out  C the cell  P where guards start
// w W = where the sea comes to (w first)  o under a roof  S a statue  Z the lighthouse  O a counter that treasure rides on  D a vault door  K the button that opens it  1 2 3 4 = floor that lights up in turns  u n [ ] = gates that only let you go up, down, left, right  k a rack of costumes
// A a = walls or doors that take turns  l m = laser beams that take turns  p q r = holes in the wall, in pairs  < > ^ v = belts
import { W, H } from './heist-rules.js';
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
  M('museum', 'The Museum', 'Laser beams', 'Run through a red beam and the alarm goes off.', 'museum', `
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
  M('yacht', 'The Yacht', 'Swinging lamps', 'The lamps swing with the waves. Mind their light.', 'yacht', `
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
  M('train', 'The Night Train', 'Sliding doors', 'Doors slide open and shut. Watch the lights.', 'train', `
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
  M('green', 'The Greenhouse', 'Bushes', 'A torch can’t see into a bush. Get close to look.', 'green', `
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
  M('aqua', 'The Aquarium', 'Glass walls', 'Light goes through glass. You don’t.', 'aqua', `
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
  M('snow', 'The Snow Lodge', 'Footprints', 'Snow keeps your footprints for a while.', 'snow', `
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
  M('market', 'The Night Market', 'Guard dogs', 'The dogs smell thieves and bark. They don’t bite.', 'market', `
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
  M('garden', 'The Statue Garden', 'Living statues', 'Stand still, and the light takes you for a statue.', 'garden', `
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
  M('light', 'The Lighthouse', 'The big light', 'One huge light goes round and round. Stay behind something.', 'light', `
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
  M('roof', 'The Rooftop', 'Fireworks', 'Every rocket lights up the sky. Get under a roof before it bursts.', 'roof', `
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
  M('sushi', 'The Sushi Bar', 'Treasure on the move', 'Treasure rides round on the belts. Grab it as it comes by.', 'sushi', `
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
  M('haunt', 'The Haunted House', 'Ghosts', 'A ghost that floats by blows out the guards’ torches.', 'haunt', `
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
  M('pine', 'The Mountain Camp', 'Fog', 'No torch can see into the fog. Move along with it.', 'pine', `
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
  M('club', 'The Karaoke Club', 'Light-up floor', 'The dance floor lights up in turns. Step where it’s dark.', 'club', `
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
  M('mall', 'The Mall', 'Alarm tags', 'Whatever you take beeps until you’re out. Be quick.', 'mall', `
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
  M('costume', 'The Costume Shop', 'Disguises', 'Walk into the costumes and you look like a guard for a while.', 'costume', `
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
    ###XX##################XX###`)
];
export const START = 'lola'; // the first one a room ever plays: it explains itself
export const mapOf = (id) => MAPS.find((m) => m.id === id) || MAPS[0];
