const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Servidor WebSocket OK. Conecta por ws://localhost:" + PORT);
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  console.log("✅ Cliente conectado");

  ws.send(JSON.stringify({ type: "system", message: "Bienvenido al chat ✅" }));
  broadcast({ type: "system", message: "Un usuario se ha conectado" }, ws);

  ws.on("message", (data) => {
    let payload;
    try {
      payload = JSON.parse(data.toString());
    } catch (e) {
      ws.send(JSON.stringify({ type: "error", message: "JSON inválido" }));
      return;
    }

    if (
      typeof payload.name !== "string" ||
      typeof payload.message !== "string" ||
      payload.name.trim() === "" ||
      payload.message.trim() === ""
    ) {
      ws.send(JSON.stringify({ type: "error", message: "Formato inválido" }));
      return;
    }

    const msg = {
      type: "chat",
      name: payload.name.trim(),
      message: payload.message.trim(),
      time: new Date().toLocaleString(),
    };

    broadcast(msg);
  });

  ws.on("close", () => {
    console.log("❌ Cliente desconectado");
    broadcast({ type: "system", message: "Un usuario se ha desconectado" });
  });
});

function broadcast(obj, exceptWs = null) {
  const data = JSON.stringify(obj);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client !== exceptWs) {
      client.send(data);
    }
  });
}

server.listen(PORT, () => {
  console.log(`HTTP: http://localhost:${PORT}`);
  console.log(`WS:   ws://localhost:${PORT}`);
});