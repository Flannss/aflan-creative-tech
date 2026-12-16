export type ArcadeGameId = 'chess' | 'corridor' | 'rally';
export type OnlineRole = 'host' | 'guest';
export type OnlineTransportLabel = 'WSS Live' | 'Local Tab';
export type OnlineConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export type OnlineMessage<TPayload = unknown> =
  | { type: 'join'; name: string }
  | { type: 'welcome'; name: string }
  | { type: 'action'; payload: TPayload }
  | { type: 'rematch'; requester: string }
  | { type: 'resign'; by: OnlineRole }
  | { type: 'reset' }
  | { type: 'leave'; by: OnlineRole }
  | { type: 'ping'; sentAt: number }
  | { type: 'pong'; sentAt: number };

interface WireEnvelope<TPayload> {
  sid: string;
  seq: number;
  msg: OnlineMessage<TPayload>;
}

export interface OnlineRoomCallbacks<TPayload> {
  onStatusChange: (status: OnlineConnectionStatus, errorMessage?: string | null) => void;
  onOpponentName: (name: string) => void;
  onPingUpdate: (ms: number | null) => void;
  onTransportChange?: (label: OnlineTransportLabel | null) => void;
  onMessage: (message: OnlineMessage<TPayload>) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PRODUCTION_ORIGIN = 'https://aflandossier.vercel.app';
const MQTT_BROKERS: readonly string[] = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];
const BROKER_CONNECT_TIMEOUT_MS = 5_500;
const GUEST_HANDSHAKE_TIMEOUT_MS = 12_000;
const GUEST_JOIN_RETRY_MS = 1_800;
const MQTT_KEEPALIVE_SEC = 25;
const MQTT_PING_INTERVAL_MS = 25_000;
const APP_HEARTBEAT_INTERVAL_MS = 4_000;
const MAX_SEEN_KEYS = 400;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function generateRoomCode(): string {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    suffix += CODE_ALPHABET[idx];
  }
  return `AMDZ-${suffix}`;
}

export function normalizeRoomCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('AMDZ') && cleaned.length >= 8) {
    return `AMDZ-${cleaned.slice(4, 8)}`;
  }
  if (cleaned.length === 4) {
    return `AMDZ-${cleaned}`;
  }
  if (cleaned.length > 4) {
    return `AMDZ-${cleaned.slice(-4)}`;
  }
  return cleaned;
}

export function isValidRoomCode(code: string): boolean {
  return /^AMDZ-[A-Z0-9]{4}$/.test(code);
}

export function buildInviteUrl(game: ArcadeGameId, code: string): string {
  const normalized = normalizeRoomCode(code);
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : PRODUCTION_ORIGIN;
  const params = new URLSearchParams({
    game,
    room: normalized,
  });
  return `${origin}/games?${params.toString()}`;
}

export function parseArcadeUrlParams(search: string): {
  game: ArcadeGameId | null;
  room: string | null;
} {
  const params = new URLSearchParams(search);
  const rawGame = params.get('game')?.trim().toLowerCase();
  const game: ArcadeGameId | null =
    rawGame === 'chess' || rawGame === 'corridor' || rawGame === 'rally'
      ? rawGame
      : null;

  const rawRoom = params.get('room');
  const normalized = rawRoom ? normalizeRoomCode(rawRoom) : '';
  const room = isValidRoomCode(normalized) ? normalized : null;

  return { game, room };
}

export function isOnlineMessage<TPayload>(
  value: unknown,
): value is OnlineMessage<TPayload> {
  if (typeof value !== 'object' || value === null || !('type' in value)) {
    return false;
  }
  const candidate = value as { type?: unknown };
  switch (candidate.type) {
    case 'join':
    case 'welcome':
      return typeof (value as { name?: unknown }).name === 'string';
    case 'action':
      return 'payload' in value;
    case 'rematch':
      return typeof (value as { requester?: unknown }).requester === 'string';
    case 'resign':
    case 'leave':
      return (
        (value as { by?: unknown }).by === 'host' ||
        (value as { by?: unknown }).by === 'guest'
      );
    case 'reset':
      return true;
    case 'ping':
    case 'pong':
      return typeof (value as { sentAt?: unknown }).sentAt === 'number';
    default:
      return false;
  }
}

