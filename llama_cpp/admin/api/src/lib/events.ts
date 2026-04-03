import { v4 as uuidv4 } from 'uuid';

export interface AdminEvent {
  id: string;
  ts: string;
  type: string;
  message: string;
  data?: Record<string, unknown>;
}

const clients: Set<NodeJS.WritableStream> = new Set();
const buffer: AdminEvent[] = [];
const MAX = 200;

function formatSse(evt: AdminEvent) {
  return `data: ${JSON.stringify(evt)}\n\n`;
}

export const adminEvents = {
  emit(input: Omit<AdminEvent, 'id' | 'ts'>) {
    const evt: AdminEvent = {
      id: uuidv4(),
      ts: new Date().toISOString(),
      ...input,
    };

    buffer.push(evt);
    if (buffer.length > MAX) buffer.shift();

    const payload = formatSse(evt);
    for (const client of clients) {
      try {
        client.write(payload);
      } catch {
        clients.delete(client);
      }
    }

    return evt;
  },

  addClient(stream: NodeJS.WritableStream) {
    clients.add(stream);
  },

  removeClient(stream: NodeJS.WritableStream) {
    clients.delete(stream);
  },

  recent(limit: number = 50) {
    return buffer.slice(-limit);
  },
};
