import { assertEquals } from "@std/assert";
import { describe, it } from "@std/testing/bdd";
import { boardConfig } from "../../src/constants/board_config.js";
import {
  PAWNS,
  ROOMS,
  SUSPECTS,
  WEAPONS,
} from "../../src/constants/game_config.js";

describe("CONFIG", () => {
  it("should derive suspects from pawn names in order", () => {
    assertEquals(SUSPECTS, PAWNS.map(({ name }) => name));
    assertEquals(SUSPECTS.length, 6);
  });

  it("should list every board room except cluedo as a card room", () => {
    const boardRooms = Object.keys(boardConfig.rooms).filter(
      (id) => id !== "cluedo",
    );
    assertEquals([...ROOMS].sort(), boardRooms.sort());
    assertEquals(WEAPONS.length, 6);
  });

  it("should set each room id from its key", () => {
    for (const [key, room] of Object.entries(boardConfig.rooms)) {
      assertEquals(room.id, key);
    }
  });

  it("should start on the pawn positions", () => {
    assertEquals(
      Object.values(boardConfig.startingPositions),
      PAWNS.map(({ position }) => position),
    );
  });
});
