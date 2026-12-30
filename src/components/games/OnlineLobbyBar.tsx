import { useEffect, useState } from 'react';
import {
  Check,
  Link2,
  Loader2,
  LogOut,
  Radio,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { OnlineRoomController } from '@/hooks/useOnlineRoom';
import { useToast } from '@/hooks/useToast';
import { extractRoomFromInput, isValidRoomCode } from '@/lib/games/onlineRoom';
import { copyTextSafely } from '@/utils/clipboard';

interface OnlineLobbyBarProps<TPayload> {
  room: OnlineRoomController<TPayload>;
  localName: string;
  onLocalNameChange: (name: string) => void;
  initialRoomCode?: string | null;
  onEnsureOnlineMode?: () => void;
  onFallbackLocal: () => void;
  onFallbackAI: () => void;
}

/**
 * Form-free Online 1v1 Lobby Bar (Zero nested `<form>` hazards):
 * - Supports 4-char codes (`7429`), full codes (`AMDZ-7429`), or full pasted invite URLs.
 * - Guarantees `onEnsureOnlineMode` runs before every Create/Join action so AI can never fire.
 */
export function OnlineLobbyBar<TPayload>({
  room,
  localName,
  onLocalNameChange,
  initialRoomCode,
  onEnsureOnlineMode,
  onFallbackLocal,
  onFallbackAI,
}: OnlineLobbyBarProps<TPayload>) {
  const { showToast } = useToast();
  const [joinInput, setJoinInput] = useState<string>(initialRoomCode ?? '');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialRoomCode) {
      setJoinInput(initialRoomCode);
    }
  }, [initialRoomCode]);

  const handleCopyInvite = async () => {
    if (!room.inviteUrl) return;
    const ok = await copyTextSafely(room.inviteUrl);
    if (ok) {
      setCopiedLink(true);
      showToast('Link Undangan Tersalin', room.roomCode);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } else {
      showToast('Salin Manual', room.inviteUrl);
    }
  };

  const handleJoinInputChange = (raw: string) => {
    if (raw.includes('room=') || raw.includes('://')) {
      const extracted = extractRoomFromInput(raw);
      setJoinInput(extracted.code || raw);
      return;
    }
    setJoinInput(raw.toUpperCase());
  };

  const triggerCreateRoom = () => {
    onEnsureOnlineMode?.();
    room.createRoom(localName);
  };

  const triggerJoinRoom = () => {
    onEnsureOnlineMode?.();
    const extracted = extractRoomFromInput(joinInput);
    const codeToJoin = extracted.code || joinInput;
    if (extracted.code && extracted.code !== joinInput) {
      setJoinInput(extracted.code);
    }
    room.joinRoom(codeToJoin, localName);
  };

  if (room.status === 'idle') {
    const hasInvitePrefill = Boolean(initialRoomCode && isValidRoomCode(initialRoomCode));

    return (
      <div className="space-y-3 rounded-xl border border-[#453227] bg-[#211814]/88 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
            <Radio className="size-3.5" aria-hidden="true" />
            ONLINE 1V1 · PORT 443 WSS
          </span>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-taupe">
            3-RELAY FAN-OUT
          </span>
        </div>

        <label htmlFor="online-lobby-player-name" className="block space-y-1">
          <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
            Nama Anda
          </span>
          <input
            id="online-lobby-player-name"
            name="onlinePlayerName"
            type="text"
            maxLength={18}
            value={localName}
            onChange={(e) => onLocalNameChange(e.target.value)}
            placeholder="Aflan"
            className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-obsidian border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
          />
        </label>

        {hasInvitePrefill ? (
          <div className="space-y-2.5">
            <div className="rounded-lg border border-champagne/38 bg-espresso/85 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-champagne/85">
                  Undangan Room Terdeteksi
                </span>
                <span className="font-mono text-sm tracking-[0.18em] text-ivory font-medium">
                  {joinInput}
                </span>
              </div>
              <button
                type="button"
                onClick={triggerJoinRoom}
                data-cursor-label="PLAY"
                className="min-h-[42px] px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all cursor-pointer shrink-0"
              >
                Gabung Room
              </button>
            </div>
            <button
              type="button"
              onClick={triggerCreateRoom}
              className="w-full min-h-[40px] px-4 py-2 rounded-full border border-champagne/30 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer"
            >
              Atau Buat Room Baru
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={triggerCreateRoom}
              data-cursor-label="PLAY"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer"
            >
              Buat Room Online
            </button>

            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-taupe/70">
              <span className="flex-1 h-px bg-champagne/15" />
              <span>atau gabung kode / link</span>
              <span className="flex-1 h-px bg-champagne/15" />
            </div>

            <div className="flex items-stretch gap-2">
              <input
                id="online-lobby-room-code"
                name="onlineRoomCode"
                type="text"
                value={joinInput}
                onChange={(e) => handleJoinInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    triggerJoinRoom();
                  }
                }}
                placeholder="7429 / AMDZ-7429 / Link"
                aria-label="Kode Room atau Link Undangan Online"
                className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-lg bg-obsidian border border-champagne/25 font-mono text-xs tracking-[0.1em] text-ivory placeholder:text-taupe/50 focus:outline-none focus:border-champagne"
              />
              <button
                type="button"
                onClick={triggerJoinRoom}
                data-cursor-label="PLAY"
                className="min-h-[44px] px-4 rounded-lg border border-champagne/40 bg-espresso text-champagne font-mono text-[10px] tracking-[0.16em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer shrink-0"
              >
                Gabung
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  const isBusy =
    room.status === 'creating' ||
    room.status === 'waiting' ||
    room.status === 'connecting';
  const isConnected = room.status === 'connected';
  const isFailed = room.status === 'error' || room.status === 'disconnected';

  return (
    <div className="space-y-3 rounded-xl border border-[#453227] bg-[#211814]/90 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase">
          {isConnected ? (
            <>
              <Wifi className="size-3.5 text-champagne" aria-hidden="true" />
              <span className="text-champagne">ONLINE 1V1 · LIVE</span>
            </>
          ) : isBusy ? (
            <>
              <Loader2 className="size-3.5 text-champagne animate-spin" aria-hidden="true" />
              <span className="text-champagne">
                {room.status === 'waiting' ? 'Menunggu Lawan...' : 'Menghubungkan...'}
              </span>
            </>
          ) : (
            <>
              <WifiOff className="size-3.5 text-[#DF9DA3]" aria-hidden="true" />
              <span className="text-[#DF9DA3]">
                {room.status === 'disconnected' ? 'Lawan Terputus' : 'Koneksi Terhambat'}
              </span>
            </>
          )}
        </span>

        {isConnected && room.pingMs !== null && (
          <span className="font-mono text-[10px] tracking-[0.12em] text-taupe tabular-nums">
            {room.pingMs} ms
          </span>
        )}
      </div>

      {room.relayInfo && !isFailed && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-champagne/15 bg-espresso/45 px-2.5 py-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] uppercase text-champagne/90">
            <ShieldCheck className="size-3 text-champagne shrink-0" aria-hidden="true" />
            {room.relayInfo.label}
          </span>
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              room.relayInfo.activeBrokers > 0 || room.relayInfo.localTabActive
                ? 'bg-champagne'
                : 'bg-taupe/50 animate-pulse'
            }`}
          />
        </div>
      )}

      {room.roomCode && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-champagne/18 bg-espresso/60 px-3 py-2">
          <div className="min-w-0">
            <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
              Kode Room · {room.role === 'host' ? 'Host (P1)' : 'Guest (P2)'}
            </span>
            <span className="font-mono text-sm tracking-[0.18em] text-champagne font-medium">
              {room.roomCode}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyInvite}
            data-cursor-label="COPY"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border border-champagne/35 bg-obsidian/80 font-mono text-[10px] tracking-[0.13em] uppercase text-champagne hover:border-champagne hover:text-ivory transition-colors cursor-pointer shrink-0"
          >
            {copiedLink ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Link2 className="size-3.5" aria-hidden="true" />
                <span>Salin Link</span>
              </>
            )}
          </button>
        </div>
      )}

      {isConnected && (
        <div className="flex items-center justify-between text-xs text-taupe">
          <span>
            Lawan: <span className="text-ivory">{room.opponentName}</span>
          </span>
          <button
            type="button"
            onClick={room.disconnect}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-taupe hover:text-champagne cursor-pointer"
          >
            <LogOut className="size-3" aria-hidden="true" />
            <span>Putuskan</span>
          </button>
        </div>
      )}

      {(room.status === 'waiting' || room.status === 'connecting' || room.status === 'creating') && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-taupe">
          <span>
            {room.status === 'waiting'
              ? 'Kirim link atau kode 4 digit ke laptop/HP lawan.'
              : 'Menunggu jabat tangan Host...'}
          </span>
          <button
            type="button"
            onClick={room.disconnect}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-taupe hover:text-champagne cursor-pointer shrink-0"
          >
            <span>Batal</span>
          </button>
        </div>
      )}

      {isFailed && (
        <div className="space-y-2.5">
          {room.errorMessage && (
            <p className="font-sans text-xs text-ivory/80 leading-relaxed">
              {room.errorMessage}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={room.disconnect}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-champagne/35 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
            >
              Coba Lagi
            </button>
            <button
              type="button"
              onClick={() => {
                room.disconnect();
                onFallbackLocal();
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
            >
              Duel Lokal
            </button>
            <button
              type="button"
              onClick={() => {
                room.disconnect();
                onFallbackAI();
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-champagne/25 text-ivory/85 font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-champagne cursor-pointer transition-colors"
            >
              VS AI
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
