// The jumps shown on the Rules screen.
const example = (digits, r, c) => ({ rows: 4, cols: 4, cells: [...digits].map(Number), ball: { r, c }, turn: 0, winner: null });

// Each example is a list of [position, landing row, landing column].
export const EXAMPLES = [
  [ // Jump: one number, several directions
    [example('2131132132122221', 3, 1), 1, 1],
    [example('2131132132122221', 3, 1), 1, 3],
    [example('2131132132122221', 3, 1), 3, 3],
  ],
  [ // Change: the same square goes 1, 2, 3, 1
    [example('2131132132121321', 3, 0), 2, 1],
    [example('2131132132122321', 3, 0), 1, 2],
    [example('2131132132123321', 3, 0), 0, 3],
  ],
  [ // Win: exact, then too far
    [example('2131132132122321', 1, 2), -1, 2],
    [example('2131132132122321', 1, 1), -2, 1],
  ],
];
