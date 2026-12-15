const net = require("net");

const PIPES = {
  MANAGER: "\\\\.\\pipe\\kpi_oop_lab6_manager",
  OBJECT2: "\\\\.\\pipe\\kpi_oop_lab6_object2",
  OBJECT3: "\\\\.\\pipe\\kpi_oop_lab6_object3",
};

function createPipeServer(pipeName, onMessage) {
  const server = net.createServer((socket) => {
    let buffer = "";
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let newlineIdx;
      while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
        const raw = buffer.slice(0, newlineIdx).trim();
        buffer = buffer.slice(newlineIdx + 1);
        if (!raw) continue;
        try {
          const msg = JSON.parse(raw);
          const reply = onMessage(msg);
          socket.write(JSON.stringify(reply || { ok: true }) + "\n");
        } catch (err) {
          socket.write(JSON.stringify({ ok: false, error: err.message }) + "\n");
        }
      }
    });
    socket.on("error", () => {});
  });

  server.listen(pipeName);
  return server;
}

function sendPipeMessage(pipeName, message, timeoutMs = 2000) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(pipeName);
    let buffer = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        socket.destroy();
        reject(new Error(`Timeout waiting for pipe ${pipeName}`));
      }
    }, timeoutMs);

    socket.on("connect", () => {
      socket.write(JSON.stringify(message) + "\n");
    });

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const idx = buffer.indexOf("\n");
      if (idx !== -1 && !settled) {
        settled = true;
        clearTimeout(timer);
        const raw = buffer.slice(0, idx).trim();
        socket.end();
        try {
          resolve(JSON.parse(raw));
        } catch {
          resolve({ ok: true });
        }
      }
    });

    socket.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

module.exports = {
  PIPES,
  createPipeServer,
  sendPipeMessage,
};
