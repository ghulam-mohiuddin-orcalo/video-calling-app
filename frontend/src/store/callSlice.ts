import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type CallStatus = 'idle' | 'calling' | 'incoming' | 'connected' | 'ended';

interface CallState {
  status: CallStatus;
  remoteUserId: string | null;
  remoteUserName: string | null;
  isMuted: boolean;
  isCameraOff: boolean;
}

const initialState: CallState = {
  status: 'idle',
  remoteUserId: null,
  remoteUserName: null,
  isMuted: false,
  isCameraOff: false,
};

const callSlice = createSlice({
  name: 'call',
  initialState,
  reducers: {
    initiateCall(state, action: PayloadAction<{ userId: string; userName: string }>) {
      state.status = 'calling';
      state.remoteUserId = action.payload.userId;
      state.remoteUserName = action.payload.userName;
    },
    incomingCall(state, action: PayloadAction<{ callerId: string; callerName: string }>) {
      state.status = 'incoming';
      state.remoteUserId = action.payload.callerId;
      state.remoteUserName = action.payload.callerName;
    },
    callConnected(state) {
      state.status = 'connected';
    },
    endCall(state) {
      state.status = 'idle';
      state.remoteUserId = null;
      state.remoteUserName = null;
      state.isMuted = false;
      state.isCameraOff = false;
    },
    toggleMute(state) {
      state.isMuted = !state.isMuted;
    },
    toggleCamera(state) {
      state.isCameraOff = !state.isCameraOff;
    },
  },
});

export const {
  initiateCall,
  incomingCall,
  callConnected,
  endCall,
  toggleMute,
  toggleCamera,
} = callSlice.actions;
export default callSlice.reducer;
