'use client';

import { useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Container } from '@mui/material';
import { RootState, AppDispatch } from '../../../store/store';
import { endCall } from '../../../store/callSlice';
import { useSocket } from '../../../hooks/useSocket';
import { useWebRTC } from '../../../hooks/useWebRTC';
import VideoPlayer from '../../../components/VideoPlayer';
import CallControls from '../../../components/CallControls';

export default function CallPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { accessToken } = useSelector((state: RootState) => state.auth);
  const { status, remoteUserName } = useSelector((state: RootState) => state.call);

  const { getSocket } = useSocket();
  const { localVideoRef, remoteVideoRef, cleanup } = useWebRTC(getSocket);

  const remoteUserId = params.userId as string;

  useEffect(() => {
    if (!accessToken) {
      router.replace('/login');
    }
  }, [accessToken, router]);

  // If call ends, go back to dashboard
  useEffect(() => {
    if (status === 'idle') {
      router.replace('/dashboard');
    }
  }, [status, router]);

  const handleHangUp = useCallback(() => {
    const socket = getSocket();
    socket?.emit('call:end', { remoteUserId });
    cleanup();
    dispatch(endCall());
  }, [getSocket, remoteUserId, cleanup, dispatch]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#1a1a2e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 3,
      }}
    >
      <Typography variant="h5" sx={{ color: 'white', mb: 3 }}>
        Call with {remoteUserName || 'User'}
      </Typography>

      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <VideoPlayer
            videoRef={remoteVideoRef}
            label={remoteUserName || 'Remote'}
          />
          <Box sx={{ width: 240 }}>
            <VideoPlayer videoRef={localVideoRef} label="You" muted />
          </Box>
        </Box>

        <CallControls onHangUp={handleHangUp} />
      </Container>
    </Box>
  );
}
