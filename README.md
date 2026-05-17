# Metal3 Headlamp Plugin

A [Headlamp](https://headlamp.dev) UI plugin for [Metal3](https://metal3.io) bare-metal provisioning.

Built as part of the [LFX Mentorship 2026 Term 2](https://github.com/kubernetes-sigs/headlamp/issues/5268) application.

## What it does

Adds a **Metal3** section to the Headlamp sidebar with full List and Detail views for:

- **BareMetalHost** — provisioning state machine, hardware inventory, BMC details, NIC/storage tables
- **HardwareData** — post-inspection CPU, RAM, firmware, NICs, storage
- **HostFirmwareSettings** — current vs desired firmware settings diff

## Screenshots

### Bare Metal Hosts — List
![BareMetalHost List](screenshots/bmh-list.png)

### Bare Metal Hosts — Detail
![BareMetalHost Detail](screenshots/bmh-detail-full.png)

### Hardware Data — List
![HardwareData List](screenshots/hardwaredata-list.png)

### Host Firmware Settings — Detail
![HostFirmwareSettings Detail](screenshots/hfs-detail.png)

## Build

```bash
npm install
npm run build   # produces dist/main.js
npm run tsc     # 0 type errors
```

## Stack

- TypeScript + React
- [`@kinvolk/headlamp-plugin`](https://www.npmjs.com/package/@kinvolk/headlamp-plugin) SDK v0.13.1
- Metal3 CRDs: `metal3.io/v1alpha1`
