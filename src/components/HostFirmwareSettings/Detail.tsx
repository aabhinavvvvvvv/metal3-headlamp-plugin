import {
  ConditionsSection,
  DetailsGrid,
  EmptyContent,
  Loader,
  NameValueTable,
  SectionBox,
  SimpleTable,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router';
import { HostFirmwareSettings } from '../../resources/hostfirmwaresettings';

export function HostFirmwareSettingsDetail() {
  const { name, namespace } = useParams<{ name: string; namespace: string }>();

  if (!name) {
    return <EmptyContent color="error">Missing resource name</EmptyContent>;
  }

  return <HostFirmwareSettingsDetailContent name={name} namespace={namespace} />;
}

function HostFirmwareSettingsDetailContent({
  name,
  namespace,
}: {
  name: string;
  namespace?: string;
}) {
  const [item, itemError] = HostFirmwareSettings.useGet(name, namespace);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading HostFirmwareSettings {name}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading HostFirmwareSettings..." />;

  const spec = item.jsonData.spec;
  const status = item.jsonData.status;
  const currentSettings = status?.settings ?? {};
  const desiredSettings = spec?.settings ?? {};
  const settingKeys = Array.from(
    new Set([...Object.keys(currentSettings), ...Object.keys(desiredSettings)])
  ).sort();

  return (
    <DetailsGrid
      resourceType={HostFirmwareSettings}
      name={name}
      namespace={namespace}
      withEvents
      extraInfo={() => [
        {
          name: 'Settings Count',
          value: String(settingKeys.length),
        },
        {
          name: 'Last Updated',
          value: status?.lastUpdated ?? '-',
        },
        {
          name: 'Schema Reference',
          value: status?.schema?.name
            ? `${status.schema.namespace ?? item.metadata?.namespace}/${status.schema.name}`
            : '-',
          hide: !status?.schema?.name,
        },
      ]}
      extraSections={() => [
        {
          id: 'metal3.hfs-settings',
          section: (
            <SectionBox title="Firmware Settings">
              {settingKeys.length > 0 ? (
                <SimpleTable
                  columns={[
                    { label: 'Setting', getter: (row: { key: string }) => row.key },
                    { label: 'Current Value', getter: (row: { current: string }) => row.current || '-' },
                    { label: 'Desired Value', getter: (row: { desired: string }) => row.desired || '(unchanged)' },
                  ]}
                  data={settingKeys.map(key => ({
                    key,
                    current: String(currentSettings[key] ?? '-'),
                    desired: desiredSettings[key] !== undefined ? String(desiredSettings[key]) : '',
                  }))}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No firmware settings available.
                </Typography>
              )}
            </SectionBox>
          ),
        },
        {
          id: 'metal3.hfs-conditions',
          section: <ConditionsSection resource={item.jsonData} />,
        },
      ]}
    />
  );
}
