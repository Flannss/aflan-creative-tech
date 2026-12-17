import mqtt, { type MqttClient } from 'mqtt';

export type ArcadeGameId = 'chess' | 'quadra' | 'rally';
export type OnlineRole = 'host' | 'guest';
export type OnlineConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export interface OnlineRelayInfo {
  activeBrokers: number;
  totalBrokers: number;
  hasPort443: boolean;
  localTabActive: boolean;
  label: string;
}

export type OnlineMessage<TPayload = unknown> =
  | { type: 'host-ready'; name: string }
  | { type: 'join'; name: string }
  | { type: 'welcome'; name: string; side: OnlineRole; snapshot?: unknown }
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
  msgId: string;
  msg: OnlineMessage<TPayload>;
}

export interface OnlineRoomCallbacks<TPayload> {
  onStatusChange: (status: OnlineConnectionStatus, errorMessage?: string | null) => void;
  onOpponentName: (name: string) => void;
  onPingUpdate: (ms: number | null) => void;
  onRelayInfo?: (info: OnlineRelayInfo) => void;
  onMessage: (message: OnlineMessage<TPayload>) => void;
  getHostSnapshot?: () => unknown;
}

interface BrokerSpec {
  id: 'eclipse' | 'emqx' | 'hivemq';
  url: string;
  isPort443: boolean;
}

const MQTT_BROKERS: readonly BrokerSpec[] = [
  {
    id: 'eclipse',
    url: 'wss://mqtt.eclipseprojects.io:443/mqtt',
    isPort443: true,
  },
  {
    id: 'emqx',
    url: 'wss://broker.emqx.io:8084/mqtt',
    isPort443: false,
  },
  {
    id: 'hivemq',
    url: 'wss://broker.hivemq.com:8884/mqtt',
    isPort443: false,
  },
] as const;

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PRODUCTION_ORIGIN = 'https://aflandossier.vercel.app';
const HOST_READY_INTERVAL_MS = 1_500;
const GUEST_JOIN_RETRY_MS = 1_200;
const GUEST_HANDSHAKE_TIMEOUT_MS = 18_000;
const BROKER_BOOTSTRAP_TIMEOUT_MS = 11_000;
const APP_HEARTBEAT_INTERVAL_MS = 4_000;
const MAX_SEEN_IDS = 600;

export function generateRoomCode(): string {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    suffix += CODE_ALPHABET[idx];
  }
  return `AMDZ-${suffix}`;
}

export function extractRoomFromInput(raw: string): {
  code: string;
  game: ArcadeGameId | null;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { code: '', game: null };

  // Handle full pasted invite URLs or query fragments (e.g. https://.../games?game=chess&room=AMDZ-7429)
  if (trimmed.includes('room=') || trimmed.includes('://') || trimmed.includes('?')) {
    try {
      const parsedUrl = trimmed.includes('://')
        ? new URL(trimmed)
        : new URL(trimmed.startsWith('?') ? `https://local.invalid/${trimmed}` : `https://local.invalid/?${trimmed}`);
      const roomParam = parsedUrl.searchParams.get('room');
      const rawGame = parsedUrl.searchParams.get('game')?.trim().toLowerCase();
      const game: ArcadeGameId | null =
        rawGame === 'chess' || rawGame === 'quadra' || rawGame === 'rally'
          ? rawGame
          : rawGame === 'corridor'
            ? 'quadra'
            : null;
      if (roomParam) {
        return { code: normalizeRoomCode(roomParam), game };
      }
    } catch {
      const match = trimmed.match(/room=([a-zA-Z0-9-]+)/i);
      if (match?.[1]) {
        return { code: normalizeRoomCode(match[1]), game: null };
      }
    }
  }

  return { code: normalizeRoomCode(trimmed), game: null };
}

export function normalizeRoomCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Support pasted URLs directly inside normalizeRoomCode
  if (trimmed.includes('room=') || trimmed.includes('://')) {
    const match = trimmed.match(/room=([a-zA-Z0-9-]+)/i);
    if (match?.[1]) {
      return normalizeRoomCode(match[1]);
    }
  }

  const cleaned = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');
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
    rawGame === 'chess' || rawGame === 'quadra' || rawGame === 'rally'
      ? rawGame
      : rawGame === 'corridor'
        ? 'quadra'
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
    case 'host-ready':
    case 'join':
      return typeof (value as { name?: unknown }).name === 'string';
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
  for (let i = 0; i < 8; i += 1) {
    rand += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `amdz_${rand}_${Date.now().toString(36).slice(-4)}`;
}