function generateClientId(): string {
  let rand = '';
  for (let i = 0; i < 10; i += 1) {
    rand += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `amdz_${rand}_${Date.now().toString(36).slice(-4)}`;
}

function encodeRemainingLength(length: number): Uint8Array {
  const out: number[] = [];
  let x = length;
  do {
    let encodedByte = x % 128;
    x = Math.floor(x / 128);
    if (x > 0) {
      encodedByte |= 128;
    }
    out.push(encodedByte);
  } while (x > 0);
  return new Uint8Array(out);
}

function decodeRemainingLength(
  buffer: Uint8Array,
  offset: number,
): { length: number; bytesUsed: number } | null {
  let multiplier = 1;
  let value = 0;
  let bytesUsed = 0;
  while (offset + bytesUsed < buffer.length && bytesUsed < 4) {
    const encodedByte = buffer[offset + bytesUsed];
    value += (encodedByte & 127) * multiplier;
    bytesUsed += 1;
    if ((encodedByte & 128) === 0) {
      return { length: value, bytesUsed };
    }
    multiplier *= 128;
  }
  return null;
}

function encodeUtf8Field(str: string): Uint8Array {
  const utf8 = textEncoder.encode(str);
  const out = new Uint8Array(2 + utf8.length);
  out[0] = (utf8.length >> 8) & 0xff;
  out[1] = utf8.length & 0xff;
  out.set(utf8, 2);
  return out;
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const chunk of chunks) {
    total += chunk.length;
  }
  const merged = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    merged.set(chunk, cursor);
    cursor += chunk.length;
  }
  return merged;
}

function buildMqttConnectPacket(clientId: string): Uint8Array {
  const protocolName = encodeUtf8Field('MQTT');
  const variableHeader = concatBytes(
    protocolName,
    new Uint8Array([
      0x04, // MQTT 3.1.1
      0x02, // Clean Session
      (MQTT_KEEPALIVE_SEC >> 8) & 0xff,
      MQTT_KEEPALIVE_SEC & 0xff,
    ]),
  );
  const payload = encodeUtf8Field(clientId);
  const remaining = encodeRemainingLength(variableHeader.length + payload.length);
  return concatBytes(new Uint8Array([0x10]), remaining, variableHeader, payload);
}

function buildMqttSubscribePacket(packetId: number, topic: string): Uint8Array {
  const header = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
  const topicField = encodeUtf8Field(topic);
  const qos = new Uint8Array([0x00]);
  const body = concatBytes(header, topicField, qos);
  const remaining = encodeRemainingLength(body.length);
  return concatBytes(new Uint8Array([0x82]), remaining, body);
}

function buildMqttPublishPacket(topic: string, payloadText: string): Uint8Array {
  const topicField = encodeUtf8Field(topic);
  const payload = textEncoder.encode(payloadText);
  const body = concatBytes(topicField, payload);
  const remaining = encodeRemainingLength(body.length);
  return concatBytes(new Uint8Array([0x30]), remaining, body);
}

const MQTT_PINGREQ_PACKET = new Uint8Array([0xc0, 0x00]);
const MQTT_DISCONNECT_PACKET = new Uint8Array([0xe0, 0x00]);

export class OnlineRoomSession<TPayload> {
  private ws: WebSocket | null = null;
  private bc: BroadcastChannel | null = null;
  private rxBuffer: Uint8Array = new Uint8Array(0);
  private brokerIndex = 0;
  private wssSubscribed = false;
  private connected = false;
  private destroyed = false;
  private transport: OnlineTransportLabel | null = null;

  private brokerTimer: number | null = null;
  private handshakeTimer: number | null = null;
  private joinRetryTimer: number | null = null;
  private mqttPingTimer: number | null = null;
  private appHeartbeatTimer: number | null = null;

  private clientId = generateClientId();
  private peerClientId: string | null = null;
  private seq = 0;
  private seenKeys: Set<string> = new Set();

  private role: OnlineRole;
  private localName: string;
  private topic = '';
  private callbacks: OnlineRoomCallbacks<TPayload>;
  private unloadHandler: (() => void) | null = null;

  constructor(
    role: OnlineRole,
    localName: string,
    callbacks: OnlineRoomCallbacks<TPayload>,
  ) {
    this.role = role;
    this.localName = localName.trim() || (role === 'host' ? 'Aflan' : 'Tamu');
    this.callbacks = callbacks;
  }

  private clearBrokerTimer(): void {
    if (this.brokerTimer !== null) {
      window.clearTimeout(this.brokerTimer);
      this.brokerTimer = null;
    }
  }

  private clearHandshakeTimers(): void {
    if (this.handshakeTimer !== null) {
      window.clearTimeout(this.handshakeTimer);
      this.handshakeTimer = null;
    }
    if (this.joinRetryTimer !== null) {
      window.clearInterval(this.joinRetryTimer);
      this.joinRetryTimer = null;
    }
  }

