'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import { Phone, CallEnd } from '@mui/icons-material';

interface IncomingCallDialogProps {
  open: boolean;
  callerName: string | null;
  onAccept: () => void;
  onReject: () => void;
}

export default function IncomingCallDialog({
  open,
  callerName,
  onAccept,
  onReject,
}: IncomingCallDialogProps) {
  return (
    <Dialog open={open} maxWidth="xs" fullWidth>
      <DialogTitle>Incoming Call</DialogTitle>
      <DialogContent>
        <Typography variant="h6" align="center" sx={{ py: 2 }}>
          {callerName || 'Unknown'} is calling you
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 3, gap: 2 }}>
        <Button
          variant="contained"
          color="success"
          startIcon={<Phone />}
          onClick={onAccept}
          size="large"
        >
          Accept
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<CallEnd />}
          onClick={onReject}
          size="large"
        >
          Reject
        </Button>
      </DialogActions>
    </Dialog>
  );
}
