import PreviewIcon from '@mui/icons-material/Preview';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import {
  getCsvHeadersFromText,
  guessCsvMemberImportMapping,
  type CsvMemberImportMapping,
  type CsvMemberImportOrganizationMode,
  type CsvMemberImportPreview,
} from '../../../domain/member-import-preview';
import {
  commitMemberCsvImportAction,
  previewMemberCsvImportAction,
} from '../../../lib/member-import';

type MappingField = keyof CsvMemberImportMapping;

const mappingFields: Array<{
  key: MappingField;
  label: string;
}> = [
  { key: 'firstName', label: 'First name' },
  { key: 'lastName', label: 'Last name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'organization', label: 'Organization' },
  { key: 'title', label: 'Affiliation title' },
];

export function CsvImportPreviewPanel(props: { onCommitted: () => Promise<void> }) {
  const [csvText, setCsvText] = useState('');
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<CsvMemberImportMapping>({});
  const [organizationModeType, setOrganizationModeType] =
    useState<CsvMemberImportOrganizationMode['type']>('column');
  const [fixedOrganizationName, setFixedOrganizationName] = useState('');
  const [preview, setPreview] = useState<CsvMemberImportPreview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isBusy, setIsBusy] = useState(false);

  async function loadFile(file: File | undefined) {
    if (!file) {
      return;
    }

    const text = await file.text();
    const headerResult = getCsvHeadersFromText(text);

    setCsvText(text);
    setFileName(file.name);
    setPreview(null);
    setMessage(null);
    setFieldErrors({});

    if (!headerResult.ok) {
      setHeaders([]);
      setMapping({});
      setMessage(headerResult.error.message);
      return;
    }

    const guessedMapping = guessCsvMemberImportMapping(headerResult.data);

    setHeaders(headerResult.data);
    setMapping(guessedMapping);
    setOrganizationModeType(guessedMapping.organization ? 'column' : 'fixed');
  }

  async function previewImport() {
    setIsBusy(true);
    setPreview(null);
    setMessage(null);
    setFieldErrors({});

    const organizationMode: CsvMemberImportOrganizationMode =
      organizationModeType === 'fixed'
        ? { type: 'fixed', organizationName: fixedOrganizationName }
        : organizationModeType === 'column'
          ? { type: 'column' }
          : { type: 'none' };

    const result = await previewMemberCsvImportAction({
      data: {
        csvText,
        mapping,
        organizationMode,
      },
    });

    setIsBusy(false);

    if (!result.ok) {
      setMessage(result.error.message);
      setFieldErrors(result.error.fieldErrors ?? {});
      return;
    }

    setPreview(result.data);
  }

  async function commitImport() {
    if (!preview) {
      return;
    }

    setIsBusy(true);
    setMessage(null);
    setFieldErrors({});

    const organizationMode: CsvMemberImportOrganizationMode =
      organizationModeType === 'fixed'
        ? { type: 'fixed', organizationName: fixedOrganizationName }
        : organizationModeType === 'column'
          ? { type: 'column' }
          : { type: 'none' };
    const result = await commitMemberCsvImportAction({
      data: {
        csvText,
        mapping,
        organizationMode,
        expectedPreviewFingerprint: preview.previewFingerprint,
        confirmed: true,
      },
    });

    setIsBusy(false);

    if (!result.ok) {
      setMessage(result.error.message);
      setFieldErrors(result.error.fieldErrors ?? {});
      return;
    }

    setMessage(
      `Import committed: ${result.data.membersCreated} created, ${result.data.membersUpdated} updated, ${result.data.organizationsCreated} organizations created.`,
    );
    setPreview(null);
    await props.onCommitted();
  }

  return (
    <Paper
      component="section"
      elevation={0}
      sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 3 }}
    >
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Typography component="h2" variant="h5">
              CSV import preview
            </Typography>
            <Typography color="textSecondary" sx={{ mt: 0.5 }}>
              Stage member and organization changes before commit.
            </Typography>
          </Box>
          <Button
            component="label"
            startIcon={<UploadFileIcon />}
            variant="outlined"
          >
            Choose CSV
            <input
              accept=".csv,text/csv"
              hidden
              onChange={(event) => void loadFile(event.target.files?.[0])}
              type="file"
            />
          </Button>
        </Stack>

        {fileName ? (
          <Typography color="textSecondary" variant="body2">
            {fileName}
          </Typography>
        ) : null}

        {message ? (
          <Alert onClose={() => setMessage(null)} severity="warning">
            {message}
          </Alert>
        ) : null}

        {headers.length > 0 ? (
          <>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ alignItems: { md: 'center' } }}
            >
              <TextField
                label="Organization mode"
                onChange={(event) =>
                  setOrganizationModeType(
                    event.target
                      .value as CsvMemberImportOrganizationMode['type'],
                  )
                }
                select
                value={organizationModeType}
              >
                <MenuItem value="column">Column</MenuItem>
                <MenuItem value="fixed">Fixed</MenuItem>
                <MenuItem value="none">None</MenuItem>
              </TextField>
              {organizationModeType === 'fixed' ? (
                <TextField
                  error={Boolean(fieldErrors.organizationName)}
                  fullWidth
                  helperText={fieldErrors.organizationName}
                  label="Fixed organization"
                  onChange={(event) =>
                    setFixedOrganizationName(event.target.value)
                  }
                  value={fixedOrganizationName}
                />
              ) : null}
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
              }}
            >
              {mappingFields.map((field) => (
                <CsvMappingSelect
                  error={fieldErrors[field.key]}
                  headers={headers}
                  key={field.key}
                  label={field.label}
                  onChange={(value) =>
                    setMapping((current) => ({
                      ...current,
                      [field.key]: value || null,
                    }))
                  }
                  value={mapping[field.key] ?? ''}
                />
              ))}
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                disabled={isBusy}
                onClick={() => void previewImport()}
                startIcon={<PreviewIcon />}
                variant="contained"
              >
                Preview import
              </Button>
            </Stack>
          </>
        ) : null}

        {preview ? (
          <CsvImportPreviewResult
            isBusy={isBusy}
            onCommit={() => void commitImport()}
            preview={preview}
          />
        ) : null}
      </Stack>
    </Paper>
  );
}

