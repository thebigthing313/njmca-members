import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';

import {
  updateMemberOrganizationAffiliationsAction,
} from '../../../lib/organizations';
import type {
  MemberAffiliationAdminRecord,
  OrganizationRecord,
} from '../../../server/organization-repository';

type AffiliationDraft = {
  organizationId: string;
  title: string;
};

export function MemberAffiliationEditor({
  member,
  onMessage,
  organizations,
  refresh,
}: Readonly<{
  member: MemberAffiliationAdminRecord;
  onMessage: (message: string | null) => void;
  organizations: OrganizationRecord[];
  refresh: () => Promise<void>;
}>) {
  const [drafts, setDrafts] = useState<AffiliationDraft[]>(() =>
    toAffiliationDrafts(member),
  );

  async function save() {
    onMessage(null);
    const result = await updateMemberOrganizationAffiliationsAction({
      data: {
        memberId: member.id,
        affiliations: toAffiliationPayload(drafts),
      },
    });

    if (!result.ok) {
      onMessage(result.error.message);
      return;
    }

    onMessage('Member affiliations updated.');
    await refresh();
  }

  return (
    <>
      {drafts.map((affiliation, index) => (
        <AffiliationDraftRow
          affiliation={affiliation}
          key={`${member.id}-${index}`}
          onChange={(patch) =>
            setDrafts((current) =>
              current.map((draft, draftIndex) =>
                draftIndex === index ? { ...draft, ...patch } : draft,
              ),
            )
          }
          onRemove={() =>
            setDrafts((current) =>
              current.filter((_, draftIndex) => draftIndex !== index),
            )
          }
          organizations={organizations}
        />
      ))}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button
          onClick={() =>
            setDrafts((current) => [
              ...current,
              { organizationId: '', title: '' },
            ])
          }
          startIcon={<AddIcon />}
          type="button"
          variant="outlined"
        >
          Add affiliation
        </Button>
        <Button
          onClick={save}
          startIcon={<SaveIcon />}
          type="button"
          variant="contained"
        >
          Save affiliations
        </Button>
      </Stack>
    </>
  );
}

function AffiliationDraftRow({
  affiliation,
  onChange,
  onRemove,
  organizations,
}: Readonly<{
  affiliation: AffiliationDraft;
  onChange: (patch: Partial<AffiliationDraft>) => void;
  onRemove: () => void;
  organizations: OrganizationRecord[];
}>) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
      <TextField
        fullWidth
        label="Organization"
        onChange={(event) => onChange({ organizationId: event.target.value })}
        select
        value={affiliation.organizationId}
      >
        <MenuItem value="">None</MenuItem>
        {organizations.map((organization) => (
          <MenuItem key={organization.id} value={organization.id}>
            {organization.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        fullWidth
        label="Title"
        onChange={(event) => onChange({ title: event.target.value })}
        value={affiliation.title}
      />
      <Tooltip title="Remove row">
        <IconButton
          aria-label="Remove affiliation row"
          onClick={onRemove}
          sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }}
          type="button"
        >
          <DeleteIcon />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}



// Blank rows are the editor's way of offering an empty slot, so they never reach
// the server.
function toAffiliationPayload(drafts: AffiliationDraft[]) {
  return drafts
    .filter((affiliation) => affiliation.organizationId)
    .map((affiliation) => ({
      organizationId: affiliation.organizationId,
      title: affiliation.title || null,
    }));
}
function toAffiliationDrafts(member: MemberAffiliationAdminRecord) {
  const drafts = member.affiliations.map((affiliation) => ({
    organizationId: affiliation.organizationId,
    title: affiliation.title ?? '',
  }));

  return drafts.length > 0 ? drafts : [{ organizationId: '', title: '' }];
}
