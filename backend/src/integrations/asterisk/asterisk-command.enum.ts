export enum AsteriskCommandKey {
  CoreShowChannels = 'core-show-channels',
  CoreShowUptime = 'core-show-uptime',
  PjsipShowContacts = 'pjsip-show-contacts',
  PjsipShowEndpoints = 'pjsip-show-endpoints',
  PjsipShowAor = 'pjsip-show-aor',
  LinuxCpuLoad = 'linux-cpu-load',
  LinuxCpuCores = 'linux-cpu-cores',
  LinuxMemory = 'linux-memory',
  LinuxDisk = 'linux-disk',
}

export type StaticAsteriskCommandKey = Exclude<AsteriskCommandKey, AsteriskCommandKey.PjsipShowAor>;

export const ASTERISK_COMMANDS: Record<StaticAsteriskCommandKey, string> = {
  [AsteriskCommandKey.CoreShowChannels]: 'asterisk -rx "core show channels"',
  [AsteriskCommandKey.CoreShowUptime]: 'asterisk -rx "core show uptime"',
  [AsteriskCommandKey.PjsipShowContacts]: 'asterisk -rx "pjsip show contacts"',
  [AsteriskCommandKey.PjsipShowEndpoints]: 'asterisk -rx "pjsip show endpoints"',
  [AsteriskCommandKey.LinuxCpuLoad]: 'cat /proc/loadavg',
  [AsteriskCommandKey.LinuxCpuCores]: 'nproc',
  [AsteriskCommandKey.LinuxMemory]: 'free -m',
  [AsteriskCommandKey.LinuxDisk]: 'df -P /',
};
