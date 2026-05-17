import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import Box from '@mui/material/Box';
import { BareMetalHost } from '../../resources/baremetalhost';
import { getCondition, getProvisioningStateStatus } from '../common/util';

export function BareMetalHostGlance({ node }: { node: GraphNode }) {
  if (node.kubeObject?.kind !== BareMetalHost.kind) {
    return null;
  }

  const data = node.kubeObject.jsonData;
  const state = data.status?.provisioning?.state;
  const opStatus = data.status?.operationalStatus;
  const bmc = data.spec?.bmc?.address;
  const poweredOn = data.status?.poweredOn;
  const consumer = data.spec?.consumerRef?.name;
  const conditions = data.status?.conditions;
  const readyCondition = getCondition(conditions, 'Ready');
  const isReady = readyCondition?.status === 'True';

  return (
    <Box display="flex" gap={1} alignItems="center" mt={2} flexWrap="wrap" key="bmh-glance">
      <StatusLabel status={getProvisioningStateStatus(state, opStatus)}>
        {state || 'unknown'}
      </StatusLabel>
      {bmc && <StatusLabel status="">{`BMC: ${bmc}`}</StatusLabel>}
      {poweredOn !== undefined && (
        <StatusLabel status={poweredOn ? 'success' : 'warning'}>
          {poweredOn ? 'Powered On' : 'Powered Off'}
        </StatusLabel>
      )}
      {consumer && <StatusLabel status="">{`Consumer: ${consumer}`}</StatusLabel>}
      {readyCondition && (
        <StatusLabel status={isReady ? 'success' : 'error'}>
          {isReady ? 'Ready' : 'Not Ready'}
        </StatusLabel>
      )}
      {opStatus === 'error' && data.status?.errorMessage && (
        <StatusLabel status="error">{`Error: ${data.status.errorMessage}`}</StatusLabel>
      )}
    </Box>
  );
}
