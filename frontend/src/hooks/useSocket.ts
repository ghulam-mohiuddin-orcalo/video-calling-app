'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { incomingCall, callConnected, endCall } from '../store/callSlice';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!accessToken) return;

    const socket = io('http://localhost:3001', {
      auth: { token: accessToken },
    });

    socketRef.current = socket;

    socket.on('call:incoming', (data: { callerId: string; callerName: string }) => {
      dispatch(incomingCall({ callerId: data.callerId, callerName: data.callerName }));
    });

    socket.on('call:accepted', () => {
      dispatch(callConnected());
    });

    socket.on('call:rejected', () => {
      dispatch(endCall());
    });

    socket.on('call:ended', () => {
      dispatch(endCall());
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, dispatch]);

  const getSocket = useCallback(() => socketRef.current, []);

  return { getSocket };
}
