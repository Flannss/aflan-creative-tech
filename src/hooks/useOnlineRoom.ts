import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OnlineRoomSession,
  buildInviteUrl,
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
  type ArcadeGameId,
  type OnlineConnectionStatus,
  type OnlineMessage,
  type OnlineRole,
} from '@/lib/games/onlineRoom';

interface UseOnlineRoomOptions<TPayload> {
  game: ArcadeGameId;
  onMessage: (message: OnlineMessage<TPayload>) => void;
}

export interface OnlineRoomController<TPayload> {
  status: OnlineConnectionStatus;
  role: OnlineRole | null;
  roomCode: string;
  inviteUrl: string;
  opponentName: string;
  pingMs: number | null;
  errorMessage: string | null;
  createRoom: (localName: string) => string;
  joinRoom: (rawCode: string, localName: string) => boolean;
  sendAction: (payload: TPayload) => boolean;
  sendRematch: (requester: string) => boolean;
  sendResign: () => boolean;
  sendReset: () => boolean;
  disconnect: () => void;
}

export function useOnlineRoom<TPayload>({
  game,
  onMessage,
}: UseOnlineRoomOptions<TPayload>): OnlineRoomController<TPayload> {
  const [status, setStatus] = useState<OnlineConnectionStatus>('idle');
  const [role, setRole] = useState<OnlineRole | null>(null);
  const [roomCode, setRoomCode] = useState<string>('');
  const [opponentName, setOpponentName] = useState<string>('Lawan Online');
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sessionRef = useRef<OnlineRoomSession<TPayload> | null>(null);
  const roleRef = useRef<OnlineRole | null>(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const disconnect = useCallback(() => {
    sessionRef.current?.destroy(false);
    sessionRef.current = null;
    roleRef.current = null;
    setRole(null);
    setRoomCode('');
    setOpponentName('Lawan Online');
    setPingMs(null);
    setErrorMessage(null);
    setStatus('idle');
  }, []);

  useEffect(() => {
    return () => {
      sessionRef.current?.destroy(true);
      sessionRef.current = null;
    };
  }, []);

  const createRoom = useCallback(
    (localName: string): string => {
      sessionRef.current?.destroy(true);
      const nextCode = generateRoomCode();
      roleRef.current = 'host';
      setRole('host');
      setRoomCode(nextCode);
      setOpponentName('Menunggu Lawan...');
      setPingMs(null);
      setErrorMessage(null);

      const session = new OnlineRoomSession<TPayload>('host', localName, {
        onStatusChange: (nextStatus, err) => {
          setStatus(nextStatus);
          setErrorMessage(err ?? null);
        },
        onOpponentName: (name) => setOpponentName(name),
        onPingUpdate: (ms) => setPingMs(ms),
        onMessage: (msg) => onMessageRef.current(msg),
      });

      sessionRef.current = session;
      session.startHost(game, nextCode);
      return nextCode;
    },
    [game],
  );

  const joinRoom = useCallback(
    (rawCode: string, localName: string): boolean => {
      const normalized = normalizeRoomCode(rawCode);
      if (!isValidRoomCode(normalized)) {
        setStatus('error');
        setErrorMessage('Format kode room tidak valid. Contoh: AMDZ-7429.');
        return false;
      }

      sessionRef.current?.destroy(true);
      roleRef.current = 'guest';
      setRole('guest');
      setRoomCode(normalized);
      setOpponentName('Host Room');
      setPingMs(null);
      setErrorMessage(null);

      const session = new OnlineRoomSession<TPayload>('guest', localName, {
        onStatusChange: (nextStatus, err) => {
          setStatus(nextStatus);
          setErrorMessage(err ?? null);
        },
        onOpponentName: (name) => setOpponentName(name),
        onPingUpdate: (ms) => setPingMs(ms),
        onMessage: (msg) => onMessageRef.current(msg),
      });

      sessionRef.current = session;
      session.startGuest(game, normalized);
      return true;
    },
    [game],
  );

  const sendAction = useCallback((payload: TPayload): boolean => {
    return sessionRef.current?.send({ type: 'action', payload }) ?? false;
  }, []);

  const sendRematch = useCallback((requester: string): boolean => {
    return sessionRef.current?.send({ type: 'rematch', requester }) ?? false;
  }, []);

  const sendResign = useCallback((): boolean => {
    const activeRole = roleRef.current;
    if (!activeRole) return false;
    return sessionRef.current?.send({ type: 'resign', by: activeRole }) ?? false;
  }, []);

  const sendReset = useCallback((): boolean => {
    return sessionRef.current?.send({ type: 'reset' }) ?? false;
  }, []);

  const inviteUrl = roomCode ? buildInviteUrl(game, roomCode) : '';

  return {
    status,
    role,
    roomCode,
    inviteUrl,
    opponentName,
    pingMs,
    errorMessage,
    createRoom,
    joinRoom,
    sendAction,
    sendRematch,
    sendResign,
    sendReset,
    disconnect,
  };
}
