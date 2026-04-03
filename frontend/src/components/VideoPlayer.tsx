'use client';

import { RefObject } from 'react';
import { Box, Typography } from '@mui/material';

interface VideoPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  label: string;
  muted?: boolean;
}

export default function VideoPlayer({ videoRef, label, muted = false }: VideoPlayerProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: 640,
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: 'black',
        aspectRatio: '16/9',
      }}
    >
      <video
        ref={videoRef as React.RefObject<HTMLVideoElement>}
        autoPlay
        playsInline
        muted={muted}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      <Typography
        sx={{
          position: 'absolute',
          bottom: 8,
          left: 8,
          color: 'white',
          bgcolor: 'rgba(0,0,0,0.5)',
          px: 1,
          py: 0.5,
          borderRadius: 1,
          fontSize: '0.75rem',
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}
