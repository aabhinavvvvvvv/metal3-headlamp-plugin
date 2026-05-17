import { Icon } from '@iconify/react';
import {
  registerKindIcon,
  registerKubeObjectGlance,
  registerRoute,
  registerSidebarEntry,
} from '@kinvolk/headlamp-plugin/lib';
import { EmptyContent, Loader } from '@kinvolk/headlamp-plugin/lib/components/common';
import { ResourceClasses } from '@kinvolk/headlamp-plugin/lib/k8s';
import CustomResourceDefinition from '@kinvolk/headlamp-plugin/lib/k8s/crd';
import { BareMetalHostGlance } from './components/BareMetalHost/Glance';
import { BareMetalHostDetail } from './components/BareMetalHost/Detail';
import { BareMetalHostList } from './components/BareMetalHost/List';
import { HardwareDataDetail } from './components/HardwareData/Detail';
import { HardwareDataList } from './components/HardwareData/List';
import { HostFirmwareSettingsDetail } from './components/HostFirmwareSettings/Detail';
import { HostFirmwareSettingsList } from './components/HostFirmwareSettings/List';
import { BareMetalHost } from './resources/baremetalhost';
import { HardwareData } from './resources/hardwaredata';
import { HostFirmwareSettings } from './resources/hostfirmwaresettings';

// ─── Route wrapper ────────────────────────────────────────────────────────────
// Checks whether the BareMetalHost CRD is installed before rendering plugin pages.
// If the CRD is absent (Metal3 not installed), shows a clear "not installed" message.
function Metal3RouteWrapper({ children }: { children: React.ReactNode }) {
  const [crd, error] = CustomResourceDefinition.useGet(BareMetalHost.crdName);
  if (error) {
    return (
      <EmptyContent>
        Metal3 does not appear to be installed on this cluster. The{' '}
        <strong>BareMetalHost</strong> CRD was not found.
      </EmptyContent>
    );
  }
  if (!crd) return <Loader title="Detecting Metal3..." />;
  return <>{children}</>;
}

// ─── Registration config ──────────────────────────────────────────────────────
interface ResourceRegistrationConfig {
  name: string;
  kind: string;
  path: string;
  DetailComponent: React.ComponentType<any>;
  ListComponent: React.ComponentType<any>;
  icon: string;
  hasNamespace?: boolean;
  section?: string;
}

function registerMetal3Resource(config: ResourceRegistrationConfig) {
  const {
    name,
    kind,
    path,
    DetailComponent,
    ListComponent,
    icon,
    hasNamespace = true,
    section = 'Metal3',
  } = config;

  // Sidebar entry under the Metal3 parent
  registerSidebarEntry({
    name,
    url: `/metal3/${path}`,
    parent: section,
    label: name,
  });

  // Detail route: /metal3/<path>/:namespace/:name or /metal3/<path>/:name
  registerRoute({
    path: `/metal3/${path}/${hasNamespace ? ':namespace/:name' : ':name'}`,
    sidebar: name,
    name: `${path}-detail`,
    component: () => (
      <Metal3RouteWrapper>
        <DetailComponent />
      </Metal3RouteWrapper>
    ),
  });

  // List route: /metal3/<path>
  registerRoute({
    path: `/metal3/${path}`,
    sidebar: name,
    name: `${path}-list`,
    component: () => (
      <Metal3RouteWrapper>
        <ListComponent />
      </Metal3RouteWrapper>
    ),
  });

  // Kind icon for use in built-in resource views and cross-links
  registerKindIcon(kind, {
    icon: (
      <Icon
        icon={icon}
        width="70%"
        height="70%"
        style={{ color: 'rgb(50, 108, 229)' }}
      />
    ),
  });
}

// ─── Top-level sidebar entry ──────────────────────────────────────────────────
registerSidebarEntry({
  name: 'Metal3',
  url: '/metal3/baremetalhosts',
  icon: 'mdi:server',
  parent: null,
  label: 'Metal3',
});

// ─── Sidebar sections ─────────────────────────────────────────────────────────
registerSidebarEntry({
  parent: 'Metal3',
  name: 'metal3-hosts',
  label: 'Hosts',
  url: '/metal3/baremetalhosts',
  icon: 'mdi:server-network',
});

registerSidebarEntry({
  parent: 'Metal3',
  name: 'metal3-inventory',
  label: 'Hardware Inventory',
  url: '/metal3/hardwaredata',
  icon: 'mdi:chip',
});

registerSidebarEntry({
  parent: 'Metal3',
  name: 'metal3-firmware',
  label: 'Firmware',
  url: '/metal3/hostfirmwaresettings',
  icon: 'mdi:memory',
});

// ─── Resource registration ────────────────────────────────────────────────────
const metal3Resources: ResourceRegistrationConfig[] = [
  {
    name: 'Bare Metal Hosts',
    kind: 'BareMetalHost',
    path: 'baremetalhosts',
    DetailComponent: BareMetalHostDetail,
    ListComponent: BareMetalHostList,
    icon: 'mdi:server',
    section: 'metal3-hosts',
  },
  {
    name: 'Hardware Data',
    kind: 'HardwareData',
    path: 'hardwaredata',
    DetailComponent: HardwareDataDetail,
    ListComponent: HardwareDataList,
    icon: 'mdi:chip',
    section: 'metal3-inventory',
  },
  {
    name: 'Firmware Settings',
    kind: 'HostFirmwareSettings',
    path: 'hostfirmwaresettings',
    DetailComponent: HostFirmwareSettingsDetail,
    ListComponent: HostFirmwareSettingsList,
    icon: 'mdi:memory',
    section: 'metal3-firmware',
  },
];

metal3Resources.forEach(registerMetal3Resource);

// ─── Resource class registration ─────────────────────────────────────────────
// Registers Metal3 resource classes so cross-resource links in built-in views work.
Object.assign(ResourceClasses, {
  BareMetalHost,
  HardwareData,
  HostFirmwareSettings,
});

// ─── Glance cards (on-hover tooltips in the resource map) ────────────────────
registerKubeObjectGlance({
  id: 'metal3-baremetalhost-glance',
  component: BareMetalHostGlance,
});
