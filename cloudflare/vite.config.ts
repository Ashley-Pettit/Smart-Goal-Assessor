import { defineConfig, mergeConfig, type UserConfig } from 'vite';
import base from '../vite.config';
import { kit } from './kit/vite';

/** The app's own build, plus the Cloudflare parts. */
export default defineConfig(async env => mergeConfig((await (typeof base === 'function' ? (base as (e: typeof env) => unknown)(env) : base)) as UserConfig, { plugins: [kit()] }));
