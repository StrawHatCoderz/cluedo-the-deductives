import board from "../../config/board.json" with { type: "json" };
import { PAWNS } from "./game_config.js";

const withIds = (rooms) =>
  Object.fromEntries(
    Object.entries(rooms).map(([id, room]) => [id, { id, ...room }]),
  );

export const boardConfig = {
  size: board.size,
  rooms: withIds(board.rooms),
  walls: board.walls,
  secretPassages: board.secretPassages,
  startingPositions: PAWNS.map(({ position }) => position),
};
