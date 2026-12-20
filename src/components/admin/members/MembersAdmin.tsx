import { useRouter, getRouteApi } from '@tanstack/react-router';
import AddIcon from '@mui/icons-material/Add';
import BlockIcon from '@mui/icons-material/Block';
import EditIcon from '@mui/icons-material/Edit';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import type { AppError } from '../../../domain/app-result';
import { getMemberDisplayName } from '../../../domain/member-access';
import { type ManagedMember } from '../../../domain/member-management';
import { hasPermission, permissionKeys } from '../../../domain/permissions';
import {
  createMember,
  deactivateMember,
  unlinkMemberUser,
  updateMember,
} from '../../../lib/member-management';
import {
  emptyForm,
  toFormState,
  type MemberDialogState,
} from './member-admin-model';
import { CsvImportPreviewPanel } from './CsvImportPreviewPanel';
import { MemberDialog } from './MemberDialog';
import { RoleAssignmentManager } from './RoleAssignmentManager';

const route = getRouteApi('/admin/members');

export function MembersAdmin() {
  const { access } = route.useRouteContext();
  const { members, membersError, roleAssignments, roleAssignmentsError } =
    route.useLoaderData();
  const router = useRouter();
  const canManageMembers = hasPermission(
    access.permissions,
    permissionKeys.manageMembers,
  );
  const canManageRoles = hasPermission(
    access.permissions,
    permissionKeys.manageRoles,
  );
  const [dialog, setDialog] = useState<MemberDialogState | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<AppError | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const activeCount = members.filter((member) => member.isActive).length;

  const refresh = () => router.invalidate();

  async function saveMember() {
    if (!dialog) {
      return;
    }

    setIsBusy(true);
    setFormError(null);
    setMessage(null);

    const result =
      dialog.mode === 'create'
        ? await createMember({ data: dialog.form })
        : await updateMember({
            data: {
              memberId: dialog.member.id,
              ...dialog.form,
            },
          });

    setIsBusy(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setDialog(null);
    await refresh();
  }

  async function deactivate(member: ManagedMember) {
    setMessage(null);
    const result = await deactivateMember({ data: { memberId: member.id } });

    if (!result.ok) {
      setMessage(result.error.message);
      return;
    }

    await refresh();
  }

  async function unlink(member: ManagedMember) {
    setMessage(null);
    const result = await unlinkMemberUser({ data: { memberId: member.id } });

    if (!result.ok) {
      setMessage(result.error.message);
      return;
    }

    await refresh();
  }

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        px: 3,
        py: 4,
      }}
    >
      <Stack spacing={3} sx={{ mx: 'auto', width: 'min(100%, 1120px)' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography component="p" variant="overline">
              Member administration
            </Typography>
            <Typography component="h1" variant="h3">
              Manage members
            </Typography>
            <Typography color="textSecondary" sx={{ mt: 1 }}>
              {canManageMembers
                ? `${getMemberDisplayName(
                    access.member,
                  )} can manage ${activeCount} active members.`
                : `${getMemberDisplayName(
                    access.member,
                  )} can manage member role assignments.`}
            </Typography>
          </Box>
          {canManageMembers ? (
            <Button
              onClick={() =>
                setDialog({ mode: 'create', member: null, form: emptyForm })
              }
              startIcon={<AddIcon />}
              variant="contained"
            >
              Create member
            </Button>
          ) : null}
        </Stack>

        {membersError ? (
          <Alert severity="error">{membersError}</Alert>
        ) : null}

        {message ? (
          <Alert onClose={() => setMessage(null)} severity="error">
            {message}
          </Alert>
        ) : null}

        {canManageMembers ? (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}
          >
            <Table aria-label="Members">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Auth user</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      {member.firstName} {member.lastName}
                    </TableCell>
                    <TableCell>{member.email ?? 'None'}</TableCell>
                    <TableCell>{member.phone ?? 'None'}</TableCell>
                    <TableCell>
                      <Chip
                        color={member.isActive ? 'success' : 'default'}
                        label={member.isActive ? 'Active' : 'Inactive'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        color={member.userId ? 'primary' : 'default'}
                        label={member.userId ? 'Linked' : 'Unlinked'}
                        size="small"
                        variant={member.userId ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit member">
                        <IconButton
                          aria-label={`Edit ${member.firstName} ${member.lastName}`}
                          onClick={() =>
                            setDialog({
                              mode: 'edit',
                              member,
                              form: toFormState(member),
                            })
                          }
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Unlink auth user">
                        <span>
                          <IconButton
                            aria-label={`Unlink ${member.firstName} ${member.lastName}`}
                            disabled={!member.userId}
                            onClick={() => void unlink(member)}
                          >
                            <LinkOffIcon />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Deactivate member">
                        <span>
                          <IconButton
                            aria-label={`Deactivate ${member.firstName} ${member.lastName}`}
                            disabled={!member.isActive}
                            onClick={() => void deactivate(member)}
                          >
                            <BlockIcon />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}

        {canManageMembers ? (
          <CsvImportPreviewPanel onCommitted={refresh} />
        ) : null}

        {canManageRoles ? (
          <RoleAssignmentManager
            data={roleAssignments}
            loadError={roleAssignmentsError}
            onChanged={refresh}
          />
        ) : null}
      </Stack>

      <MemberDialog
        dialog={dialog}
        error={formError}
        isBusy={isBusy}
        onChange={(form) =>
          dialog ? setDialog({ ...dialog, form }) : undefined
        }
        onClose={() => {
          setDialog(null);
          setFormError(null);
        }}
        onSave={() => void saveMember()}
      />
    </Box>
  );
}
