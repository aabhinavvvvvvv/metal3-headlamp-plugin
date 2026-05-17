import {
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { BareMetalHost } from '../../resources/baremetalhost';
import { getProvisioningStateStatus } from '../common/util';

export function BareMetalHostList() {
  return (
    <ResourceListView
      title="Bare Metal Hosts"
      resourceClass={BareMetalHost}
      columns={[
        'name',
        'namespace',
        {
          id: 'state',
          label: 'Provisioning State',
          getValue: item => item.jsonData.status?.provisioning?.state ?? '-',
          render: item => {
            const state = item.jsonData.status?.provisioning?.state;
            const opStatus = item.jsonData.status?.operationalStatus;
            const label = state || 'unknown';
            return (
              <StatusLabel status={getProvisioningStateStatus(state, opStatus)}>
                {label}
              </StatusLabel>
            );
          },
        },
        {
          id: 'bmc',
          label: 'BMC Address',
          getValue: item => item.jsonData.spec?.bmc?.address ?? '-',
        },
        {
          id: 'consumer',
          label: 'Consumer',
          getValue: item => item.jsonData.spec?.consumerRef?.name ?? '-',
        },
        {
          id: 'online',
          label: 'Online',
          getValue: item => String(item.jsonData.spec?.online ?? false),
          render: item => {
            const online = item.jsonData.spec?.online;
            return (
              <StatusLabel status={online ? 'success' : 'warning'}>
                {online ? 'true' : 'false'}
              </StatusLabel>
            );
          },
        },
        {
          id: 'powered',
          label: 'Powered On',
          getValue: item => String(item.jsonData.status?.poweredOn ?? false),
          render: item => {
            const poweredOn = item.jsonData.status?.poweredOn;
            if (poweredOn === undefined) return <>-</>;
            return (
              <StatusLabel status={poweredOn ? 'success' : 'warning'}>
                {poweredOn ? 'true' : 'false'}
              </StatusLabel>
            );
          },
        },
        'age',
      ]}
    />
  );
}
