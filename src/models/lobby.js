import { ValidationError } from "../utils/custom_errors.js";

export class Lobby {
  #id;
  #maxPlayer;
  #minPlayer;
  #pawns;
  #players;
  #hasGameStarted;

  constructor(id, maxPlayer, minPlayer, pawns) {
    this.#id = id;
    this.#maxPlayer = maxPlayer;
    this.#minPlayer = minPlayer;
    this.#pawns = pawns;
    this.#players = [];
    this.#hasGameStarted = false;
  }

  #findPlayer(playerId) {
    return this.#players.find((player) => player.id === playerId);
  }

  #findPlayerIndex(playerId) {
    return this.#players.findIndex((player) => player.id === playerId);
  }

  getState(playerId) {
    if (!this.#findPlayer(playerId)) {
      throw new ValidationError("Invalid player id");
    }

    return {
      id: this.#id,
      isStarted: this.#hasGameStarted,
      players: this.#players,
    };
  }

  isHost(playerId) {
    return this.#findPlayer(playerId)?.isHost;
  }

  addPlayer(id, name, isHost) {
    if (this.#players.length >= this.#maxPlayer) {
      throw new ValidationError("MaxPlayer reached");
    }

    if (this.#hasGameStarted) throw new ValidationError("Game already started");
    const character = this.#pawns.pop();
    this.#players.push({ id, name, isHost, character });
  }

  start(playerId) {
    const playerCount = this.#players.length;
    const belowMinPlayers = playerCount < this.#minPlayer;
    const aboveMaxPlayers = playerCount > this.#maxPlayer;

    if (!this.isHost(playerId)) {
      throw new ValidationError(`${playerId}: not allowed to start`);
    }

    if (belowMinPlayers || aboveMaxPlayers) {
      throw new ValidationError("Invalid Player Count");
    }

    if (this.#hasGameStarted) {
      throw new ValidationError(`Game has already started`);
    }

    this.#hasGameStarted = true;
  }

  removePlayer(playerId) {
    const playerIndex = this.#findPlayerIndex(playerId);

    if (playerIndex === -1) {
      throw new ValidationError("Player is not present");
    }

    const leavingPlayer = this.#players[playerIndex];
    const isHostLeaving = leavingPlayer.isHost;

    this.#pawns.unshift(leavingPlayer.character);
    this.#players.splice(playerIndex, 1);

    if (isHostLeaving && this.#players.length > 0) {
      this.#players[0].isHost = true;
    }
  }
}
