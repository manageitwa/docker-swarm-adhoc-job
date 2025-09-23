import type { DockerOptions } from 'dockerode';

/**
 * Configuration data.
 *
 * Holds all valid configuration options for this service.
 */
export default interface ConfigData extends Record<string, unknown> {
  express: {
    port?: number;
    prefix?: string;
    secret?: string;
  };
  docker: DockerOptions;
  workflow: {
    labels?: string[] | string;
    payloadHandler?: 'github' | 'custom';
  };
  service: {
    name?: string;
    config?: string;
  };
  log: {
    level?: string;
  };
}
