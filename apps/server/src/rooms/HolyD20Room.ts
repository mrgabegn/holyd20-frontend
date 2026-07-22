import type {
  EndTurnCommand,
  JoinRoomOptions,
  PlayerReadyCommand,
} from "@holy-d20/shared";
import type { Client } from "colyseus";
import { Room } from "colyseus";
import { GameState, PlayerState } from "../schema/GameState.js";

export class HolyD20Room extends Room<{ state: GameState }> {
  maxClients = 6;
  state = new GameState();

  onCreate() {
    this.onMessage("PLAYER_READY", (client, command: PlayerReadyCommand) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;

      player.ready = command.ready;
      this.startWhenPartyIsReady();
    });

    this.onMessage("END_TURN", (client, _command: EndTurnCommand) => {
      if (this.state.phase !== "playing") return;
      if (client.sessionId !== this.state.activePlayerId) return;

      this.advanceTurn();
    });
  }

  onJoin(client: Client, options: Partial<JoinRoomOptions>) {
    const player = new PlayerState();
    player.id = client.sessionId;
    player.displayName = options.displayName?.trim().slice(0, 32) || "Adventurer";

    this.state.players.set(client.sessionId, player);

    if (!this.state.activePlayerId) {
      this.state.activePlayerId = client.sessionId;
    }
  }

  onLeave(client: Client) {
    const leavingPlayerWasActive = this.state.activePlayerId === client.sessionId;
    this.state.players.delete(client.sessionId);

    if (leavingPlayerWasActive) {
      this.state.activePlayerId = this.playerIds()[0] ?? "";
    }

    if (this.state.players.size === 0) {
      this.state.phase = "lobby";
      this.state.turnNumber = 1;
    }
  }

  private startWhenPartyIsReady() {
    if (this.state.players.size < 2) return;

    const allReady = [...this.state.players.values()].every((player) => player.ready);
    if (allReady) {
      this.state.phase = "playing";
      this.state.turnNumber = 1;
      this.state.activePlayerId ||= this.playerIds()[0] ?? "";
    }
  }

  private advanceTurn() {
    const playerIds = this.playerIds();
    if (playerIds.length === 0) return;

    const activeIndex = Math.max(0, playerIds.indexOf(this.state.activePlayerId));
    const nextIndex = (activeIndex + 1) % playerIds.length;

    this.state.activePlayerId = playerIds[nextIndex] ?? playerIds[0] ?? "";
    this.state.turnNumber += 1;
  }

  private playerIds() {
    return [...this.state.players.keys()];
  }
}
