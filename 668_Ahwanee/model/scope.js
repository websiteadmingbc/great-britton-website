/* scope.js: every word about the job. Edit here; the model does not depend on it. */
const STAGES = [['Today', 0], ['Demolition', .05], ['Rough-in', .25], ['Walls', .44], ['Tile and paint', .54], ['Fixtures', .76], ['Finished', .97]];
const FINISH_NOTE = 'The plans leave tile to the owner and name no paint color, so these are placeholders to try.';
const NOTE = 'Great Britton Construction. Modeled from the Shree Design Team plan set dated December 7, 2026. Pipe and wire routes, tile, paint and the look of today’s fixtures are illustrations. Field measurements come before any order or build.';
const CAPS = ['Bathtub behind a partition, one long vanity, toilet by the window wall', 'Tub, partition, vanity, toilet and floor come out', 'New shower wall framed, then water, drain and power', 'Walls closed, shower waterproofed. The one-hour wall stays shut', 'Shower tile, floor tile and paint', 'Tub, vanity, toilet, shower panel, lights and glass', 'Shower, whirlpool tub, double vanity and smart toilet'];
const SCOPE = {
  over: {
    tab: 'Whole floor', askHead: 'Whole project', h: 'A new master bath in the same four walls',
    lead: 'The tub and its partition come out. A walk-in shower, a whirlpool tub, a 72″ double vanity and a smart toilet go in.',
    size: 'Second floor of a two-story, 1,695 sq ft home. Work area about 83.5 sq ft, no added square footage.',
    cap: CAPS,
    ask: [
      ['Fire sprinklers', 'If the house has them, a separate fire permit and inspections are required, and the fire inspection comes before the rough inspection. The plans don’t say whether it does.'],
      ['Floor strength', 'The tub weighs 200 lb and holds 63 gallons, so about 725 lb filled before anyone gets in. It sits on the second floor, and the set has no structural sheet. Its instructions call for a floor that can carry it.'],
      ['Code editions', 'The cover lists 2026 codes. California’s current set is the 2025 edition, in force since January 1, 2026. Worth correcting before plan check.']]
  },
  bath: {
    tab: 'The bathroom', h: 'The bathroom', pin: 'What changes, start to finish', lead: 'Same walls, same door, same window. Everything inside them moves or gets replaced.', size: '9′ 6″ × 8′ 10″, 8′ 0″ ceiling',
    out: ['Bathtub and the partition beside it', 'Full-width vanity', 'Toilet on the window wall', 'Floor, old wall finishes and lights'],
    in: ['Walk-in shower, 4′ 2″ × 3′ 0″, where the tub was', 'New 4″ partition between shower and toilet', 'Whirlpool tub, 67″ long, along the right wall', 'Double-sink vanity, 72″ wide', 'Smart toilet with built-in bidet, on the right wall', 'Waterproofing, tile, LED lights, GFCI outlets, exhaust fan'],
    stay: ['Door and window, in place', 'One-hour fire-rated wall, kept intact', 'Room size'],
    expect: 'You gain a tub and keep a shower. The trade is counter: the vanity goes from the full 9′ 6″ wall to 6′ so the whirlpool tub can fit beside it.',
    cap: CAPS,
    ask: [['Door size', 'The schedule lists the existing door at 3′ 0″ wide, but the floor plan draws it about 2′ 7″. It stays either way, but the tub has to come through it.'], ['Tile extent', 'No sheet gives tile heights, or says whether the walls around the tub are tiled. Shown here: full height in the shower, 4′ around the tub.']],
    labels: [['b', [2.5, 3, 7.5], 'Bathtub'], ['b', [5.17, 8.3, 7.3], 'Partition, comes out'], ['b', [4.75, 3.6, 1], 'Vanity, full wall'], ['b', [7.62, 2.9, 8], 'Toilet'], ['a', [2.1, 5, 7.3], 'Walk-in shower'], ['a', [3, 3.4, 1], 'Double vanity, 72″'], ['a', [8.3, 2.7, 2.6], 'Whirlpool tub, 67″'], ['a', [8.2, 2.1, 7.2], 'Smart toilet'], ['a', [9.5, 7.2, 5], 'One-hour wall stays']]
  },
  shower: {
    tab: 'Shower', h: 'Walk-in shower', pin: 'Glass front, niche, all-in-one panel', lead: 'It takes the tub’s old corner, under the existing window, behind frameless glass.', size: '4′ 2″ × 3′ 0″, glass 80″ high',
    in: ['New partition, 4″ thick and drawn 6′ 8″ high', 'Tiled pan and curb over waterproofing, sloped ¼″ per foot', 'Channel drain along the window wall', 'Three-shelf recessed niche under the window', 'Shower panel with rain head, body jets and hand shower'],
    stay: ['Window, 3′ 0″ × 10″, high on the wall'],
    spec: [['Shower door: UNIKOO frameless sliding', '46″ to 49″ wide × 80″ high'], ['Shower panel: ELLO&ALLO', 'Stainless steel, brushed nickel, three handles'], ['Niche: Fuwnvuwn 14 × 24', 'Listed 16.42″ × 26.22″, 4.33″ deep']],
    cap: ['A 5′ tub fills this corner', 'Tub, partition and old tile come out', 'The new partition is framed and pipes are set', 'Backer board, then waterproofing', 'Walls, pan and curb are tiled', 'Panel, niche and glass', 'Walk in, no tub wall to climb over'],
    ask: [
      ['Door type', 'A-8 specifies a sliding door; A-7 draws one that swings into the shower. A-7’s own code note says shower doors must swing out, so the drawn version doesn’t meet it.'],
      ['Door width', 'The door fits openings of 46″ to 49″. The opening is drawn at 50″, so tile has to take up at least an inch, or another size is needed. It is also sold as a corner unit, and this shower sits between two walls.'],
      ['Niche', 'The listing is a wood medicine cabinet. Inside a shower it needs to be a waterproof, tiled or shower-rated niche. It also sits in an outside wall, so check insulation and depth.'],
      ['Valve', 'A-7 draws a rain head on one wall and a separate valve on the partition. A-8 has one panel that does both. Whichever is used needs a pressure-balancing valve limited to 120°F.'],
      ['Water use', 'Rain head, jets and hand shower come from one valve. California caps their combined flow at 1.8 gallons a minute, or only one can run at a time. The listing gives no flow rate.']],
    labels: [['b', [2.5, 2.2, 7.4], 'Bathtub, 5′ long'], ['b', [2.4, 7.2, 8.8], 'Window stays'], ['a', [0, 6.9, 7.4], 'Shower panel'], ['a', [2.4, 7.2, 8.8], 'Window stays'], ['a', [1.7, 3.5, 8.8], 'Niche'], ['a', [2.1, .1, 8.5], 'Channel drain'], ['a', [4.35, 6.9, 7], 'New partition, 6′ 8″']]
  },
  tub: {
    tab: 'Whirlpool tub', h: 'Whirlpool tub', pin: 'Along the right wall, beside the vanity', lead: 'A jetted, heated tub in the back right corner, with a foot of space between it and the vanity.', size: '67″ × 29½″, rim about 22″ high',
    in: ['9 water jets and 8 air jets, heater, light and control panel', 'Its own circuit with ground-fault protection', 'Bonding of metal parts near the tub, kept reachable'],
    stay: ['The one-hour wall behind it, with any opening sealed to keep its rating'],
    spec: [['Whirlpool tub: Empava 67″', '67″ × 29.5″ × 25.6″, 200 lb, 63 gallons']],
    cap: ['Vanity and open floor here today', 'The vanity comes out', 'New water, drain and a dedicated circuit', 'The one-hour wall stays closed', 'Tile goes in before the tub', 'The tub slides into its corner', 'Soaking tub on the one-hour wall'],
    ask: [
      ['Outlet behind the tub', 'A-7 draws a GFCI outlet on the wall over the tub, and its legend sets outlets at 48″. The same sheet says no outlets directly over a tub. If it is there to power the tub, its position needs to change. Shown in blue.'],
      ['Access', 'The tub is boxed in by two walls. Confirm how the pump, wiring and drain are reached for service.'],
      ['Mounting detail', 'A-9 details a built-in tub with tile around the rim. The one specified has its own finished sides.']],
    labels: [['b', [7.15, 3.6, 1.2], 'Vanity runs wall to wall'], ['a', [8.2, 3, 4.6], 'Pillow end'], ['a', [9.3, 3, 1.6], 'Controls on the wall side'], ['a', [9.5, 4.9, 3.14], 'Outlet, position to confirm'], ['a', [9.5, 7, 6.6], 'One-hour wall']]
  },
  vanity: {
    tab: 'Vanity', h: 'Double vanity', pin: '72″ wide, mirror cabinet above', lead: 'Two sinks on the same wall as today, in a freestanding 72″ cabinet with a lighted, defogging mirror.', size: '72″ wide × 22″ deep × 32″ high',
    out: ['Built-in vanity across the full 9′ 6″ wall'],
    in: ['Freestanding cabinet with drawers and four doors', 'Mirror cabinet with lights and an open shelf', 'Two lights above, a GFCI outlet and three switches on the door wall'],
    spec: [['Vanity: LUTHXAY 72″, khaki', '72″ × 22″ × 32″, floor mounted']],
    cap: ['Counter and two sinks, wall to wall', 'The old vanity and mirror come out', 'Drains and supplies move to the new sink spots', 'Wall closed', 'Floor tile runs under the vanity, then paint', 'Vanity, mirror cabinet and lights', 'Two sinks, drawers in the middle'],
    ask: [
      ['Sinks and depth', 'The plan draws two sinks at 24″ deep. The product is 22″ deep, which matches the elevation, and its listing says only “with Sink.” The product photo shows two faucets. Confirm two sinks before ordering. Shown at 22″.'],
      ['Lights and mirror', 'A-7 draws a light over each sink. The mirror cabinet has its own lights and takes up much of that wall. Confirm both are wanted and how high they sit.']],
    labels: [['b', [4.75, 3.3, 1.4], 'Old vanity, 9′ 6″'], ['a', [1.5, 3.2, 1], 'Sink'], ['a', [4.5, 3.2, 1], 'Sink'], ['a', [3, 5.9, .2], 'Lighted mirror cabinet'], ['a', [3, 1, 1.9], '72″ wide']]
  },
  toilet: {
    tab: 'Toilet', h: 'Smart toilet', pin: 'Turns to the right wall, by the shower', lead: 'It turns 90 degrees, from the window wall to the right wall, between the tub and the corner.', size: 'About 27″ long × 16″ wide × 18″ high',
    out: ['Existing toilet and its drain position'],
    in: ['Tankless toilet with built-in bidet, dryer and heated seat', 'New drain and water lines', 'GFCI outlet close by for power'],
    spec: [['Smart toilet: Loupusuo', '26.7″ × 15.9″ × 17.9″, floor mounted, dual flush']],
    expect: 'Room on both sides: 20″ from its center to the tub and to the corner, where 15″ is the minimum. In front, 29″ to the partition, where 24″ is the minimum.',
    cap: ['Backs onto the window wall', 'Toilet comes out', 'The drain moves to the right wall', 'Walls closed, one-hour wall untouched', 'Floor tile goes in', 'Toilet set and sealed to the floor', 'Faces the shower partition'],
    ask: [['Drain route', 'The drain moves on the second floor, so the path depends on which way the joists run. No sheet shows it.'], ['Flush rating', 'The listing gives no flush volume. California’s limit is 1.28 gallons, averaged for a dual flush. A tankless model may also need stronger water pressure than a standard one.']],
    labels: [['b', [7.62, 2.8, 8], 'Toilet, window wall'], ['a', [8.3, 2.1, 7.2], 'Smart toilet'], ['a', [8.46, 4.6, 8.8], 'Outlet for the bidet'], ['a', [4.4, 6.9, 7], 'Shower partition']]
  },
  power: {
    tab: 'Light and power', h: 'Light and power', pin: 'Lights, fan, outlets and switches', lead: 'Placed where the electrical layout on A-7 shows them.', size: '3 recessed lights, 2 vanity lights, 1 fan, 3 outlets, 3 switches',
    in: ['6″ LED recessed lights, airtight', 'A light over each sink', 'Energy Star fan, 50 CFM or more, ducted outside, with humidity control', 'GFCI, tamper-resistant outlets on a dedicated 20-amp circuit', 'A separate protected circuit for the tub', 'Dimmers, with a vacancy or occupancy sensor on at least one light'],
    cap: ['Lights shown today are a guess', 'Old lights and wiring devices come out', 'Boxes, cable and the fan duct go in', 'Walls closed after inspection', 'Paint', 'Lights, fan, outlets and switches', 'Everything on, everything dimmable'],
    ask: [['Shower light', 'No light is drawn inside the shower. The partition and glass stop at 6′ 8″, so it borrows light from the room. Adding one means a wet-rated fixture.'], ['Electrical panel', 'The tub and bathroom outlets need separate circuits. Confirm the panel has room.']],
    labels: [['a', [2.26, 8, 4.41], 'Recessed'], ['a', [6.68, 8, 4.41], 'Recessed'], ['a', [6.28, 8, 7.3], 'Recessed'], ['a', [4.08, 8, 5.25], 'Exhaust fan'], ['a', [3, 6.8, .3], 'Two vanity lights'], ['a', [0, 4, 2.3], 'Switches'], ['a', [9.5, 4.3, 3.14], 'Outlet, to confirm'], ['a', [0, 4, .5], 'GFCI outlet']]
  },
  open: {
    tab: 'To confirm', h: 'What to confirm first', pin: 'Every open question in one list', lead: 'Places where the sheets disagree, or leave something out that affects cost or approval. The designer, Shree Design Team, can settle most of them.', size: '', cap: CAPS
  }
};
const ORDER = ['over', 'bath', 'shower', 'tub', 'vanity', 'toilet', 'power', 'open'];
