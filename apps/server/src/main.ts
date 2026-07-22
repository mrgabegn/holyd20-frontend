import { defineRoom, defineServer } from "colyseus";
import { HolyD20Room } from "./rooms/HolyD20Room.js";

const port = Number(process.env.PORT ?? 2567);

const server = defineServer({
  devMode: process.env.NODE_ENV !== "production",
  rooms: {
    holy_d20: defineRoom(HolyD20Room).enableRealtimeListing(),
  },
  express: (app) => {
    app.get("/health", (
      _request: unknown,
      response: { json: (body: unknown) => void },
    ) => {
      response.json({
        service: "holy-d20-server",
        status: "ok",
      });
    });
  },
});

await server.listen(port);
console.log(`[Holy D20] Authoritative server listening on http://localhost:${port}`);
