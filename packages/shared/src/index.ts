export type HexCoordinate = {
  q: number;
  r: number;
};

export type PlayerReadyCommand = {
  type: "PLAYER_READY";
  ready: boolean;
};

export type MoveTokenCommand = {
  type: "MOVE_TOKEN";
  tokenId: string;
  destination: HexCoordinate;
};

export type EndTurnCommand = {
  type: "END_TURN";
};

export type GameCommand =
  | PlayerReadyCommand
  | MoveTokenCommand
  | EndTurnCommand;

export type JoinRoomOptions = {
  displayName: string;
};

