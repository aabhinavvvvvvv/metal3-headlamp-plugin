import { KubeObject, KubeObjectInterface } from '@kinvolk/headlamp-plugin/lib/k8s/cluster';

const METAL3_GROUP = 'metal3.io';
const METAL3_VERSION = 'v1alpha1';
const BMH_CRD_NAME = 'baremetalhosts.metal3.io';

// All provisioning states from baremetal-operator/apis/metal3.io/v1alpha1/baremetalhost_types.go
export type ProvisioningState =
  | ''
  | 'unmanaged'
  | 'registering'
  | 'match profile'
  | 'preparing'
  | 'ready'
  | 'available'
  | 'provisioning'
  | 'provisioned'
  | 'externally provisioned'
  | 'deprovisioning'
  | 'inspecting'
  | 'powering off before delete'
  | 'deleting';

export type OperationalStatus = '' | 'OK' | 'discovered' | 'error' | 'delayed' | 'detached' | 'servicing';

export type BootMode = 'UEFI' | 'UEFISecureBoot' | 'legacy';

export type ChecksumType = 'md5' | 'sha256' | 'sha512' | 'auto';

export type AutomatedCleaningMode = 'metadata' | 'disabled';

export type InspectionMode = 'disabled' | 'agent';

export interface BMCDetails {
  address: string;
  credentialsName: string;
  disableCertificateVerification?: boolean;
}

export interface Image {
  url: string;
  checksum?: string;
  checksumType?: ChecksumType;
  format?: string;
  ociAuthSecretName?: string;
}

export interface RootDeviceHints {
  deviceName?: string;
  hctl?: string;
  model?: string;
  vendor?: string;
  serialNumber?: string;
  minSizeGigabytes?: number;
  wwn?: string;
  wwnWithExtension?: string;
  wwnVendorExtension?: string;
  rotational?: boolean;
}

export interface SecretReference {
  name?: string;
  namespace?: string;
}

export interface ObjectReference {
  apiVersion?: string;
  kind?: string;
  name?: string;
  namespace?: string;
  uid?: string;
}

export interface BareMetalHostSpec {
  bmc?: BMCDetails;
  online: boolean;
  externallyProvisioned?: boolean;
  consumerRef?: ObjectReference;
  image?: Image;
  bootMode?: BootMode;
  bootMACAddress?: string;
  architecture?: string;
  hardwareProfile?: string;
  rootDeviceHints?: RootDeviceHints;
  automatedCleaningMode?: AutomatedCleaningMode;
  inspectionMode?: InspectionMode;
  disablePowerOff?: boolean;
  userData?: SecretReference;
  networkData?: SecretReference;
  metaData?: SecretReference;
  description?: string;
  preprovisioningNetworkDataName?: string;
}

export interface ProvisionStatus {
  state: ProvisioningState;
  ID: string;
  image?: Image;
  rootDeviceHints?: RootDeviceHints;
  bootMode?: BootMode;
}

export interface CredentialsStatus {
  credentials?: SecretReference;
  credentialsVersion?: string;
}

export interface OperationMetric {
  start?: string;
  end?: string;
}

export interface OperationHistory {
  register?: OperationMetric;
  inspect?: OperationMetric;
  provision?: OperationMetric;
  deprovision?: OperationMetric;
}

export interface BareMetalHostCondition {
  type: string;
  status: 'True' | 'False' | 'Unknown';
  reason?: string;
  message?: string;
  lastTransitionTime?: string;
  observedGeneration?: number;
}

// HardwareDetails is kept in BareMetalHost.status.hardware (deprecated but still present)
// Full inventory lives in the separate HardwareData CRD
export interface NIC {
  name?: string;
  model?: string;
  mac?: string;
  ip?: string;
  speedGbps?: number;
  pxe?: boolean;
  pciAddress?: string;
  vlanId?: number;
  lldp?: {
    switchID?: string;
    portID?: string;
    switchSystemName?: string;
  };
}

export interface Storage {
  name?: string;
  alternateNames?: string[];
  rotational?: boolean;
  type?: 'HDD' | 'SSD' | 'NVME';
  sizeBytes?: number;
  vendor?: string;
  model?: string;
  serialNumber?: string;
  wwn?: string;
  hctl?: string;
}

export interface CPU {
  arch?: string;
  model?: string;
  clockMegahertz?: number;
  flags?: string[];
  count?: number;
}

export interface HardwareDetails {
  systemVendor?: {
    manufacturer?: string;
    productName?: string;
    serialNumber?: string;
  };
  firmware?: {
    bios?: {
      date?: string;
      vendor?: string;
      version?: string;
    };
  };
  ramMebibytes?: number;
  nics?: NIC[];
  storage?: Storage[];
  cpu?: CPU;
  hostname?: string;
}

export interface BareMetalHostStatus {
  provisioning: ProvisionStatus;
  operationalStatus: OperationalStatus;
  errorType?: string;
  errorMessage?: string;
  errorCount?: number;
  poweredOn?: boolean;
  hardwareProfile?: string;
  hardware?: HardwareDetails;
  goodCredentials?: CredentialsStatus;
  triedCredentials?: CredentialsStatus;
  operationHistory?: OperationHistory;
  conditions?: BareMetalHostCondition[];
  lastUpdated?: string;
}

export interface BareMetalHostInterface extends KubeObjectInterface {
  spec?: BareMetalHostSpec;
  status?: BareMetalHostStatus;
}

export class BareMetalHost extends KubeObject<BareMetalHostInterface> {
  static readonly apiName = 'baremetalhosts';
  static apiVersion = `${METAL3_GROUP}/${METAL3_VERSION}`;
  static readonly crdName = BMH_CRD_NAME;
  static readonly isNamespaced = true;
  static readonly kind = 'BareMetalHost';

  static get detailsRoute() {
    return '/metal3/baremetalhosts/:namespace/:name';
  }

  get spec(): BareMetalHostSpec | undefined {
    return this.jsonData.spec;
  }

  get status(): BareMetalHostStatus | undefined {
    return this.jsonData.status;
  }

  get provisioningState(): ProvisioningState | undefined {
    return this.jsonData.status?.provisioning?.state;
  }

  get operationalStatus(): OperationalStatus | undefined {
    return this.jsonData.status?.operationalStatus;
  }

  get conditions(): BareMetalHostCondition[] | undefined {
    return this.jsonData.status?.conditions;
  }

  get bmcAddress(): string | undefined {
    return this.jsonData.spec?.bmc?.address;
  }

  get isPoweredOn(): boolean {
    return this.jsonData.status?.poweredOn ?? false;
  }

  get hasError(): boolean {
    return this.jsonData.status?.operationalStatus === 'error';
  }

  get errorMessage(): string | undefined {
    return this.jsonData.status?.errorMessage;
  }
}
