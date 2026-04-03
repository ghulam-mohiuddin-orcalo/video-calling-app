'use client';

import { Box, IconButton, Tooltip } from '@mui/material';
import {
  Mic,
  MicOff,
  Videocam,
  VideocamOff,
  CallEnd,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { toggleMute, toggleCamera } from '../store/callSlice';

interface CallControlsProps {
  onHangUp: () => void;
}

export default function CallControls({ onHangUp }: CallControlsProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { isMuted, isCameraOff } = useSelector((state: RootState) => state.call);

  return (
    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2 }}>
      <Tooltip title={isMuted ? 'Unmute' : 'Mute'}>
        <IconButton
          onClick={() => dispatch(toggleMute())}
          sx={{
            bgcolor: isMuted ? 'error.main' : 'grey.700',
            color: 'white',
            '&:hover': { bgcolor: isMuted ? 'error.dark' : 'grey.800' },
          }}
        >
          {isMuted ? <MicOff /> : <Mic />}
        </IconButton>
      </Tooltip>

      <Tooltip title={isCameraOff ? 'Turn on camera' : 'Turn off camera'}>
        <IconButton
          onClick={() => dispatch(toggleCamera())}
          sx={{
            bgcolor: isCameraOff ? 'error.main' : 'grey.700',
            color: 'white',
            '&:hover': { bgcolor: isCameraOff ? 'error.dark' : 'grey.800' },
          }}
        >
          {isCameraOff ? <VideocamOff /> : <Videocam />}
        </IconButton>
      </Tooltip>

      <Tooltip title="Hang up">
        <IconButton
          onClick={onHangUp}
          sx={{
            bgcolor: 'error.main',
            color: 'white',
            '&:hover': { bgcolor: 'error.dark' },
            px: 3,
          }}
        >
          <CallEnd />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
