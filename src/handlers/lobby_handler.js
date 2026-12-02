import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import {
  createLobbyRequestSchema,
  joinLobbyRequestSchema,
} from "../validators/schema.js";
import { parseId } from "../utils/parse_id.js";

export const createLobby = async (c) => {
  const hostDetails = await c.get("body");

  const hostValidation = createLobbyRequestSchema.safeParse(hostDetails);
  if (!hostValidation.success) {
    return c.json({ success: false, error: "Invalid player name" }, 400);
  }

  const lobbyController = c.get("lobbyController");
  const { playerId, lobbyId } = lobbyController.hostLobby(
    hostValidation.data.name,
  );
  setCookie(c, "lobbyId", lobbyId);
  setCookie(c, "playerId", playerId);
  return c.json({ success: true, data: { playerId, lobbyId } }, 201);
};

export const joinLobby = async (c) => {
  const playerDetails = await c.get("body");

  const playerValidation = joinLobbyRequestSchema.safeParse(playerDetails);

  if (!playerValidation.success) {
    return c.json(
      { success: false, error: "Invalid player name or room id" },
      400,
    );
  }

  const lobbyController = c.get("lobbyController");
  const { playerId, lobbyId } = lobbyController.joinLobby(
    playerValidation.data.name,
    playerValidation.data.roomId,
  );
  setCookie(c, "lobbyId", lobbyId);
  setCookie(c, "playerId", playerId);
  return c.json({ success: true, data: { playerId, lobbyId } }, 200);
};

export const serveLobbyState = (c) => {
  const lobbyController = c.get("lobbyController");
  const lobbyId = parseId(getCookie(c, "lobbyId"));
  const playerId = parseId(getCookie(c, "playerId"));

  return c.json({
    success: true,
    data: lobbyController.getLobbyState(lobbyId, playerId),
    currentPlayer: playerId,
  });
};

export const leaveLobby = (c) => {
  const lobbyController = c.get("lobbyController");
  const lobbyId = parseId(getCookie(c, "lobbyId"));
  const playerId = parseId(getCookie(c, "playerId"));
  lobbyController.leaveLobby(lobbyId, playerId);

  deleteCookie(c, "lobbyId");
  deleteCookie(c, "playerId");
  return c.json({ success: true });
};
