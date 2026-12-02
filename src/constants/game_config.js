import game from "../../config/game.json" with { type: "json" };

export const PAWNS = game.pawns;
export const SUSPECTS = game.pawns.map(({ name }) => name);
export const WEAPONS = game.weapons;
export const ROOMS = game.rooms;
