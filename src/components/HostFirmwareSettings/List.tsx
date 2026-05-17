import {
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { HostFirmwareSettings } from '../../resources/hostfirmwaresettings';
import { getCondition } from '../common/util';

export function HostFirmwareSettingsList() {
  return (
    <ResourceListView
      title="Host Firmware Settings"
      resourceClass={HostFirmwareSettings}
      columns={[
        'name',
        'namespace',
        {
          id: 'settings-count',
          label: 'Settings',
          getValue: item => {
            const count = Object.keys(item.jsonData.status?.settings ?? {}).length;
            return String(count);
          },
        },
        {
          id: 'ready',
          label: 'Ready',
          getValue: item => {
            const cond = getCondition(item.jsonData.status?.conditions as any, 'Ready');
            return cond?.status ?? '-';
          },
          render: item => {
            const cond = getCondition(item.jsonData.status?.conditions as any, 'Ready');
            if (!cond) return <>-</>;
            const isReady = cond.status === 'True';
            return (
              <StatusLabel status={isReady ? 'success' : cond.status === 'Unknown' ? 'warning' : 'error'}>
                {cond.status}
              </StatusLabel>
            );
          },
        },
        {
          id: 'last-updated',
          label: 'Last Updated',
          getValue: item => item.jsonData.status?.lastUpdated ?? '-',
        },
        'age',
      ]}
    />
  );
}
