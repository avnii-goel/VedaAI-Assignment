import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ noServer: true });

export function broadcast(data: any) {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

export default wss;
