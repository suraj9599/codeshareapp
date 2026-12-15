
import { Client } from "@stomp/stompjs";

const WS_URL = "ws://localhost:8080/ws";

export function connectToSnippet(
  shareId,
  onCodeChange,
  onStatusChange = () => {}
) {
  onStatusChange("connecting");

  const client = new Client({
    brokerURL: WS_URL,

    reconnectDelay: 5000,

    onConnect: () => {
      console.log("Connected to collaboration server");
      onStatusChange("connected");

      client.subscribe(
        `/topic/snippets/${shareId}`,
        (message) => {
          const data = JSON.parse(message.body);
          onCodeChange(data);
        }
      );
    },

    onDisconnect: () => {
      onStatusChange("disconnected");
    },

    onWebSocketClose: () => {
      onStatusChange(
        client.active ? "reconnecting" : "disconnected"
      );
    },

    onStompError: (frame) => {
      console.error("STOMP error:", frame.headers["message"]);
      onStatusChange("reconnecting");
    },

    onWebSocketError: (error) => {
      console.error("WebSocket connection error:", error);
      onStatusChange("reconnecting");
    },
  });

  client.activate();

  return {
    sendCodeChange: (code, language) => {
      if (!client.connected) return;

      client.publish({
        destination: `/app/snippets/${shareId}/edit`,
        body: JSON.stringify({
          shareId,
          code,
          language,
        }),
      });
    },

    disconnect: () => {
      onStatusChange("disconnected");
      client.deactivate();
    },
  };
}
