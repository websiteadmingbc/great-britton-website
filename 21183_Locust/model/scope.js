/* scope.js: every word about the job. Edit here; the model does not depend on it. */
const STAGES = [['Today', 0], ['Demolition', .05], ['Rough-in', .25], ['Walls', .44], ['Tile and paint', .54], ['Fixtures', .76], ['Finished', .97]];
const FINISH_NOTE = 'Placeholder look. Nothing has been picked yet, so try options here; they apply to all three bathrooms.';
const SCOPE = {
  over: {
    tab: 'Whole project', h: 'Two baths renewed, a third one added',
    lead: 'The hallway and master bathrooms are remodeled. The laundry room becomes a full bathroom, and the washer and dryer move to a small cover on the patio.',
    size: '2 bathrooms today, 3 when it’s done',
    cap: ['The house as it stands, from the measured floor plan', 'Old fixtures, tile and floors come out of all three rooms', 'Pipes are moved to match the new layouts', 'New wall board, then waterproofing in the showers', 'Shower tile, floor tile and paint', 'Vanities, toilets, mirrors, lights and shower glass', 'Three finished bathrooms and a patio laundry'],
    ask: [
      ['Finishes', 'Tile, vanity, fixtures and paint colors are still yours to choose.'],
      ['Toilets', 'New ones are shown in all three bathrooms. Confirm new or reused in the two that have one today.'],
      ['Measurements', 'Sizes come from the floor plan. Each room gets measured on site before anything is built.'],
      ['Permits', 'A third bathroom, moved plumbing and an outdoor laundry may need city approval. To be checked before work starts.']]
  },
  hall: {
    tab: 'Hallway bath', h: 'Hallway bath', lead: 'Same layout. A new tub and shower go in the same alcove, with tile walls and clear glass.', size: '7′ 7¾″ × 6′ 7½″, L-shaped, 7′ 11¾″ ceiling',
    pin: 'New tub and shower',
    out: ['Bathtub and framed sliding doors', 'Old vanity, wall mirror and strip light', 'Floor covering, tub-surround tile and paint'],
    in: ['New tub in the same spot, about 4′ 10″ long', 'Shower over the tub, with tile walls and clear glass', 'New vanity, mirror, light and fixtures', 'New floor tile and paint'],
    stay: ['Vanity, toilet, door and window keep their places'],
    expect: 'The tub stays in the shower area. Clear glass in place of frosted panels lets the window light reach the whole room.',
    cap: ['The tub sits behind frosted sliding doors', 'Tub, doors, vanity and flooring come out', 'Pipes are set for the new tub and shower', 'Walls are closed and the tub surround is waterproofed', 'Tub-surround tile and floor tile go in, then paint', 'New tub, vanity, toilet, mirror, light and glass', 'Same layout, with a new tub and shower'],
    pics: [['hall-1', 'From the entry: vanity, toilet and tub', [1.75, 5.5, 6.3], [2.5, 2.9, 0]], ['hall-2', 'Looking back at the door', [2.5, 5.4, 1.1], [2.0, 4.1, 7.6]], ['hall-3', 'The tub and its sliding doors', [1.3, 5.3, 1.7], [5.4, 3.1, 3.0]]],
    labels: [['b', [5.3, 3, 2.4], 'Tub'], ['b', [.8, 3.4, 3.3], 'Old vanity'], ['a', [5.3, 3.2, 2.4], 'New tub, same spot'], ['a', [.8, 3.4, 3.3], 'New vanity, same spot'], ['a', [1.1, 2.9, 1.2], 'Toilet, same spot']]
  },
  master: {
    tab: 'Master bath', h: 'Master bath', lead: 'A new layout. The shower moves to the back left corner, the vanity crosses the room, and the door shifts about 14 inches.', size: '7′ 2″ × 7′ ½″, 8′ ½″ ceiling',
    pin: 'New layout',
    out: ['Tiled shower stall just inside the door', 'Long vanity, wall mirror and strip light on the left wall', 'Old door, floor tile and paint'],
    in: ['Standing shower, 32″ × 60″, back left corner', 'Vanity, 30″ wide × 21″ deep, right wall just inside the door', 'Door moved about 14″ to the right, opening into the bedroom', 'New floor tile, mirror, light, fixtures and paint'],
    stay: ['Toilet stays back right', 'Window stays'],
    expect: 'You walk into open floor instead of a narrow lane between the vanity and the stall. The trade is counter space: the vanity goes from a full wall to 30 inches.',
    ask: [['Bedroom wardrobe', 'It stands right beside the door today, in the way of the door’s new position. It will need a new spot.'], ['Door swing', 'The photos show the door opening into the bathroom. The new one is planned to open into the bedroom.'], ['Door limit', 'About 14″ is as far as the door can move. Past that, the vanity starts to block it.']],
    cap: ['A tiled stall and a long vanity crowd the entry', 'The stall, vanity and door come out', 'The doorway shifts and pipes move to the new spots', 'Walls are closed and the shower is waterproofed', 'Shower and floor tile go in, then paint', 'Vanity, toilet, door, mirror, light and glass', 'Shower in the corner, vanity by the door'],
    pics: [['master-1', 'From the door: the long vanity', [3.0, 5.6, 7.0], [2.6, 3.0, 0]], ['master-2', 'Toilet, window and the tiled stall', [2.5, 5.4, 1.7], [7, 3.3, 2.0]], ['master-3', 'The stall sits right beside the door', [5.9, 5.4, .8], [3.2, 3.4, 7.1]], ['master-door', 'From the bedroom: the door and wardrobe', [1.6, 5.3, 15.6], [2.6, 3.8, 7.2]]],
    labels: [['b', [5.8, 4.6, 5.5], 'Tiled shower stall'], ['b', [.9, 3.4, 3], 'Vanity, full wall'], ['b', [5.6, 6.6, 8.4], 'Wardrobe'], ['a', [1.33, 4.6, 2.5], 'Shower, 32″ × 60″'], ['a', [6.2, 3.6, 5.9], 'Vanity, 30″ wide'], ['a', [5.8, 2.9, 1.1], 'Toilet, same spot'], ['a', [3.9, .4, 8.6], 'Door moves 14″ right']]
  },
  laundry: {
    tab: 'New third bath', h: 'Laundry room to full bath', lead: 'The laundry room off the back living room becomes a full bathroom with a shower across the whole back wall.', size: '6′ 1¼″ × 7′ ¾″, 8′ ½″ ceiling',
    pin: 'Becomes a full bath',
    out: ['Washer and dryer, moving to the patio', 'Wall cabinets and folding louver doors', 'Refrigerator', 'Floor tile, ceiling light and paint'],
    in: ['Standing shower, about 73″ × 36″, with a glass front', 'Toilet on the right wall, shared with the master bath', 'Vanity, 36″ wide × 18″ deep, on the left wall', 'Opening narrowed from 3′ 4½″ to a 30″ door that swings out', 'New tile, mirror, light and paint'],
    stay: ['Window stays, and ends up inside the shower'],
    expect: 'A full bathroom a few steps from the back living room. The shower window brings in daylight; its frame and sill need a finish that can take water.',
    ask: [['Refrigerator', 'There is a full-size one in this room today. It needs a new home before work starts.'], ['Shower window', 'Keep it, or replace it with one made for a wet wall and private glass.']],
    cap: ['Washer, dryer, cabinets and a second refrigerator', 'Everything comes out, down to the studs', 'New water and drain lines, and a narrower doorway', 'Walls are closed and the shower is waterproofed', 'Shower and floor tile go in, then paint', 'Vanity, toilet, door, mirror, light and glass', 'A full bathroom where the laundry was'],
    pics: [['laundry-1', 'From the back living room', [2.5, 5.5, 8.0], [3.0, 3.6, 0]]],
    labels: [['b', [1.4, 4.6, 1.2], 'Dryer'], ['b', [4, 6.2, 1.2], 'Refrigerator'], ['b', [5, 4.4, 4.8], 'Washer'], ['a', [3.05, 4.7, 1.5], 'Shower, 73″ × 36″'], ['a', [.8, 3.5, 4.9], 'Vanity, 36″ wide'], ['a', [5, 2.9, 4.3], 'Toilet'], ['a', [2.7, .4, 8.4], '30″ door, swings out']]
  },
  patio: {
    tab: 'Patio laundry', h: 'Patio laundry cover', lead: 'The washer and dryer move outside, side by side, under a small cover that backs up to the kitchen.', size: 'About 5′ wide × 3′ deep',
    stages: ['Today', 'Prep', 'Pad and lines', 'Frame', 'Walls, roof', 'Machines', 'Finished'],
    pin: 'Laundry moves here',
    in: ['Small roof and walls, with doors on the front', 'Room for the washer and dryer only, not a walk-in', 'Water, drain and power brought to the machines'],
    expect: 'Laundry happens from the patio: open the doors, load, close them. The machines stay out of sight and out of the weather.',
    ask: [['Kitchen window', 'The window over the sink looks out at this spot. Choose a height below to see the difference.'], ['Exact position', 'The plan draws a wall around this spot, but the photo through the kitchen window looks out on open patio. The blue strips mark where the plan shows it.'], ['Hookups', 'The route for water, drain, power and the dryer vent is set after a site check.']],
    cap: ['The kitchen wall, seen from the patio', 'The patio is cleared for the cover', 'A pad, then water and drain lines', 'The frame goes up', 'Walls and roof', 'Washer, dryer and front doors', 'Laundry in its new spot'],
    pics: [['kitchen-window', 'The kitchen window that looks onto this spot']],
    labels: [['b', [3.06, 5, 0], 'Kitchen window'], ['a', [2.5, 7.4, 1.5], 'Cover, about 5′ × 3′', 'tall'], ['a', [2.5, 4.2, 2], 'Cover, about 5′ × 3′', 'low']]
  }
};
const ORDER = ['over', 'hall', 'master', 'laundry', 'patio'];
