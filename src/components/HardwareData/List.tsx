import { ResourceListView } from '@kinvolk/headlamp-plugin/lib/components/common';
import { HardwareData } from '../../resources/hardwaredata';
import { formatClockSpeed, formatMebibytes } from '../common/util';

export function HardwareDataList() {
  return (
    <ResourceListView
      title="Hardware Data"
      resourceClass={HardwareData}
      columns={[
        'name',
        'namespace',
        {
          id: 'hostname',
          label: 'Hostname',
          getValue: item => item.jsonData.spec?.hardware?.hostname ?? '-',
        },
        {
          id: 'cpu',
          label: 'CPU',
          getValue: item => {
            const cpu = item.jsonData.spec?.hardware?.cpu;
            if (!cpu) return '-';
            return `${cpu.count ?? '?'}x ${cpu.arch ?? '-'} @ ${formatClockSpeed(cpu.clockMegahertz)}`;
          },
        },
        {
          id: 'ram',
          label: 'RAM',
          getValue: item => formatMebibytes(item.jsonData.spec?.hardware?.ramMebibytes),
        },
        {
          id: 'nics',
          label: 'NICs',
          getValue: item => String(item.jsonData.spec?.hardware?.nics?.length ?? 0),
        },
        {
          id: 'disks',
          label: 'Disks',
          getValue: item => String(item.jsonData.spec?.hardware?.storage?.length ?? 0),
        },
        {
          id: 'vendor',
          label: 'Vendor',
          getValue: item => item.jsonData.spec?.hardware?.systemVendor?.manufacturer ?? '-',
        },
        'age',
      ]}
    />
  );
}
