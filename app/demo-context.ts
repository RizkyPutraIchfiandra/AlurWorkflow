import { createContext } from 'react';
import type { Command } from '../lib/model';

export const Demo = createContext<{
  refresh: () => Promise<void>;
  switchTo: (kind: 'space' | 'actor', id: string) => Promise<void>;
  save: (cmd: Command, files?: FormData) => Promise<string>;
  manage: (form: FormData) => Promise<string>;
  files: Map<string, string>;
} | null>(null);