interface ManagedBroker {
  spec: BrokerSpec;
  client: MqttClient;
  subscribed: boolean;
}

export class OnlineRoomSession<TPayload> {
  private brokers: ManagedBroker[] = [];
  private bc: BroadcastChannel | null = null;
  private localTabPaired = false;
  private connected = false;
  private destroyed = false;

  private bootstrapTimer: number | null = null;
  private hostReadyTimer: number | null = null;
  private joinRetryTimer: number | null = null;
  private handshakeTimer: number | null = null;
  private appHeartbeatTimer: number | null = null;

  private clientId = generateClientId();
  private peerClientId: string | null = null;
  private seq = 0;
  private seenMsgIds: Set<string> = new Set();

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

  private getActiveBrokerCount(): number {
    let count = 0;
    for (const b of this.brokers) {
      if (b.subscribed && b.client.connected) count += 1;
    }
    return count;
  }

  private emitRelayInfo(): void {
    if (this.destroyed) return;
    const activeBrokers = this.getActiveBrokerCount();
    const totalBrokers = MQTT_BROKERS.length;
    const hasPort443 = this.brokers.some(
      (b) => b.spec.isPort443 && b.subscribed && b.client.connected,
    );

    let label = `Menghubungkan Relay (0/${totalBrokers})`;
    if (activeBrokers > 0) {
      label = hasPort443
        ? `Relay Aktif: ${activeBrokers}/${totalBrokers} · Port 443`
        : `Relay Aktif: ${activeBrokers}/${totalBrokers}`;
    } else if (this.localTabPaired) {
      label = 'Local Tab';
    }

    this.callbacks.onRelayInfo?.({
      activeBrokers,
      totalBrokers,
      hasPort443,
      localTabActive: this.localTabPaired,
      label,
    });
  }

  private clearTimer(ref: number | null, isInterval = false): null {
    if (ref !== null) {
      if (isInterval) window.clearInterval(ref);
      else window.clearTimeout(ref);
    }
    return null;
  }

  private clearAllTimers(): void {
    this.bootstrapTimer = this.clearTimer(this.bootstrapTimer);
    this.hostReadyTimer = this.clearTimer(this.hostReadyTimer, true);
    this.joinRetryTimer = this.clearTimer(this.joinRetryTimer, true);
    this.handshakeTimer = this.clearTimer(this.handshakeTimer);
    this.appHeartbeatTimer = this.clearTimer(this.appHeartbeatTimer, true);
  }

