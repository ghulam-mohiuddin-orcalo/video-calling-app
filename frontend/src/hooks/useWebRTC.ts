'use client';

import { useRef, useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Socket } from 'socket.io-client';
import { RootState, AppDispatch } from '../store/store';
import { callConnected, endCall } from '../store/callSlice';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function useWebRTC(getSocket: () => Socket | null) {
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream>(new MediaStream());
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const iceCandidateQueue = useRef<RTCIceCandidateInit[]>([]);

  const dispatch = useDispatch<AppDispatch>();
  const { remoteUserId, isMuted, isCameraOff } = useSelector(
    (state: RootState) => state.call,
  );

  const getLocalStream = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
    return stream;
  }, []);

  const createPeerConnection = useCallback(
    (targetId: string) => {
      const socket = getSocket();
      const pc = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionRef.current = pc;

      // Add local tracks
      localStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      // Handle remote tracks
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((track) => {
          remoteStreamRef.current.addTrack(track);
        });
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStreamRef.current;
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit('webrtc:ice-candidate', {
            targetId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          dispatch(callConnected());
        }
        if (
          pc.connectionState === 'disconnected' ||
          pc.connectionState === 'failed'
        ) {
          cleanup();
          dispatch(endCall());
        }
      };

      // Process queued ICE candidates
      iceCandidateQueue.current.forEach((candidate) => {
        pc.addIceCandidate(new RTCIceCandidate(candidate));
      });
      iceCandidateQueue.current = [];

      return pc;
    },
    [getSocket, dispatch],
  );

  const createOffer = useCallback(
    async (targetId: string) => {
      await getLocalStream();
      const pc = createPeerConnection(targetId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const socket = getSocket();
      socket?.emit('webrtc:offer', { targetId, sdp: offer });
    },
    [getLocalStream, createPeerConnection, getSocket],
  );

  const handleOffer = useCallback(
    async (senderId: string, sdp: RTCSessionDescriptionInit) => {
      await getLocalStream();
      const pc = createPeerConnection(senderId);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      const socket = getSocket();
      socket?.emit('webrtc:answer', { targetId: senderId, sdp: answer });
    },
    [getLocalStream, createPeerConnection, getSocket],
  );

  const handleAnswer = useCallback(
    async (sdp: RTCSessionDescriptionInit) => {
      const pc = peerConnectionRef.current;
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      }
    },
    [],
  );

  const handleIceCandidate = useCallback(
    async (candidate: RTCIceCandidateInit) => {
      const pc = peerConnectionRef.current;
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        iceCandidateQueue.current.push(candidate);
      }
    },
    [],
  );

  const cleanup = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    remoteStreamRef.current = new MediaStream();

    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  }, []);

  // Handle socket events for WebRTC signaling
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onOffer = (data: { senderId: string; sdp: RTCSessionDescriptionInit }) => {
      handleOffer(data.senderId, data.sdp);
    };

    const onAnswer = (data: { sdp: RTCSessionDescriptionInit }) => {
      handleAnswer(data.sdp);
    };

    const onIceCandidate = (data: { candidate: RTCIceCandidateInit }) => {
      handleIceCandidate(data.candidate);
    };

    socket.on('webrtc:offer', onOffer);
    socket.on('webrtc:answer', onAnswer);
    socket.on('webrtc:ice-candidate', onIceCandidate);

    return () => {
      socket.off('webrtc:offer', onOffer);
      socket.off('webrtc:answer', onAnswer);
      socket.off('webrtc:ice-candidate', onIceCandidate);
    };
  }, [getSocket, handleOffer, handleAnswer, handleIceCandidate]);

  // Toggle mute/camera
  useEffect(() => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) audioTrack.enabled = !isMuted;
  }, [isMuted]);

  useEffect(() => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) videoTrack.enabled = !isCameraOff;
  }, [isCameraOff]);

  return {
    localVideoRef,
    remoteVideoRef,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    cleanup,
  };
}
