import {
  ConditionsSection,
  DetailsGrid,
  EmptyContent,
  Loader,
  NameValueTable,
  SectionBox,
  SimpleTable,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router';
import { BareMetalHost, NIC, Storage } from '../../resources/baremetalhost';
import {
  formatBytes,
  formatClockSpeed,
  formatMebibytes,
  getCondition,
  getProvisioningStateStatus,
  renderConditionStatus,
} from '../common/util';

// All 13 provisioning states in the order they occur, used to render the state machine visual.
const PROVISIONING_STATES_ORDERED = [
  'unmanaged',
  'registering',
  'inspecting',
  'preparing',
  'available',
  'provisioning',
  'provisioned',
  'deprovisioning',
  'deleting',
] as const;

interface StateFlowProps {
  currentState: string | undefined;
  operationalStatus: string | undefined;
}

// Renders the provisioning state machine as a horizontal breadcrumb-style flow,
// highlighting the current state. This is one of the key visual features that makes
// the Metal3 plugin useful for operators tracking host lifecycle.
function ProvisioningStateMachine({ currentState, operationalStatus }: StateFlowProps) {
  const isError = operationalStatus === 'error';

  return (
    <Box display="flex" flexWrap="wrap" gap={0.5} alignItems="center">
      {PROVISIONING_STATES_ORDERED.map((state, i) => {
        const isCurrent = currentState === state;
        const statusColor = isCurrent
          ? getProvisioningStateStatus(state as any, operationalStatus as any)
          : '';

        return (
          <Box key={state} display="flex" alignItems="center" gap={0.5}>
            {i > 0 && (
              <Typography variant="caption" sx={{ color: 'text.disabled', mx: 0.25 }}>
                →
              </Typography>
            )}
            <StatusLabel
              status={isCurrent ? statusColor : ''}
              sx={{ opacity: isCurrent ? 1 : 0.4, fontWeight: isCurrent ? 600 : 400 }}
            >
              {state}
            </StatusLabel>
          </Box>
        );
      })}
      {isError && (
        <Box display="flex" alignItems="center" gap={0.5}>
          <Typography variant="caption" sx={{ color: 'text.disabled', mx: 0.25 }}>
            →
          </Typography>
          <StatusLabel status="error">error</StatusLabel>
        </Box>
      )}
    </Box>
  );
}

function NICsTable({ nics }: { nics: NIC[] }) {
  if (!nics.length) {
    return <Typography variant="body2" color="text.secondary">No NICs detected</Typography>;
  }
  return (
    <SimpleTable
      columns={[
        { label: 'Name', getter: (nic: NIC) => nic.name ?? '-' },
        { label: 'MAC', getter: (nic: NIC) => nic.mac ?? '-' },
        { label: 'IP', getter: (nic: NIC) => nic.ip ?? '-' },
        { label: 'Speed (Gbps)', getter: (nic: NIC) => nic.speedGbps !== undefined ? String(nic.speedGbps) : '-' },
        { label: 'Model', getter: (nic: NIC) => nic.model ?? '-' },
        { label: 'PXE', getter: (nic: NIC) => nic.pxe ? 'Yes' : 'No' },
      ]}
      data={nics}
    />
  );
}

function StorageTable({ disks }: { disks: Storage[] }) {
  if (!disks.length) {
    return <Typography variant="body2" color="text.secondary">No storage devices detected</Typography>;
  }
  return (
    <SimpleTable
      columns={[
        { label: 'Name', getter: (d: Storage) => d.name ?? '-' },
        { label: 'Type', getter: (d: Storage) => d.type ?? '-' },
        { label: 'Size', getter: (d: Storage) => formatBytes(d.sizeBytes) },
        { label: 'Vendor', getter: (d: Storage) => d.vendor ?? '-' },
        { label: 'Model', getter: (d: Storage) => d.model ?? '-' },
        { label: 'Serial', getter: (d: Storage) => d.serialNumber ?? '-' },
        { label: 'Rotational', getter: (d: Storage) => d.rotational ? 'Yes' : 'No' },
      ]}
      data={disks}
    />
  );
}

export function BareMetalHostDetail() {
  const { name, namespace } = useParams<{ name: string; namespace: string }>();

  if (!name) {
    return <EmptyContent color="error">Missing resource name</EmptyContent>;
  }

  return <BareMetalHostDetailContent name={name} namespace={namespace} />;
}

function BareMetalHostDetailContent({
  name,
  namespace,
}: {
  name: string;
  namespace?: string;
}) {
  const [item, itemError] = BareMetalHost.useGet(name, namespace);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading BareMetalHost {name}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading BareMetalHost..." />;

  const spec = item.jsonData.spec;
  const status = item.jsonData.status;
  const provisioning = status?.provisioning;
  const hardware = status?.hardware;
  const conditions = status?.conditions ?? [];

  const readyCondition = getCondition(conditions, 'Ready');
  const manageableCondition = getCondition(conditions, 'Manageable');
  const provisionedCondition = getCondition(conditions, 'Provisioned');

  return (
    <DetailsGrid
      resourceType={BareMetalHost}
      name={name}
      namespace={namespace}
      withEvents
      extraInfo={() => [
        {
          name: 'Provisioning State',
          value: (
            <StatusLabel
              status={getProvisioningStateStatus(provisioning?.state, status?.operationalStatus)}
            >
              {provisioning?.state || 'unknown'}
            </StatusLabel>
          ),
          priority: 1,
        },
        {
          name: 'Operational Status',
          value: status?.operationalStatus ? (
            <StatusLabel status={status.operationalStatus === 'error' ? 'error' : status.operationalStatus === 'OK' ? 'success' : 'warning'}>
              {status.operationalStatus}
            </StatusLabel>
          ) : '-',
        },
        {
          name: 'Online (Desired)',
          value: (
            <StatusLabel status={spec?.online ? 'success' : 'warning'}>
              {String(spec?.online ?? false)}
            </StatusLabel>
          ),
        },
        {
          name: 'Powered On (Actual)',
          value: status?.poweredOn !== undefined ? (
            <StatusLabel status={status.poweredOn ? 'success' : 'warning'}>
              {String(status.poweredOn)}
            </StatusLabel>
          ) : '-',
        },
        {
          name: 'Ready',
          value: renderConditionStatus(readyCondition),
          hide: !readyCondition,
        },
        {
          name: 'Manageable',
          value: renderConditionStatus(manageableCondition),
          hide: !manageableCondition,
        },
        {
          name: 'Provisioned',
          value: renderConditionStatus(provisionedCondition),
          hide: !provisionedCondition,
        },
        {
          name: 'BMC Address',
          value: spec?.bmc?.address ?? '-',
        },
        {
          name: 'Boot Mode',
          value: provisioning?.bootMode ?? spec?.bootMode ?? '-',
        },
        {
          name: 'Architecture',
          value: spec?.architecture ?? '-',
        },
        {
          name: 'Consumer',
          value: spec?.consumerRef
            ? `${spec.consumerRef.kind ?? 'Unknown'}/${spec.consumerRef.name ?? '-'}`
            : '-',
        },
        {
          name: 'Externally Provisioned',
          value: String(spec?.externallyProvisioned ?? false),
        },
        {
          name: 'Boot MAC Address',
          value: spec?.bootMACAddress ?? '-',
          hide: !spec?.bootMACAddress,
        },
        {
          name: 'Description',
          value: spec?.description ?? '-',
          hide: !spec?.description,
        },
        {
          name: 'Ironic Node ID',
          value: provisioning?.ID ?? '-',
          hide: !provisioning?.ID,
        },
        {
          name: 'Error Count',
          value: status?.errorCount !== undefined ? String(status.errorCount) : '-',
          hide: !status?.errorCount,
        },
      ]}
      extraSections={() => {
        const sections = [];

        // Provisioning State Machine — the full lifecycle flow with current state highlighted
        sections.push({
          id: 'metal3.state-machine',
          section: (
            <SectionBox title="Provisioning State Machine">
              <ProvisioningStateMachine
                currentState={provisioning?.state}
                operationalStatus={status?.operationalStatus}
              />
            </SectionBox>
          ),
        });

        // Error section — only shown when there is an active error
        if (status?.errorMessage || status?.errorType) {
          sections.push({
            id: 'metal3.error',
            section: (
              <SectionBox title="Error Details">
                <NameValueTable
                  rows={[
                    { name: 'Error Type', value: status?.errorType ?? '-' },
                    { name: 'Error Message', value: status?.errorMessage ?? '-' },
                    { name: 'Error Count', value: String(status?.errorCount ?? 0) },
                  ]}
                />
              </SectionBox>
            ),
          });
        }

        // BMC Details section
        sections.push({
          id: 'metal3.bmc',
          section: (
            <SectionBox title="BMC Details">
              <NameValueTable
                rows={[
                  { name: 'Address', value: spec?.bmc?.address ?? '-' },
                  { name: 'Credentials Secret', value: spec?.bmc?.credentialsName ?? '-' },
                  {
                    name: 'Skip TLS Verification',
                    value: String(spec?.bmc?.disableCertificateVerification ?? false),
                  },
                  {
                    name: 'Last Validated Credentials',
                    value: status?.goodCredentials?.credentials?.name ?? '-',
                  },
                  {
                    name: 'Credentials Version',
                    value: status?.goodCredentials?.credentialsVersion ?? '-',
                    hide: !status?.goodCredentials?.credentialsVersion,
                  },
                ]}
              />
            </SectionBox>
          ),
        });

        // Image section — only shown when an image is set
        if (spec?.image?.url || provisioning?.image?.url) {
          const img = provisioning?.image?.url ? provisioning.image : spec?.image;
          sections.push({
            id: 'metal3.image',
            section: (
              <SectionBox title="Image">
                <NameValueTable
                  rows={[
                    { name: 'URL', value: img?.url ?? '-' },
                    { name: 'Checksum', value: img?.checksum ?? '-', hide: !img?.checksum },
                    { name: 'Checksum Type', value: img?.checksumType ?? '-', hide: !img?.checksumType },
                    { name: 'Format', value: img?.format ?? '-', hide: !img?.format },
                  ]}
                />
              </SectionBox>
            ),
          });
        }

        // Hardware Details — from status.hardware (deprecated inline) or shown with note to check HardwareData CRD
        if (hardware) {
          sections.push({
            id: 'metal3.hardware',
            section: (
              <SectionBox title="Hardware Details">
                <NameValueTable
                  rows={[
                    { name: 'Hostname', value: hardware.hostname ?? '-' },
                    { name: 'RAM', value: formatMebibytes(hardware.ramMebibytes) },
                    { name: 'CPU Architecture', value: hardware.cpu?.arch ?? '-' },
                    { name: 'CPU Model', value: hardware.cpu?.model ?? '-' },
                    { name: 'CPU Count', value: String(hardware.cpu?.count ?? '-') },
                    { name: 'CPU Clock Speed', value: formatClockSpeed(hardware.cpu?.clockMegahertz) },
                    { name: 'System Vendor', value: hardware.systemVendor?.manufacturer ?? '-' },
                    { name: 'Product Name', value: hardware.systemVendor?.productName ?? '-' },
                    { name: 'Serial Number', value: hardware.systemVendor?.serialNumber ?? '-', hide: !hardware.systemVendor?.serialNumber },
                    { name: 'BIOS Version', value: hardware.firmware?.bios?.version ?? '-', hide: !hardware.firmware?.bios?.version },
                    { name: 'BIOS Vendor', value: hardware.firmware?.bios?.vendor ?? '-', hide: !hardware.firmware?.bios?.vendor },
                    { name: 'BIOS Date', value: hardware.firmware?.bios?.date ?? '-', hide: !hardware.firmware?.bios?.date },
                  ]}
                />
                {hardware.nics && hardware.nics.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                      Network Interfaces ({hardware.nics.length})
                    </Typography>
                    <NICsTable nics={hardware.nics} />
                  </Box>
                )}
                {hardware.storage && hardware.storage.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                      Storage Devices ({hardware.storage.length})
                    </Typography>
                    <StorageTable disks={hardware.storage} />
                  </Box>
                )}
              </SectionBox>
            ),
          });
        } else {
          // HardwareData CRD reference note (hardware details live in a separate CRD after inspection)
          sections.push({
            id: 'metal3.hardware-ref',
            section: (
              <SectionBox title="Hardware Details">
                <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                  Hardware details are stored in a separate <strong>HardwareData</strong> resource
                  created after inspection. Check for a HardwareData resource with the same name
                  as this host.
                </Typography>
              </SectionBox>
            ),
          });
        }

        // Root Device Hints section
        if (spec?.rootDeviceHints) {
          const hints = spec.rootDeviceHints;
          sections.push({
            id: 'metal3.root-device-hints',
            section: (
              <SectionBox title="Root Device Hints">
                <NameValueTable
                  rows={[
                    { name: 'Device Name', value: hints.deviceName ?? '-', hide: !hints.deviceName },
                    { name: 'Model', value: hints.model ?? '-', hide: !hints.model },
                    { name: 'Vendor', value: hints.vendor ?? '-', hide: !hints.vendor },
                    { name: 'Serial Number', value: hints.serialNumber ?? '-', hide: !hints.serialNumber },
                    { name: 'Min Size (GiB)', value: hints.minSizeGigabytes !== undefined ? String(hints.minSizeGigabytes) : '-', hide: hints.minSizeGigabytes === undefined },
                    { name: 'Rotational', value: hints.rotational !== undefined ? String(hints.rotational) : '-', hide: hints.rotational === undefined },
                    { name: 'WWN', value: hints.wwn ?? '-', hide: !hints.wwn },
                    { name: 'HCTL', value: hints.hctl ?? '-', hide: !hints.hctl },
                  ]}
                />
              </SectionBox>
            ),
          });
        }

        // Operation History section
        if (status?.operationHistory) {
          const history = status.operationHistory;
          const hasAnyHistory =
            history.register?.start ||
            history.inspect?.start ||
            history.provision?.start ||
            history.deprovision?.start;

          if (hasAnyHistory) {
            sections.push({
              id: 'metal3.operation-history',
              section: (
                <SectionBox title="Operation History">
                  <NameValueTable
                    rows={[
                      { name: 'Registration Start', value: history.register?.start ?? '-', hide: !history.register?.start },
                      { name: 'Registration End', value: history.register?.end ?? '-', hide: !history.register?.end },
                      { name: 'Inspection Start', value: history.inspect?.start ?? '-', hide: !history.inspect?.start },
                      { name: 'Inspection End', value: history.inspect?.end ?? '-', hide: !history.inspect?.end },
                      { name: 'Provisioning Start', value: history.provision?.start ?? '-', hide: !history.provision?.start },
                      { name: 'Provisioning End', value: history.provision?.end ?? '-', hide: !history.provision?.end },
                      { name: 'Deprovisioning Start', value: history.deprovision?.start ?? '-', hide: !history.deprovision?.start },
                      { name: 'Deprovisioning End', value: history.deprovision?.end ?? '-', hide: !history.deprovision?.end },
                    ]}
                  />
                </SectionBox>
              ),
            });
          }
        }

        // Conditions section — uses Headlamp's built-in ConditionsSection component
        sections.push({
          id: 'metal3.conditions',
          section: <ConditionsSection resource={item.jsonData} />,
        });

        return sections;
      }}
    />
  );
}