  private openBroadcastChannel(game: ArcadeGameId, normalizedCode: string): void {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const channel = new BroadcastChannel(`amdz-arcade-${game}-${normalizedCode}`);
      channel.onmessage = (event: MessageEvent<unknown>) => {
        if (this.destroyed) return;
        this.handleIncomingRaw(event.data, true);
      };
      this.bc = channel;
    } catch {
      this.bc = null;
    }
  }

  private connectAllBrokers(): void {
    for (const spec of MQTT_BROKERS) {
      let client: MqttClient;
      try {
        client = mqtt.connect(spec.url, {
          clientId: `${this.clientId}_${spec.id}`,
          protocolVersion: 4,
          clean: true,
          keepalive: 25,
          connectTimeout: 8_000,
          reconnectPeriod: 4_000,
        });
      } catch {
        continue;
      }

      const managed: ManagedBroker = { spec, client, subscribed: false };
      this.brokers.push(managed);

      client.on('connect', () => {
        if (this.destroyed) {
          client.end(true);
          return;
        }
        client.subscribe(this.topic, { qos: 0 }, (err) => {
          if (this.destroyed || err) return;
          managed.subscribed = true;
          this.bootstrapTimer = this.clearTimer(this.bootstrapTimer);
          this.emitRelayInfo();
          this.onBrokerSubscribed(managed);
        });
      });

      client.on('message', (_topic, payload) => {
        if (this.destroyed) return;
        try {
          const text = payload.toString('utf8');
          const parsed: unknown = JSON.parse(text);
          this.handleIncomingRaw(parsed, false);
        } catch {
          // Ignore malformed relay payloads
        }
      });

      client.on('close', () => {
        if (this.destroyed) return;
        if (managed.subscribed) {
          managed.subscribed = false;
          this.emitRelayInfo();
        }
      });

      client.on('offline', () => {
        if (this.destroyed) return;
        if (managed.subscribed) {
          managed.subscribed = false;
          this.emitRelayInfo();
        }
      });

      client.on('error', () => {
        // Silence noisy individual broker errors; parallel fan-out handles failover
      });
    }

    this.emitRelayInfo();

    this.bootstrapTimer = window.setTimeout(() => {
      if (this.destroyed || this.connected || this.getActiveBrokerCount() > 0) return;
      this.clearAllTimers();
      this.callbacks.onStatusChange(
        'error',
        'Tidak ada relay WSS yang dapat dijangkau dari jaringan ini. Coba lagi atau beralih ke Duel Lokal.',
      );
    }, BROKER_BOOTSTRAP_TIMEOUT_MS);
  }

  private onBrokerSubscribed(managed: ManagedBroker): void {
    if (this.destroyed) return;

    if (this.role === 'host') {
      if (!this.connected) {
        this.callbacks.onStatusChange('waiting', null);
        this.sendToSingleBroker(managed, { type: 'host-ready', name: this.localName });
        if (this.hostReadyTimer === null) {
          this.hostReadyTimer = window.setInterval(() => {
            if (this.destroyed || this.connected) {
              this.hostReadyTimer = this.clearTimer(this.hostReadyTimer, true);
              return;
            }
            this.sendRaw({ type: 'host-ready', name: this.localName });
          }, HOST_READY_INTERVAL_MS);
        }
      }
    } else if (!this.connected) {
      // Guest immediately announces join on every newly subscribed broker
      this.sendToSingleBroker(managed, { type: 'join', name: this.localName });
    }
  }

  private startAppHeartbeat(): void {
    this.appHeartbeatTimer = this.clearTimer(this.appHeartbeatTimer, true);
    this.sendRaw({ type: 'ping', sentAt: Date.now() });
    this.appHeartbeatTimer = window.setInterval(() => {
      if (!this.destroyed && this.connected) {
        this.sendRaw({ type: 'ping', sentAt: Date.now() });
      }
    }, APP_HEARTBEAT_INTERVAL_MS);
  }

  private handleIncomingRaw(raw: unknown, fromLocalTab: boolean): void {
    if (this.destroyed || typeof raw !== 'object' || raw === null) return;
    const candidate = raw as Partial<WireEnvelope<TPayload>>;
    if (
      typeof candidate.sid !== 'string' ||
      typeof candidate.seq !== 'number' ||
      !isOnlineMessage<TPayload>(candidate.msg)
    ) {
      return;
    }

    if (candidate.sid === this.clientId) return;

    const dedupKey =
      typeof candidate.msgId === 'string' && candidate.msgId.length > 0
        ? candidate.msgId
        : `${candidate.sid}:${candidate.seq}`;

    if (this.seenMsgIds.has(dedupKey)) return;
    this.seenMsgIds.add(dedupKey);
    if (this.seenMsgIds.size > MAX_SEEN_IDS) {
      const oldest = this.seenMsgIds.values().next().value;
      if (oldest) this.seenMsgIds.delete(oldest);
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

    // Guest hears host-ready pulse while connecting -> immediately send join!
    if (msg.type === 'host-ready' && this.role === 'guest' && !this.connected) {
      this.callbacks.onOpponentName(msg.name.trim() || 'Host');
      this.sendRaw({ type: 'join', name: this.localName });
      return;
    }

    // Idempotent Host handshake: always reply welcome on join from current or new peer
    if (msg.type === 'join' && this.role === 'host') {
      if (this.connected && this.peerClientId && this.peerClientId !== candidate.sid) {
        return;
      }
      this.peerClientId = candidate.sid;
      if (fromLocalTab) this.localTabPaired = true;
      this.callbacks.onOpponentName(msg.name.trim() || 'Tamu');
      this.hostReadyTimer = this.clearTimer(this.hostReadyTimer, true);
      this.bootstrapTimer = this.clearTimer(this.bootstrapTimer);

      const snapshot = this.callbacks.getHostSnapshot?.();
      this.sendRaw({
        type: 'welcome',
        name: this.localName,
        side: 'guest',
        ...(snapshot !== undefined ? { snapshot } : {}),
      });

      if (!this.connected) {
        this.connected = true;
        this.emitRelayInfo();
        this.callbacks.onStatusChange('connected', null);
        this.startAppHeartbeat();
      }
      return;
    }

    // Idempotent Guest handshake: accept welcome cleanly without double-resetting
    if (msg.type === 'welcome' && this.role === 'guest') {
      this.joinRetryTimer = this.clearTimer(this.joinRetryTimer, true);
      this.handshakeTimer = this.clearTimer(this.handshakeTimer);
      this.bootstrapTimer = this.clearTimer(this.bootstrapTimer);
      this.peerClientId = candidate.sid;
      if (fromLocalTab) this.localTabPaired = true;
      this.callbacks.onOpponentName(msg.name.trim() || 'Host');

      if (!this.connected) {
        this.connected = true;
        this.emitRelayInfo();
        this.callbacks.onStatusChange('connected', null);
        this.startAppHeartbeat();
        this.callbacks.onMessage(msg);
      }
      return;
    }

    if (!this.connected || (this.peerClientId && candidate.sid !== this.peerClientId)) {
      return;
    }

    if (msg.type === 'leave') {
      this.connected = false;
      this.peerClientId = null;
      this.appHeartbeatTimer = this.clearTimer(this.appHeartbeatTimer, true);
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

  private nextEnvelope(message: OnlineMessage<TPayload>): WireEnvelope<TPayload> {
    this.seq += 1;
    return {
      sid: this.clientId,
      seq: this.seq,
      msgId: `${this.clientId}:${this.seq}`,
      msg: message,
    };
  }

  private sendToSingleBroker(
    managed: ManagedBroker,
    message: OnlineMessage<TPayload>,
  ): void {
    if (this.destroyed || !managed.subscribed || !managed.client.connected) return;
    const envelope = this.nextEnvelope(message);
    try {
      managed.client.publish(this.topic, JSON.stringify(envelope), { qos: 0 });
    } catch {
      // Ignore transient publish failure
    }
  }

  private sendRaw(message: OnlineMessage<TPayload>): boolean {
    if (this.destroyed) return false;
    const envelope = this.nextEnvelope(message);
    const serialized = JSON.stringify(envelope);
    let delivered = false;

    if (this.bc) {
      try {
        this.bc.postMessage(envelope);
        delivered = true;
      } catch {
        // Ignore closed BroadcastChannel
      }
    }

    for (const managed of this.brokers) {
      if (managed.subscribed && managed.client.connected) {
        try {
          managed.client.publish(this.topic, serialized, { qos: 0 });
          delivered = true;
        } catch {
          // Fan-out continues across remaining healthy brokers
        }
      }
    }

    return delivered;
  }

  public startHost(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    const normalized = normalizeRoomCode(code);
    this.topic = `amdz/arcade/v2/${game}/${normalized}`;
    this.callbacks.onStatusChange('creating', null);
    this.bindUnload();
    this.openBroadcastChannel(game, normalized);
    this.connectAllBrokers();
  }

  public startGuest(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    const normalized = normalizeRoomCode(code);
    this.topic = `amdz/arcade/v2/${game}/${normalized}`;
    this.callbacks.onStatusChange('connecting', null);
    this.bindUnload();
    this.openBroadcastChannel(game, normalized);

    // Immediate join for same-device 2-tab BroadcastChannel pairing
    this.sendRaw({ type: 'join', name: this.localName });

    this.connectAllBrokers();

    this.joinRetryTimer = window.setInterval(() => {
      if (this.destroyed || this.connected) {
        this.joinRetryTimer = this.clearTimer(this.joinRetryTimer, true);
        return;
      }
      this.sendRaw({ type: 'join', name: this.localName });
    }, GUEST_JOIN_RETRY_MS);

    this.handshakeTimer = window.setTimeout(() => {
      if (this.destroyed || this.connected) return;
      this.clearAllTimers();
      const activeCount = this.getActiveBrokerCount();
      const detail =
        activeCount === 0
          ? 'Relay WSS tidak terjangkau dari jaringan ini. Coba ganti koneksi atau main Duel Lokal.'
          : `Room ${normalized} belum merespons (18 detik). Pastikan Host sudah menekan Buat Room di game yang sama.`;
      this.callbacks.onStatusChange('error', detail);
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

    for (const managed of this.brokers) {
      managed.subscribed = false;
      try {
        managed.client.removeAllListeners();
        managed.client.end(true);
      } catch {
        // Ignore teardown errors
      }
    }
    this.brokers = [];

    if (this.bc) {
      try {
        this.bc.close();
      } catch {
        // Ignore teardown errors
      }
      this.bc = null;
    }

    if (!preserveStatus) {
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange('idle', null);
    }
  }
}
