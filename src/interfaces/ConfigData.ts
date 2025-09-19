import type { DockerOptions } from 'dockerode';

export default interface ConfigData extends Record<string, unknown> {
  express: {
    port?: number;
    prefix?: string;
    secret?: string;
  };
  docker: DockerOptions;
  workflow: {
    labels?: string[] | string;
  };
  service: {
    name?: string;
    config?: string;
  };
  log: {
    level?: string;
  };
}
