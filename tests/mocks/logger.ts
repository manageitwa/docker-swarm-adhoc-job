import { Logger } from 'log4js';
import { vi } from 'vitest';

const logger = vi.fn(function (category: string) {
  this.getLogger = vi.fn(() => this);
  this.level = 'off';
  this.debug = vi.fn(() => void 0);
  this.log = vi.fn(() => void 0);
  this.info = vi.fn(() => void 0);
  this.warn = vi.fn(() => void 0);
  this.error = vi.fn(() => void 0);
}) as unknown as Logger;

export default logger;
