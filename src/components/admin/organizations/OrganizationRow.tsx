import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import {
  deleteOrganizationAction,
  updateOrganizationAction,
} from '../../../lib/organizations';
import type {
  OrganizationRecord,
} from '../../../server/organization-repository';

export function OrganizationRow({
  organization,
  onMessage,
  refresh,
}: Readonly<{
  organization: OrganizationRecord;
  onMessage: (message: string | null) => void;
  refresh: () => Promise<void>;
}>) {
  const [name, setName] = useState(organization.name);

  async function save() {
    const result = await updateOrganizationAction({
      data: { id: organization.id, name },
    });

    if (!result.ok) {
      onMessage(result.error.message);
      return;
    }

    onMessage('Organization updated.');
    await refresh();
  }

  async function remove() {
    const result = await deleteOrganizationAction({
      data: { id: organization.id },
    });

    if (!result.ok) {
      onMessage(result.error.message);
      return;
    }

    onMessage('Organization deleted.');
    await refresh();
  }

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
      <TextField
        fullWidth
        label="Name"
        onChange={(event) => setName(event.target.value)}
        value={name}
      />
      <Typography
        sx={{
          alignSelf: { xs: 'flex-start', md: 'center' },
          color: 'text.secondary',
          minWidth: 112,
        }}
      >
        {organization.memberCount} member
        {organization.memberCount === 1 ? '' : 's'}
      </Typography>
      <Stack direction="row" spacing={0.5}>
        <Tooltip title="Save organization">
          <IconButton aria-label="Save organization" onClick={save} type="button">
            <SaveIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete organization">
          <span>
            <IconButton
              aria-label="Delete organization"
              disabled={organization.memberCount > 0}
              onClick={remove}
              type="button"
            >
              <DeleteIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    </Stack>
  );
}
