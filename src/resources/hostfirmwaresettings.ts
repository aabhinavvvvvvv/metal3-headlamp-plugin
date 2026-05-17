import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { BareMetalHostCondition } from './baremetalhost';

const METAL3_GROUP = 'metal3.io';
const METAL3_VERSION = 'v1alpha1';

export interface HostFirmwareSettingsSpec {
  settings?: Record<string, string | number>;
}

export interface HostFirmwareSettingsStatus {
  settings?: Record<string, string>;
  conditions?: BareMetalHostCondition[];
  lastUpdated?: string;
  schema?: {
    name?: string;
    namespace?: string;
  };
}

export interface HostFirmwareSettingsInterface extends KubeObjectInterface {
  spec?: HostFirmwareSettingsSpec;
  status?: HostFirmwareSettingsStatus;
}

export class HostFirmwareSettings extends KubeObject<HostFirmwareSettingsInterface> {
  static readonly apiName = 'hostfirmwaresettings';
  static apiVersion = `${METAL3_GROUP}/${METAL3_VERSION}`;
  static readonly crdName = 'hostfirmwaresettings.metal3.io';
  static readonly isNamespaced = true;
  static readonly kind = 'HostFirmwareSettings';

  static get detailsRoute() {
    return '/metal3/hostfirmwaresettings/:namespace/:name';
  }

  get spec(): HostFirmwareSettingsSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): HostFirmwareSettingsStatus | undefined {
    return this.jsonData.status;
  }

  get conditions(): BareMetalHostCondition[] | undefined {
    return this.jsonData.status?.conditions;
  }

  get currentSettings(): Record<string, string> | undefined {
    return this.jsonData.status?.settings;
  }

  get desiredSettings(): Record<string, string | number> | undefined {
    return this.jsonData.spec?.settings;
  }
}
