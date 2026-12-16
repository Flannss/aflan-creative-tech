import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  Loader2,
  LogOut,
  Radio,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { OnlineRoomController } from '@/hooks/useOnlineRoom';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';

interface OnlineLobbyBarProps<TPayload> {
  room: OnlineRoomController<TPayload>;
  localName: string;
  onLocalNameChange: (name: string) => void;
  initialRoomCode?: string | null;
  onFallbackLocal: () => void;
  onFallbackAI: () => void;
}

export function OnlineLobbyBar<TPayload>({
  room,
  localName,
  onLocalNameChange,
  initialRoomCode,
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

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    room.joinRoom(joinInput, localName);
  };

  if (room.status === 'idle') {
    return (
      <div className="space-y-3 rounded-xl border border-champagne/22 bg-obsidian/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
            <Radio className="size-3.5" aria-hidden="true" />
            ONLINE 1V1 · WSS LIVE
          </span>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-taupe">
            2 KLIK MAIN
          </span>
        </div>

        <label className="block space-y-1">
          <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
            Nama Anda
          </span>
          <input
            type="text"
            maxLength={18}
            value={localName}
            onChange={(e) => onLocalNameChange(e.target.value)}
            placeholder="Aflan"
            className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-obsidian border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
          />
        </label>

        <button
          type="button"
          onClick={() => room.createRoom(localName)}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer"
        >
          Buat Room Online
        </button>

        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-taupe/70">
          <span className="flex-1 h-px bg-champagne/15" />
          <span>atau gabung</span>
          <span className="flex-1 h-px bg-champagne/15" />
        </div>

        <form onSubmit={handleJoinSubmit} className="flex items-stretch gap-2">
          <input
            type="text"
            maxLength={12}
            value={joinInput}
            onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
            placeholder="AMDZ-7429"
            aria-label="Kode Room Online"
            className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-lg bg-obsidian border border-champagne/25 font-mono text-xs tracking-[0.14em] uppercase text-ivory placeholder:text-taupe/50 focus:outline-none focus:border-champagne"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-lg border border-champagne/40 bg-espresso text-champagne font-mono text-[10px] tracking-[0.16em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer shrink-0"
          >
            Gabung
          </button>
        </form>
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
    <div className="space-y-3 rounded-xl border border-champagne/26 bg-obsidian/78 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase">
          {isConnected ? (
            <>
              <Wifi className="size-3.5 text-champagne" aria-hidden="true" />
              <span className="text-champagne">
                Terhubung ({room.transportLabel ?? 'WSS Live'})
              </span>
            </>
          ) : isBusy ? (
            <>
              <Loader2 className="size-3.5 text-champagne animate-spin" aria-hidden="true" />
              <span className="text-champagne">
                {room.status === 'waiting'
                  ? `Menunggu Lawan (${room.transportLabel ?? 'WSS Live'})`
                  : 'Menghubungkan...'}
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

      {room.roomCode && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-champagne/18 bg-espresso/60 px-3 py-2">
          <div className="min-w-0">
            <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
              Kode Room · {room.role === 'host' ? 'Host' : 'Guest'}
            </span>
            <span className="font-mono text-sm tracking-[0.18em] text-champagne font-medium">
              {room.roomCode}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyInvite}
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

      {room.status === 'waiting' && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-taupe">
          <span>Kirim link atau kode ke HP/laptop teman.</span>
          <button
            type="button"
            onClick={room.disconnect}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-taupe hover:text-champagne cursor-pointer shrink-0"
          >
            <Copy className="size-3 hidden" aria-hidden="true" />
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