  private clearAllTimers(): void {
    this.clearBrokerTimer();
    this.clearHandshakeTimers();
    if (this.mqttPingTimer !== null) {
      window.clearInterval(this.mqttPingTimer);
      this.mqttPingTimer = null;
    }
    if (this.appHeartbeatTimer !== null) {
      window.clearInterval(this.appHeartbeatTimer);
      this.appHeartbeatTimer = null;
    }
  }

  private setTransport(next: OnlineTransportLabel | null): void {
    if (this.transport === next) return;
    this.transport = next;
    this.callbacks.onTransportChange?.(next);
  }

  private closeSocketOnly(): void {
    this.clearBrokerTimer();
    if (this.mqttPingTimer !== null) {
      window.clearInterval(this.mqttPingTimer);
      this.mqttPingTimer = null;
    }
    const socket = this.ws;
    this.ws = null;
    this.wssSubscribed = false;
    this.rxBuffer = new Uint8Array(0);
    if (!socket) return;
    socket.onopen = null;
    socket.onmessage = null;
    socket.onerror = null;
    socket.onclose = null;
    try {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(MQTT_DISCONNECT_PACKET);
      }
      socket.close();
    } catch {
      // Ignore teardown close errors
    }
  }

  private openBroadcastChannel(game: ArcadeGameId, normalizedCode: string): void {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const channel = new BroadcastChannel(`amdz-arcade-${game}-${normalizedCode}`);
      channel.onmessage = (event: MessageEvent<unknown>) => {
        if (this.destroyed) return;
        this.handleIncomingRaw(event.data, 'Local Tab');
      };
      this.bc = channel;
    } catch {
      this.bc = null;
    }
  }

  private connectBroker(index: number): void {
    if (this.destroyed) return;
    this.closeSocketOnly();
    this.brokerIndex = index;

    const url = MQTT_BROKERS[index];
    if (!url) {
      if (!this.connected) {
        this.clearHandshakeTimers();
        this.callbacks.onStatusChange(
          'error',
          'Relay online (WSS) tidak dapat dijangkau. Cek koneksi internet atau beralih ke Duel Lokal.',
        );
      }
      return;
    }

    let socket: WebSocket;
    try {
      socket = new WebSocket(url, 'mqtt');
    } catch {
      this.connectBroker(index + 1);
      return;
    }

    socket.binaryType = 'arraybuffer';
    this.ws = socket;

    this.brokerTimer = window.setTimeout(() => {
      if (this.destroyed || this.ws !== socket || this.wssSubscribed) return;
      this.connectBroker(index + 1);
    }, BROKER_CONNECT_TIMEOUT_MS);

    socket.onopen = () => {
      if (this.destroyed || this.ws !== socket) return;
      try {
        socket.send(buildMqttConnectPacket(this.clientId));
      } catch {
        this.connectBroker(index + 1);
      }
    };

    socket.onmessage = (event: MessageEvent<ArrayBuffer | Blob | string>) => {
      if (this.destroyed || this.ws !== socket) return;
      if (event.data instanceof ArrayBuffer) {
        this.consumeMqttBytes(new Uint8Array(event.data));
      } else if (event.data instanceof Blob) {
        void event.data.arrayBuffer().then((buf) => {
          if (!this.destroyed && this.ws === socket) {
            this.consumeMqttBytes(new Uint8Array(buf));
          }
        });
      }
    };

    socket.onerror = () => {
      if (this.destroyed || this.ws !== socket) return;
      if (!this.wssSubscribed) {
        this.connectBroker(index + 1);
      }
    };

    socket.onclose = () => {
      if (this.destroyed || this.ws !== socket) return;
      if (!this.wssSubscribed) {
        this.connectBroker(index + 1);
        return;
      }
      this.wssSubscribed = false;
      if (this.mqttPingTimer !== null) {
        window.clearInterval(this.mqttPingTimer);
        this.mqttPingTimer = null;
      }
      if (this.connected && this.transport === 'WSS Live') {
        this.connected = false;
        this.clearAllTimers();
        this.callbacks.onPingUpdate(null);
        this.callbacks.onStatusChange(
          'disconnected',
          'Koneksi relay WSS terputus. Klik Coba Lagi atau beralih ke Duel Lokal.',
        );
      }
    };
  }

  private consumeMqttBytes(incoming: Uint8Array): void {
    this.rxBuffer =
      this.rxBuffer.length === 0 ? incoming : concatBytes(this.rxBuffer, incoming);

    while (this.rxBuffer.length >= 2) {
      const firstByte = this.rxBuffer[0];
      const rem = decodeRemainingLength(this.rxBuffer, 1);
      if (!rem) return;

      const packetTotalLength = 1 + rem.bytesUsed + rem.length;
      if (this.rxBuffer.length < packetTotalLength) return;

      const bodyStart = 1 + rem.bytesUsed;
      const body = this.rxBuffer.subarray(bodyStart, packetTotalLength);
      this.rxBuffer = this.rxBuffer.subarray(packetTotalLength);

      const packetType = firstByte & 0xf0;

      if (packetType === 0x20) {
        // CONNACK
        if (body.length >= 2 && body[1] === 0x00) {
          this.ws?.send(buildMqttSubscribePacket(1, this.topic));
        } else {
          this.connectBroker(this.brokerIndex + 1);
          return;
        }
      } else if (packetType === 0x90) {
        // SUBACK
        this.handleWssSubscribed();
      } else if (packetType === 0x30) {
        // PUBLISH
        if (body.length < 2) continue;
        const topicLen = (body[0] << 8) | body[1];
        const qos = (firstByte >> 1) & 0x03;
        const payloadOffset = 2 + topicLen + (qos > 0 ? 2 : 0);
        if (payloadOffset > body.length) continue;

        const payloadText = textDecoder.decode(body.subarray(payloadOffset));
        try {
          const parsed: unknown = JSON.parse(payloadText);
          this.handleIncomingRaw(parsed, 'WSS Live');
        } catch {
          // Ignore malformed relay traffic
        }
      }
      // 0xD0 PINGRESP requires no action
    }
  }

  private handleWssSubscribed(): void {
    if (this.destroyed || this.wssSubscribed) return;
    this.wssSubscribed = true;
    this.clearBrokerTimer();
    this.setTransport(this.connected && this.transport === 'Local Tab' ? 'Local Tab' : 'WSS Live');

    if (this.mqttPingTimer !== null) {
      window.clearInterval(this.mqttPingTimer);
    }
    this.mqttPingTimer = window.setInterval(() => {
      if (this.destroyed || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      try {
        this.ws.send(MQTT_PINGREQ_PACKET);
      } catch {
        // Handled by socket onclose
      }
    }, MQTT_PING_INTERVAL_MS);

    if (this.role === 'host') {
      if (!this.connected) {
        this.callbacks.onStatusChange('waiting', null);
      }
    } else if (!this.connected) {
      this.sendRaw({ type: 'join', name: this.localName });
    }
  }

  private startAppHeartbeat(): void {
    if (this.appHeartbeatTimer !== null) {
      window.clearInterval(this.appHeartbeatTimer);
    }
    // Send initial ping quickly so latency shows immediately
    this.sendRaw({ type: 'ping', sentAt: Date.now() });
    this.appHeartbeatTimer = window.setInterval(() => {
      if (!this.destroyed && this.connected) {
        this.sendRaw({ type: 'ping', sentAt: Date.now() });
      }
    }, APP_HEARTBEAT_INTERVAL_MS);
  }

  private handleIncomingRaw(raw: unknown, via: OnlineTransportLabel): void {
    if (this.destroyed || typeof raw !== 'object' || raw === null) return;
    const candidate = raw as Partial<WireEnvelope<TPayload>>;
    if (
      typeof candidate.sid !== 'string' ||
      typeof candidate.seq !== 'number' ||
      !isOnlineMessage<TPayload>(candidate.msg)
    ) {
      return;
    }

    // Ignore own echo
    if (candidate.sid === this.clientId) return;

    // Deduplicate dual WSS + BroadcastChannel delivery
    const dedupKey = `${candidate.sid}:${candidate.seq}`;
    if (this.seenKeys.has(dedupKey)) return;
    this.seenKeys.add(dedupKey);
    if (this.seenKeys.size > MAX_SEEN_KEYS) {
      const oldest = this.seenKeys.values().next().value;
      if (oldest) this.seenKeys.delete(oldest);
    }

    const msg = candidate.msg;

    if (msg.type === 'ping') {
      if (this.connected && this.peerClientId === candidate.sid) {
        this.sendRaw({ type: 'pong', sentAt: msg.sentAt });
      }
      return;
    }

    if (msg.type === 'pong') {
      if (this.connected && this.peerClientId === candidate.sid) {
        const rtt = Math.max(1, Math.min(999, Date.now() - msg.sentAt));
        this.callbacks.onPingUpdate(rtt);
      }
      return;
    }

    if (msg.type === 'join' && this.role === 'host') {
      if (this.connected && this.peerClientId && this.peerClientId !== candidate.sid) {
        return;
      }
      this.peerClientId = candidate.sid;
      this.callbacks.onOpponentName(msg.name.trim() || 'Tamu');
      this.setTransport(via);
      this.sendRaw({ type: 'welcome', name: this.localName });
      if (!this.connected) {
        this.connected = true;
        this.callbacks.onStatusChange('connected', null);
        this.startAppHeartbeat();
      }
      return;
    }

    if (msg.type === 'welcome' && this.role === 'guest') {
      this.clearHandshakeTimers();
      this.peerClientId = candidate.sid;
      this.callbacks.onOpponentName(msg.name.trim() || 'Host');
      this.setTransport(via);
      if (!this.connected) {
        this.connected = true;
        this.callbacks.onStatusChange('connected', null);
        this.startAppHeartbeat();
      }
      return;
    }

    if (!this.connected || (this.peerClientId && candidate.sid !== this.peerClientId)) {
      return;
    }

    if (msg.type === 'leave') {
      this.connected = false;
      this.clearAllTimers();
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange(
        'disconnected',
        'Lawan keluar dari room. Anda bisa membuat room baru atau beralih ke Duel Lokal.',
      );
      return;
    }

    this.callbacks.onMessage(msg);
  }

  private bindUnload(): void {
    if (typeof window === 'undefined' || this.unloadHandler) return;
    this.unloadHandler = () => {
      if (this.connected) {
        this.sendRaw({ type: 'leave', by: this.role });
      }
    };
    window.addEventListener('beforeunload', this.unloadHandler);
  }

  private unbindUnload(): void {
    if (typeof window !== 'undefined' && this.unloadHandler) {
      window.removeEventListener('beforeunload', this.unloadHandler);
      this.unloadHandler = null;
    }
  }

  private sendRaw(message: OnlineMessage<TPayload>): boolean {
    if (this.destroyed) return false;
    this.seq += 1;
    const envelope: WireEnvelope<TPayload> = {
      sid: this.clientId,
      seq: this.seq,
      msg: message,
    };

    let delivered = false;

    if (this.bc) {
      try {
        this.bc.postMessage(envelope);
        delivered = true;
      } catch {
        // Ignore closed BroadcastChannel errors
      }
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.wssSubscribed) {
      try {
        const packet = buildMqttPublishPacket(this.topic, JSON.stringify(envelope));
        this.ws.send(packet);
        delivered = true;
      } catch {
        // Ignore transient send errors
      }
    }

    return delivered;
  }

  public startHost(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    const normalized = normalizeRoomCode(code);
    this.topic = `amdz/arcade/v1/${game}/${normalized}`;
    this.callbacks.onStatusChange('creating', null);
    this.bindUnload();
    this.openBroadcastChannel(game, normalized);
    this.connectBroker(0);
  }

  public startGuest(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    const normalized = normalizeRoomCode(code);
    this.topic = `amdz/arcade/v1/${game}/${normalized}`;
    this.callbacks.onStatusChange('connecting', null);
    this.bindUnload();
    this.openBroadcastChannel(game, normalized);

    // Send immediate join on BroadcastChannel for instant same-device 2-tab pairing
    this.sendRaw({ type: 'join', name: this.localName });

    this.connectBroker(0);

    this.joinRetryTimer = window.setInterval(() => {
      if (this.destroyed || this.connected) {
        this.clearHandshakeTimers();
        return;
      }
      this.sendRaw({ type: 'join', name: this.localName });
    }, GUEST_JOIN_RETRY_MS);

    this.handshakeTimer = window.setTimeout(() => {
      if (this.destroyed || this.connected) return;
      this.clearHandshakeTimers();
      this.callbacks.onStatusChange(
        'error',
        `Room ${normalized} belum merespons (12 detik). Pastikan Host sudah membuka room di game yang sama.`,
      );
      this.destroy(true);
    }, GUEST_HANDSHAKE_TIMEOUT_MS);
  }

  public send(message: OnlineMessage<TPayload>): boolean {
    if (this.destroyed || !this.connected) {
      return false;
    }
    return this.sendRaw(message);
  }

  public destroy(preserveStatus = false): void {
    if (this.destroyed) return;
    if (this.connected) {
      this.sendRaw({ type: 'leave', by: this.role });
    }
    this.destroyed = true;
    this.connected = false;
    this.unbindUnload();
    this.clearAllTimers();
    this.closeSocketOnly();

    if (this.bc) {
      try {
        this.bc.close();
      } catch {
        // Ignore teardown errors
      }
      this.bc = null;
    }

    if (!preserveStatus) {
      this.setTransport(null);
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange('idle', null);
    }
  }
}
