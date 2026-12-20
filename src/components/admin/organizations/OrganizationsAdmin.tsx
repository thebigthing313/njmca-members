import { useRouter, getRouteApi } from '@tanstack/react-router';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { ReactNode } from 'react';

import { getMemberDisplayName } from '../../../domain/member-access';
import { memberAffiliationsFingerprint } from '../../../domain/organizations';
import { permissionKeys } from '../../../domain/permissions';
import { createOrganizationAction } from '../../../lib/organizations';
import { OrganizationRow } from './OrganizationRow';
import { MemberAffiliationEditor } from './MemberAffiliationEditor';

const route = getRouteApi('/admin/organizations');

export function OrganizationsAdmin() {
  const { access } = route.useRouteContext();
  const adminData = route.useLoaderData();
  const router = useRouter();
  const [newOrganizationName, setNewOrganizationName] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const data = adminData.ok ? adminData.data : null;

  const selectedMember =
    data?.members.find((member) => member.id === selectedMemberId) ??
    data?.members[0] ??
    null;

  if (!adminData.ok) {
    return (
      <AdminShell>
        <Typography color="error" role="alert">
          {adminData.error.message}
        </Typography>
      </AdminShell>
    );
  }

  const resolvedData = adminData.data;

  async function createOrganization() {
    setMessage(null);
    const result = await createOrganizationAction({
      data: { name: newOrganizationName },
    });

    if (!result.ok) {
      setMessage(result.error.message);
      return;
    }

    setNewOrganizationName('');
    setMessage('Organization created.');
    await router.invalidate();
  }

  return (
    <AdminShell>
      <Stack spacing={4}>
        <Stack spacing={1.5}>
          <Typography component="p" variant="overline">
            Organization administration
          </Typography>
          <Typography component="h1" variant="h3">
            Manage organizations
          </Typography>
          <Typography color="textSecondary">
            {getMemberDisplayName(access.member)} has the{' '}
            {permissionKeys.manageOrganizations} permission.
          </Typography>
        </Stack>

        <Paper
          component="section"
          elevation={0}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            p: { xs: 2, sm: 3 },
          }}
        >
          <Stack spacing={2}>
            <Typography component="h2" variant="h5">
              Organizations
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                fullWidth
                label="Organization name"
                onChange={(event) => setNewOrganizationName(event.target.value)}
                value={newOrganizationName}
              />
              <Button
                onClick={createOrganization}
                startIcon={<AddIcon />}
                sx={{ minWidth: 120 }}
                type="button"
                variant="contained"
              >
                Create
              </Button>
            </Stack>
            <Divider />
            <Stack spacing={1.5}>
              {resolvedData.organizations.map((organization) => (
                <OrganizationRow
                  key={`${organization.id}-${organization.name}`}
                  onMessage={setMessage}
                  organization={organization}
                  refresh={() => router.invalidate()}
                />
              ))}
            </Stack>
          </Stack>
        </Paper>

        <Paper
          component="section"
          elevation={0}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            p: { xs: 2, sm: 3 },
          }}
        >
          <Stack spacing={2}>
            <Typography component="h2" variant="h5">
              Member affiliations
            </Typography>
            <TextField
              label="Member"
              onChange={(event) => setSelectedMemberId(event.target.value)}
              select
              value={selectedMember?.id ?? ''}
            >
              {resolvedData.members.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  {member.firstName} {member.lastName}
                  {member.email ? ` (${member.email})` : ''}
                </MenuItem>
              ))}
            </TextField>

            {selectedMember ? (
              <MemberAffiliationEditor
                key={`${selectedMember.id}|${memberAffiliationsFingerprint(
                  selectedMember.affiliations,
                )}`}
                member={selectedMember}
                onMessage={setMessage}
                organizations={resolvedData.organizations}
                refresh={() => router.invalidate()}
              />
            ) : null}
          </Stack>
        </Paper>

        {message ? (
          <Typography role="status" sx={{ color: 'text.secondary' }}>
            {message}
          </Typography>
        ) : null}
      </Stack>
    </AdminShell>
  );
}

function AdminShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        px: 3,
        py: 4,
      }}
    >
      <Box sx={{ mx: 'auto', width: 'min(100%, 960px)' }}>{children}</Box>
    </Box>
  );
}
