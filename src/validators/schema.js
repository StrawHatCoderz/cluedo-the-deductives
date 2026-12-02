import { z } from "zod";
import { ROOMS, SUSPECTS, WEAPONS } from "../constants/game_config.js";

export const accusationSchema = z.object({
  suspect: z.enum(SUSPECTS),
  weapon: z.enum(WEAPONS),
  room: z.enum(ROOMS),
});

export const createLobbyRequestSchema = z.object({
  name: z.string().nonempty(),
});

export const joinLobbyRequestSchema = z.object({
  name: z.string().nonempty(),
  roomId: z.string().nonempty(),
});
