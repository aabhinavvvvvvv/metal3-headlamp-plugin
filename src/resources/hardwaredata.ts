import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';
import { CPU, HardwareDetails, NIC, Storage } from './baremetalhost';

const METAL3_GROUP = 'metal3.io';
const METAL3_VERSION = 'v1alpha1';

export interface HardwareDataSpec {
  hardware?: HardwareDetails;
}

export interface HardwareDataInterface extends KubeObjectInterface {
  spec?: HardwareDataSpec;
}

export class HardwareData extends KubeObject<HardwareDataInterface> {
  static readonly apiName = 'hardwaredata';
  static apiVersion = `${METAL3_GROUP}/${METAL3_VERSION}`;
  static readonly crdName = 'hardwaredata.metal3.io';
  static readonly isNamespaced = true;
  static readonly kind = 'HardwareData';

  static get detailsRoute() {
    return '/metal3/hardwaredata/:namespace/:name';
  }

  get spec(): HardwareDataSpec | undefined {
    return this.jsonData.spec;
  }

  get hardware(): HardwareDetails | undefined {
    return this.jsonData.spec?.hardware;
  }

  get cpu(): CPU | undefined {
    return this.jsonData.spec?.hardware?.cpu;
  }

  get nics(): NIC[] {
    return this.jsonData.spec?.hardware?.nics ?? [];
  }

  get storage(): Storage[] {
    return this.jsonData.spec?.hardware?.storage ?? [];
  }

  get ramMebibytes(): number | undefined {
    return this.jsonData.spec?.hardware?.ramMebibytes;
  }

  get hostname(): string | undefined {
    return this.jsonData.spec?.hardware?.hostname;
  }
}
