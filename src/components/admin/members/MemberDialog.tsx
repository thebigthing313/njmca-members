import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import type { AppError } from '../../../domain/app-result';
import {
  type MemberDialogState,
  type MemberFormState,
} from './member-admin-model';

export function MemberDialog(props: {
  dialog: MemberDialogState | null;
  error: AppError | null;
  isBusy: boolean;
  onChange: (form: MemberFormState) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const { dialog, error, isBusy, onChange, onClose, onSave } = props;

  if (!dialog) {
    return null;
  }

  const fieldErrors = error?.type === 'validation' ? error.fieldErrors : {};

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open>
      <DialogTitle>
        {dialog.mode === 'create' ? 'Create member' : 'Edit member'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error ? <Alert severity="error">{error.message}</Alert> : null}
          <TextField
            error={Boolean(fieldErrors?.firstName)}
            helperText={fieldErrors?.firstName}
            label="First name"
            onChange={(event) =>
              onChange({ ...dialog.form, firstName: event.target.value })
            }
            value={dialog.form.firstName}
          />
          <TextField
            error={Boolean(fieldErrors?.lastName)}
            helperText={fieldErrors?.lastName}
            label="Last name"
            onChange={(event) =>
              onChange({ ...dialog.form, lastName: event.target.value })
            }
            value={dialog.form.lastName}
          />
          <TextField
            error={Boolean(fieldErrors?.email)}
            helperText={fieldErrors?.email}
            label="Email"
            onChange={(event) =>
              onChange({ ...dialog.form, email: event.target.value })
            }
            type="email"
            value={dialog.form.email}
          />
          <TextField
            label="Phone"
            onChange={(event) =>
              onChange({ ...dialog.form, phone: event.target.value })
            }
            value={dialog.form.phone}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={isBusy} onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={isBusy} onClick={onSave} variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
