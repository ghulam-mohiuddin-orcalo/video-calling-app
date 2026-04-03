'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Paper,
  Box,
  Button,
  Chip,
  Tooltip,
} from '@mui/material';
import { VideoCall, Logout } from '@mui/icons-material';
import { RootState, AppDispatch } from '../../store/store';
import { fetchMe, logout } from '../../store/authSlice';
import { initiateCall, endCall } from '../../store/callSlice';
import { useSocket } from '../../hooks/useSocket';
import { useWebRTC } from '../../hooks/useWebRTC';
import IncomingCallDialog from '../../components/IncomingCallDialog';
import api from '../../services/api';

interface UserItem {
  id: string;
  email: string;
  name: string;
}

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { user, accessToken } = useSelector((state: RootState) => state.auth);
  const { status, remoteUserId, remoteUserName } = useSelector(
    (state: RootState) => state.call,
  );

  const [users, setUsers] = useState<UserItem[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);

  const { getSocket } = useSocket();
  const { createOffer, cleanup } = useWebRTC(getSocket);

  // Fetch current user on mount
  useEffect(() => {
    if (!accessToken) {
      router.replace('/login');
      return;
    }
    dispatch(fetchMe());
  }, [accessToken, dispatch, router]);

  // Fetch all users
  useEffect(() => {
    if (!accessToken) return;
    api.get('/auth/users').then((res) => setUsers(res.data));
  }, [accessToken]);

  // Listen for online users
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handler = (ids: string[]) => setOnlineUserIds(ids);
    socket.on('users:online', handler);
    return () => { socket.off('users:online', handler); };
  }, [getSocket]);

  const handleCall = useCallback(
    (targetUser: UserItem) => {
      const socket = getSocket();
      if (!socket || !user) return;

      dispatch(initiateCall({ userId: targetUser.id, userName: targetUser.name }));
      socket.emit('call:initiate', {
        calleeId: targetUser.id,
        callerName: user.name,
      });

      // Wait for acceptance then create offer
      const onAccepted = () => {
        createOffer(targetUser.id);
        socket.off('call:accepted', onAccepted);
      };
      socket.on('call:accepted', onAccepted);
    },
    [getSocket, user, dispatch, createOffer],
  );

  const handleAcceptIncoming = useCallback(() => {
    const socket = getSocket();
    if (!socket || !remoteUserId) return;

    socket.emit('call:accept', { callerId: remoteUserId });
    // Callee waits for the offer from caller via useWebRTC listeners
  }, [getSocket, remoteUserId]);

  const handleRejectIncoming = useCallback(() => {
    const socket = getSocket();
    if (!socket || !remoteUserId) return;

    socket.emit('call:reject', { callerId: remoteUserId });
    dispatch(endCall());
  }, [getSocket, remoteUserId, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/login');
  };

  // Navigate to call page when connected
  useEffect(() => {
    if (status === 'connected' && remoteUserId) {
      router.push(`/call/${remoteUserId}`);
    }
  }, [status, remoteUserId, router]);

  const otherUsers = users.filter((u) => u.id !== user?.id);

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Video Call App
          </Typography>
          <Typography sx={{ mr: 2 }}>{user?.name}</Typography>
          <Button color="inherit" startIcon={<Logout />} onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Users
          </Typography>

          {otherUsers.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 2 }}>
              No other users registered yet. Open another browser tab and sign up.
            </Typography>
          ) : (
            <List>
              {otherUsers.map((u) => {
                const isOnline = onlineUserIds.includes(u.id);
                return (
                  <ListItem key={u.id} divider>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {u.name}
                          <Chip
                            size="small"
                            label={isOnline ? 'Online' : 'Offline'}
                            color={isOnline ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={u.email}
                    />
                    <ListItemSecondaryAction>
                      <Tooltip title={isOnline ? 'Start call' : 'User offline'}>
                        <span>
                          <IconButton
                            edge="end"
                            color="primary"
                            disabled={!isOnline || status !== 'idle'}
                            onClick={() => handleCall(u)}
                          >
                            <VideoCall />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Paper>

        {status === 'calling' && (
          <Paper sx={{ mt: 2, p: 2, textAlign: 'center' }}>
            <Typography>Calling {remoteUserName}...</Typography>
            <Button
              variant="outlined"
              color="error"
              sx={{ mt: 1 }}
              onClick={() => {
                const socket = getSocket();
                socket?.emit('call:end', { remoteUserId });
                cleanup();
                dispatch(endCall());
              }}
            >
              Cancel
            </Button>
          </Paper>
        )}
      </Container>

      <IncomingCallDialog
        open={status === 'incoming'}
        callerName={remoteUserName}
        onAccept={handleAcceptIncoming}
        onReject={handleRejectIncoming}
      />
    </>
  );
}
