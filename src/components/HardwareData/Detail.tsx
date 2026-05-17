import {
  DetailsGrid,
  EmptyContent,
  Loader,
  NameValueTable,
  SectionBox,
  SimpleTable,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router';
import { HardwareData } from '../../resources/hardwaredata';
import { NIC, Storage } from '../../resources/baremetalhost';
import { formatBytes, formatClockSpeed, formatMebibytes } from '../common/util';

export function HardwareDataDetail() {
  const { name, namespace } = useParams<{ name: string; namespace: string }>();

  if (!name) {
    return <EmptyContent color="error">Missing resource name</EmptyContent>;
  }

  return <HardwareDataDetailContent name={name} namespace={namespace} />;
}

function HardwareDataDetailContent({ name, namespace }: { name: string; namespace?: string }) {
  const [item, itemError] = HardwareData.useGet(name, namespace);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading HardwareData {name}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading HardwareData..." />;

  const hw = item.jsonData.spec?.hardware;

  return (
    <DetailsGrid
      resourceType={HardwareData}
      name={name}
      namespace={namespace}
      withEvents
      extraInfo={() => [
        { name: 'Hostname', value: hw?.hostname ?? '-' },
        { name: 'RAM', value: formatMebibytes(hw?.ramMebibytes) },
        { name: 'CPU Count', value: String(hw?.cpu?.count ?? '-') },
        { name: 'CPU Architecture', value: hw?.cpu?.arch ?? '-' },
        { name: 'CPU Clock Speed', value: formatClockSpeed(hw?.cpu?.clockMegahertz) },
        { name: 'NICs', value: String(hw?.nics?.length ?? 0) },
        { name: 'Disks', value: String(hw?.storage?.length ?? 0) },
      ]}
      extraSections={() => {
        if (!hw) {
          return [
            {
              id: 'metal3.hd-empty',
              section: (
                <SectionBox title="Hardware Details">
                  <Typography variant="body2" color="text.secondary">
                    No hardware data available yet. Hardware is populated after host inspection.
                  </Typography>
                </SectionBox>
              ),
            },
          ];
        }

        return [
          {
            id: 'metal3.hd-cpu',
            section: (
              <SectionBox title="CPU">
                <NameValueTable
                  rows={[
                    { name: 'Architecture', value: hw.cpu?.arch ?? '-' },
                    { name: 'Model', value: hw.cpu?.model ?? '-' },
                    { name: 'Count', value: String(hw.cpu?.count ?? '-') },
                    { name: 'Clock Speed', value: formatClockSpeed(hw.cpu?.clockMegahertz) },
                    {
                      name: 'Flags',
                      value: hw.cpu?.flags?.length
                        ? hw.cpu.flags.join(', ')
                        : '-',
                      hide: !hw.cpu?.flags?.length,
                    },
                  ]}
                />
              </SectionBox>
            ),
          },
          {
            id: 'metal3.hd-system',
            section: (
              <SectionBox title="System Vendor">
                <NameValueTable
                  rows={[
                    { name: 'Manufacturer', value: hw.systemVendor?.manufacturer ?? '-' },
                    { name: 'Product Name', value: hw.systemVendor?.productName ?? '-' },
                    { name: 'Serial Number', value: hw.systemVendor?.serialNumber ?? '-' },
                  ]}
                />
              </SectionBox>
            ),
          },
          {
            id: 'metal3.hd-firmware',
            section: (
              <SectionBox title="Firmware">
                <NameValueTable
                  rows={[
                    { name: 'BIOS Vendor', value: hw.firmware?.bios?.vendor ?? '-' },
                    { name: 'BIOS Version', value: hw.firmware?.bios?.version ?? '-' },
                    { name: 'BIOS Date', value: hw.firmware?.bios?.date ?? '-' },
                  ]}
                />
              </SectionBox>
            ),
          },
          {
            id: 'metal3.hd-nics',
            section: (
              <SectionBox title={`Network Interfaces (${hw.nics?.length ?? 0})`}>
                {hw.nics && hw.nics.length > 0 ? (
                  <SimpleTable
                    columns={[
                      { label: 'Name', getter: (nic: NIC) => nic.name ?? '-' },
                      { label: 'MAC', getter: (nic: NIC) => nic.mac ?? '-' },
                      { label: 'IP', getter: (nic: NIC) => nic.ip ?? '-' },
                      { label: 'Speed (Gbps)', getter: (nic: NIC) => nic.speedGbps !== undefined ? String(nic.speedGbps) : '-' },
                      { label: 'Model', getter: (nic: NIC) => nic.model ?? '-' },
                      { label: 'PXE', getter: (nic: NIC) => nic.pxe ? 'Yes' : 'No' },
                      { label: 'PCI Address', getter: (nic: NIC) => nic.pciAddress ?? '-' },
                    ]}
                    data={hw.nics}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">No NICs</Typography>
                )}
              </SectionBox>
            ),
          },
          {
            id: 'metal3.hd-storage',
            section: (
              <SectionBox title={`Storage Devices (${hw.storage?.length ?? 0})`}>
                {hw.storage && hw.storage.length > 0 ? (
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
                    data={hw.storage}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">No storage devices</Typography>
                )}
              </SectionBox>
            ),
          },
        ];
      }}
    />
  );
}
