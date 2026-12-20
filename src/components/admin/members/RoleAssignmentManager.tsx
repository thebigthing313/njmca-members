import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import {
  assignMemberRole,
  endMemberRoleAssignment,
} from '../../../lib/role-assignments';
import { type RoleAssignmentAdminData } from './member-admin-model';

export function RoleAssignmentManager({
  data,
  loadError,
  onChanged,
}: Readonly<{
  data: RoleAssignmentAdminData | null;
  loadError: string | null;
  onChanged: () => Promise<void>;
}>) {
  const [memberId, setMemberId] = useState('');
  const [roleId, setRoleId] = useState('');
  const [startsOn, setStartsOn] = useState('');
  const [endsOn, setEndsOn] = useState('');
  const [assignmentEndDates, setAssignmentEndDates] = useState<
    Record<string, string>
  >({});
  const [message, setMessage] = useState<string | null>(null);

  const sortedAssignments = [...(data?.assignments ?? [])].sort((left, right) =>
    `${left.memberName}${left.roleName}`.localeCompare(
      `${right.memberName}${right.roleName}`,
    ),
  );

  async function assignRole() {
    setMessage(null);

    if (!memberId || !roleId) {
      setMessage('Choose a member and role.');
      return;
    }

    const result = await assignMemberRole({
      data: {
        memberId,
        roleId,
        startsOn: startsOn || null,
        endsOn: endsOn || null,
      },
    });

    if (!result.ok) {
      setMessage(result.message);
      return;
    }

    setStartsOn('');
    setEndsOn('');
    await onChanged();
  }

  async function endRole(assignmentId: string) {
    setMessage(null);

    const result = await endMemberRoleAssignment({
      data: {
        assignmentId,
        endsOn: assignmentEndDates[assignmentId] || null,
      },
    });

    if (!result.ok) {
      setMessage(result.message);
      return;
    }

    setAssignmentEndDates((current) => {
      const next = { ...current };
      delete next[assignmentId];
      return next;
    });
    await onChanged();
  }

  return (
    <Paper
      component="section"
      elevation={0}
      sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 3 }}
    >
      <Stack spacing={3}>
        <Box>
          <Typography component="h2" variant="h5">
            Role assignments
          </Typography>
          <Typography color="textSecondary" sx={{ mt: 0.5 }}>
            Assign role terms with optional inclusive start and end dates.
          </Typography>
        </Box>

        {loadError ? <Alert severity="warning">{loadError}</Alert> : null}

        {message ? (
          <Alert onClose={() => setMessage(null)} severity="warning">
            {message}
          </Alert>
        ) : null}

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ alignItems: { md: 'center' } }}
        >
          <FormControl fullWidth>
            <InputLabel id="role-member-label">Member</InputLabel>
            <Select
              label="Member"
              labelId="role-member-label"
              onChange={(event) => setMemberId(event.target.value)}
              value={memberId}
            >
              {(data?.members ?? []).map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  {member.displayName}
                  {member.email ? ` (${member.email})` : ' (no email)'}
                  {member.isActive ? '' : ' - inactive'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              label="Role"
              labelId="role-label"
              onChange={(event) => setRoleId(event.target.value)}
              value={roleId}
            >
              {(data?.roles ?? []).map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.displayName} ({role.assignmentMode})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            fullWidth
            label="Starts on"
            onChange={(event) => setStartsOn(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            type="date"
            value={startsOn}
          />
          <TextField
            fullWidth
            label="Ends on"
            onChange={(event) => setEndsOn(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            type="date"
            value={endsOn}
          />
          <Button
            onClick={() => void assignRole()}
            sx={{ minWidth: 148 }}
            variant="contained"
          >
            Assign role
          </Button>
        </Stack>

        <Divider />

        <Stack spacing={1.5}>
          {sortedAssignments.map((assignment) => (
            <Paper
              component="article"
              elevation={0}
              key={assignment.id}
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                p: 2,
              }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                sx={{ alignItems: { md: 'center' } }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700 }}>
                    {assignment.memberName}
                  </Typography>
                  <Typography color="textSecondary" variant="body2">
                    {assignment.roleName} - {assignment.startsOn ?? 'No start'}{' '}
                    to {assignment.endsOn ?? 'open ended'}
                  </Typography>
                </Box>
                <TextField
                  label="End date"
                  onChange={(event) =>
                    setAssignmentEndDates((current) => ({
                      ...current,
                      [assignment.id]: event.target.value,
                    }))
                  }
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  type="date"
                  value={assignmentEndDates[assignment.id] ?? ''}
                />
                <Button
                  onClick={() => void endRole(assignment.id)}
                  variant="outlined"
                >
                  End role
                </Button>
              </Stack>
            </Paper>
          ))}

          {data && sortedAssignments.length === 0 ? (
            <Typography color="textSecondary">
              No role assignments yet.
            </Typography>
          ) : null}
        </Stack>
      </Stack>
    </Paper>
  );
}