function CsvMappingSelect(props: {
  error?: string;
  headers: string[];
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <TextField
      error={Boolean(props.error)}
      helperText={props.error}
      label={props.label}
      onChange={(event) => props.onChange(event.target.value)}
      select
      value={props.value}
    >
      <MenuItem value="">Not mapped</MenuItem>
      {props.headers.map((header) => (
        <MenuItem key={header} value={header}>
          {header}
        </MenuItem>
      ))}
    </TextField>
  );
}

function CsvImportPreviewResult(props: {
  isBusy: boolean;
  onCommit: () => void;
  preview: CsvMemberImportPreview;
}) {
  const { isBusy, onCommit, preview } = props;
  const canCommit =
    preview.summary.readyRows > 0 &&
    preview.summary.blockedRows === 0 &&
    preview.summary.reviewRows === 0;

  return (
    <Stack spacing={2}>
      <Divider />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <Chip label={`${preview.summary.readyRows} ready`} color="success" />
        <Chip label={`${preview.summary.blockedRows} blocked`} color="error" />
        <Chip
          label={`${preview.summary.reviewRows} review`}
          color="warning"
        />
        <Chip
          label={`${preview.summary.organizationsToCreate} new orgs`}
          color="primary"
          variant="outlined"
        />
      </Stack>

      {preview.newOrganizations.length > 0 ? (
        <Paper
          component="section"
          elevation={0}
          sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}
        >
          <Typography component="h3" variant="h6">
            Staged organizations
          </Typography>
          <Stack spacing={0.5} sx={{ mt: 1 }}>
            {preview.newOrganizations.map((organization) => (
              <Typography key={organization.nameNormalized} variant="body2">
                {organization.name} - rows {organization.rowNumbers.join(', ')}
              </Typography>
            ))}
          </Stack>
        </Paper>
      ) : null}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button
          disabled={!canCommit || isBusy}
          onClick={onCommit}
          variant="contained"
        >
          Commit import
        </Button>
        {!canCommit ? (
          <Typography color="textSecondary" variant="body2">
            Resolve blocked and review-required rows before committing.
          </Typography>
        ) : null}
      </Stack>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
      >
        <Table aria-label="CSV import preview" size="small">
          <TableHead>
            <TableRow>
              <TableCell>Row</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Member</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Organization</TableCell>
              <TableCell>Messages</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {preview.rows.map((row) => (
              <TableRow key={row.rowNumber}>
                <TableCell>{row.rowNumber}</TableCell>
                <TableCell>
                  <Chip
                    color={
                      row.status === 'ready'
                        ? 'success'
                        : row.status === 'blocked'
                          ? 'error'
                          : 'warning'
                    }
                    label={formatPreviewStatus(row.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{formatPreviewAction(row.action)}</TableCell>
                <TableCell>
                  {row.firstName} {row.lastName}
                </TableCell>
                <TableCell>{row.email ?? 'None'}</TableCell>
                <TableCell>{row.organizationName ?? 'None'}</TableCell>
                <TableCell>
                  {row.messages.length > 0 ? row.messages.join(' ') : 'None'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}

function formatPreviewStatus(status: CsvMemberImportPreview['rows'][number]['status']) {
  if (status === 'review_required') {
    return 'Review';
  }

  return status[0].toUpperCase() + status.slice(1);
}

function formatPreviewAction(action: CsvMemberImportPreview['rows'][number]['action']) {
  switch (action) {
    case 'create_member':
      return 'Create member';
    case 'update_member':
      return 'Update member';
    case 'skip':
      return 'Skip';
  }
}
