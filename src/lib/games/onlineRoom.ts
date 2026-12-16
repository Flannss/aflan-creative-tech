import Peer, { type DataConnection } from 'peerjs';

export type ArcadeGameId = 'chess' | 'corridor' | 'rally';
export type OnlineRole = 'host' | 'guest';
export type OnlineConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export type OnlineMessage<TPayload = unknown> =
  | { type: 'hello'; name: string; role: OnlineRole }
  | { type: 'action'; payload: TPayload }
  | { type: 'rematch'; requester: string }
  | { type: 'resign'; by: OnlineRole }
  | { type: 'reset' }
  | { type: 'ping'; sentAt: number }
  | { type: 'pong'; sentAt: number };

export interface OnlineRoomCallbacks<TPayload> {
  onStatusChange: (status: OnlineConnectionStatus, errorMessage?: string | null) => void;
  onOpponentName: (name: string) => void;
  onPingUpdate: (ms: number | null) => void;
  onMessage: (message: OnlineMessage<TPayload>) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CONNECT_TIMEOUT_MS = 12_000;
const HEARTBEAT_INTERVAL_MS = 4_000;
const PRODUCTION_ORIGIN = 'https://aflandossier.vercel.app';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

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

export function buildPeerId(game: ArcadeGameId, code: string): string {
  const compact = normalizeRoomCode(code).toLowerCase().replace(/[^a-z0-9]/g, '');
  return `aflan-${game}-${compact}`;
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
    case 'hello':
      return (
        typeof (value as { name?: unknown }).name === 'string' &&
        ((value as { role?: unknown }).role === 'host' ||
          (value as { role?: unknown }).role === 'guest')
      );
    case 'action':
      return 'payload' in value;
    case 'rematch':
      return typeof (value as { requester?: unknown }).requester === 'string';
    case 'resign':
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

export class OnlineRoomSession<TPayload> {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private connectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private destroyed = false;
  private role: OnlineRole;
  private localName: string;
  private callbacks: OnlineRoomCallbacks<TPayload>;

  constructor(
    role: OnlineRole,
    localName: string,
    callbacks: OnlineRoomCallbacks<TPayload>,
  ) {
    this.role = role;
    this.localName = localName.trim() || (role === 'host' ? 'Aflan' : 'Tamu');
    this.callbacks = callbacks;
  }

  private clearTimers(): void {
    if (this.connectTimer !== null) {
      window.clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private bindConnection(connection: DataConnection): void {
    this.conn = connection;

    connection.on('open', () => {
      if (this.destroyed) return;
      if (this.connectTimer !== null) {
        window.clearTimeout(this.connectTimer);
        this.connectTimer = null;
      }
      this.callbacks.onStatusChange('connected', null);
      this.send({ type: 'hello', name: this.localName, role: this.role });

      if (this.heartbeatTimer !== null) {
        window.clearInterval(this.heartbeatTimer);
      }
      this.heartbeatTimer = window.setInterval(() => {
        if (!this.destroyed && this.conn?.open) {
          this.send({ type: 'ping', sentAt: Date.now() });
        }
      }, HEARTBEAT_INTERVAL_MS);
    });

    connection.on('data', (rawData: unknown) => {
      if (this.destroyed || !isOnlineMessage<TPayload>(rawData)) return;

      if (rawData.type === 'ping') {
        this.send({ type: 'pong', sentAt: rawData.sentAt });
        return;
      }

      if (rawData.type === 'pong') {
        const rtt = Math.max(1, Math.min(999, Date.now() - rawData.sentAt));
        this.callbacks.onPingUpdate(rtt);
        return;
      }

      if (rawData.type === 'hello') {
        this.callbacks.onOpponentName(rawData.name.trim() || 'Lawan');
      }

      this.callbacks.onMessage(rawData);
    });

    connection.on('close', () => {
      if (this.destroyed) return;
      this.clearTimers();
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange(
        'disconnected',
        'Koneksi lawan terputus. Anda bisa tanding ulang atau beralih ke Duel Lokal.',
      );
    });

    connection.on('error', () => {
      if (this.destroyed) return;
      this.clearTimers();
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange(
        'error',
        'Saluran P2P terganggu oleh jaringan/firewall. Coba lagi atau beralih ke Duel Lokal.',
      );
    });
  }

  public startHost(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    this.callbacks.onStatusChange('creating', null);

    const peerId = buildPeerId(game, code);
    const peer = new Peer(peerId, {
      config: { iceServers: ICE_SERVERS },
      debug: 0,
    });
    this.peer = peer;

    this.connectTimer = window.setTimeout(() => {
      if (this.destroyed) return;
      if (!peer.open) {
        this.callbacks.onStatusChange(
          'error',
          'Server sinyal WebRTC tidak merespons dalam 12 detik. Jaringan mungkin membatasi P2P.',
        );
        this.destroy(true);
      }
    }, CONNECT_TIMEOUT_MS);

    peer.on('open', () => {
      if (this.destroyed) return;
      if (this.connectTimer !== null) {
        window.clearTimeout(this.connectTimer);
        this.connectTimer = null;
      }
      this.callbacks.onStatusChange('waiting', null);
    });

    peer.on('connection', (incoming: DataConnection) => {
      if (this.destroyed) {
        incoming.close();
        return;
      }
      if (this.conn?.open) {
        incoming.close();
        return;
      }
      this.bindConnection(incoming);
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      this.clearTimers();
      const friendly =
        err.type === 'unavailable-id'
          ? 'Kode room sedang dipakai. Klik Buat Room lagi untuk kode baru.'
          : err.type === 'network' || err.type === 'server-error'
            ? 'Gagal terhubung ke server sinyal P2P. Cek koneksi atau beralih ke Duel Lokal.'
            : 'Koneksi P2P terhambat firewall/NAT. Silakan beralih ke Duel Lokal atau VS AI.';
      this.callbacks.onStatusChange('error', friendly);
    });
  }

  public startGuest(game: ArcadeGameId, code: string): void {
    if (this.destroyed) return;
    this.callbacks.onStatusChange('connecting', null);

    const targetPeerId = buildPeerId(game, code);
    const peer = new Peer({
      config: { iceServers: ICE_SERVERS },
      debug: 0,
    });
    this.peer = peer;

    this.connectTimer = window.setTimeout(() => {
      if (this.destroyed) return;
      if (!this.conn?.open) {
        this.callbacks.onStatusChange(
          'error',
          'Waktu koneksi habis (12 detik). Pastikan kode room benar dan tidak diblokir firewall.',
        );
        this.destroy(true);
      }
    }, CONNECT_TIMEOUT_MS);

    peer.on('open', () => {
      if (this.destroyed) return;
      const connection = peer.connect(targetPeerId, { reliable: true });
      this.bindConnection(connection);
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      this.clearTimers();
      const friendly =
        err.type === 'peer-unavailable'
          ? `Room ${code} tidak ditemukan atau Host sudah menutup sesi.`
          : 'Koneksi WebRTC gagal menembus jaringan/firewall. Coba lagi atau beralih ke Duel Lokal.';
      this.callbacks.onStatusChange('error', friendly);
    });
  }

  public send(message: OnlineMessage<TPayload>): boolean {
    if (this.destroyed || !this.conn || !this.conn.open) {
      return false;
    }
    try {
      this.conn.send(message);
      return true;
    } catch {
      return false;
    }
  }

  public destroy(preserveStatus = false): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTimers();

    try {
      this.conn?.close();
    } catch {
      // Ignore close errors during teardown
    }
    this.conn = null;

    try {
      this.peer?.destroy();
    } catch {
      // Ignore destroy errors during teardown
    }
    this.peer = null;

    if (!preserveStatus) {
      this.callbacks.onPingUpdate(null);
      this.callbacks.onStatusChange('idle', null);
    }
  }
}
