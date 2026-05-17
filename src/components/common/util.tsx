import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import type { ReactNode } from 'react';
import type { BareMetalHostCondition, OperationalStatus, ProvisioningState } from '../../resources/baremetalhost';

// Maps Metal3 provisioning states to Headlamp StatusLabel colors.
// States: available/ready/provisioned/externally provisioned → success (green)
//         active transitions (provisioning, deprovisioning, inspecting, etc.) → warning (yellow)
//         error operational status → error (red)
//         unknown/unmanaged → '' (neutral)
export function getProvisioningStateStatus(
  state: ProvisioningState | undefined,
  operationalStatus?: OperationalStatus
): 'success' | 'warning' | 'error' | '' {
  if (operationalStatus === 'error') return 'error';
  if (!state) return '';
  switch (state) {
    case 'available':
    case 'ready':
    case 'provisioned':
    case 'externally provisioned':
      return 'success';
    case 'provisioning':
    case 'deprovisioning':
    case 'inspecting':
    case 'preparing':
    case 'registering':
    case 'deleting':
    case 'powering off before delete':
    case 'match profile':
      return 'warning';
    case 'unmanaged':
      return 'error';
    default:
      return '';
  }
}

// Formats bytes into a human-readable string (GiB, MiB, etc.)
export function formatBytes(bytes: number | undefined): string {
  if (bytes === undefined || bytes === 0) return '-';
  const gib = bytes / (1024 * 1024 * 1024);
  if (gib >= 1) return `${gib.toFixed(1)} GiB`;
  const mib = bytes / (1024 * 1024);
  if (mib >= 1) return `${mib.toFixed(1)} MiB`;
  const kib = bytes / 1024;
  return `${kib.toFixed(1)} KiB`;
}

// Formats mebibytes into a human-readable string (GiB, MiB)
export function formatMebibytes(mib: number | undefined): string {
  if (mib === undefined) return '-';
  if (mib >= 1024) return `${(mib / 1024).toFixed(1)} GiB`;
  return `${mib} MiB`;
}

// Formats CPU clock speed from MHz to GHz if large enough
export function formatClockSpeed(mhz: number | undefined): string {
  if (mhz === undefined) return '-';
  if (mhz >= 1000) return `${(mhz / 1000).toFixed(2)} GHz`;
  return `${mhz} MHz`;
}

// Renders a BareMetalHost condition status as a color-coded chip.
export function renderConditionStatus(
  condition: BareMetalHostCondition | undefined
): ReactNode {
  if (!condition) return '-';
  if (condition.status === 'Unknown') {
    return <StatusLabel status="warning">Unknown</StatusLabel>;
  }
  const isTrue = condition.status === 'True';
  return <StatusLabel status={isTrue ? 'success' : 'error'}>{condition.status}</StatusLabel>;
}

// Finds a condition by type from a conditions array.
export function getCondition(
  conditions: BareMetalHostCondition[] | undefined,
  type: string
): BareMetalHostCondition | undefined {
  return conditions?.find(c => c.type === type);
}
