import { MapSchema, Schema, type } from "@colyseus/schema";

export class PlayerState extends Schema {
  @type("string")
  id = "";

  @type("string")
  displayName = "Adventurer";

  @type("boolean")
  ready = false;
}

export class GameState extends Schema {
  @type("string")
  phase = "lobby";

  @type("uint16")
  turnNumber = 1;

  @type("string")
  activePlayerId = "";

  @type({ map: PlayerState })
  players = new MapSchema<PlayerState>();
}

