/** Shared parts for Ash's apps on Cloudflare. The same files sit in every app; only app.ts differs. */
export type ColType = 'uuid' | 'text' | 'int' | 'num' | 'bool' | 'json' | 'array' | 'ts' | 'date' | 'time';
export interface Col { t: ColType; /** can be empty */ n?: 1; /** 'uuid' | 'now' | 'today', or a plain value after '=' */ d?: string; }
export interface Table {
  cols: Record<string, Col>;
  pk: string[];
  unique?: string[][];
  /** SQLite conditions every row has to meet */
  check?: string[];
  fk?: Record<string, { to: string; col: string; del?: 'cascade' | 'set null' }>;
  /** column stamped with the time whenever a row changes */
  touch?: string;
  /** Who can do what. No rule means nobody (except the app's own server code). */
  rules: Partial<Record<'select' | 'insert' | 'update' | 'delete', Rule[]>>;
  /** send changes to open pages straight away */
  live?: boolean;
  index?: string[];
  /** For apps without sign-in: rows can only be read or changed by someone who already knows one of these values, so nobody can list everyone's. */
  needs?: string[];
}
/** `sql` can use :uid (the signed-in person), :email, :key (this browser's own key, for apps without sign-in) and :today. `user: 1` means signed in only. */
export interface Rule { sql: string; check?: string; user?: 1 }

export interface Who { role: 'anon' | 'user' | 'service'; uid?: string; email?: string; claims?: Record<string, unknown>; ip: string; /** this browser's own secret key, scrambled (see mine.ts) */ key?: string }

export type Row = Record<string, any>;
export interface Bucket { public?: boolean; /** who can open a file in a private bucket. Signed-in people, if not given */ read?: (k: import('./backend').Kit, who: Who, path: string) => boolean; /** who can add, change or remove files */ write: (k: import('./backend').Kit, who: Who, path: string) => boolean; maxBytes?: number; types?: RegExp; /** visitors can add files, but not replace or remove them */ addOnly?: 1 }
export type Handler = (req: Request) => Response | Promise<Response>;

export interface AppDef {
  /** short name, also used to count AI use */
  name: string;
  tables?: Record<string, Table>;
  buckets?: Record<string, Bucket>;
  functions?: Record<string, Handler>;
  rpc?: Record<string, { user?: 1; service?: 1; /** about how many rows it writes, for the flood limit */ cost?: number; run: (k: import('./backend').Kit, args: Row, who: Who) => unknown | Promise<unknown> }>;
  /** starting content, added once to an empty table */
  /** Makes a signed-in person the owner (teacher, admin…). Works once, through the app's own link with #owner=<code>, where the code is the OWNER_CODE secret. */
  owner?: (k: import('./backend').Kit, uid: string, email: string) => void;
  /** one-off tidy-ups for an app that is already live: each runs once, the first time a version with it starts */
  once?: Record<string, (k: import('./backend').Kit) => void>;
  /** tables an older version had, and this one doesn't */
  gone?: string[];
  seed?: Record<string, Row[]>;
  auth?: {
    /** can people make their own account? default yes */
    signup?: boolean;
    /** runs after an account is made */
    onSignup?: (k: import('./backend').Kit, user: { id: string; email: string; meta: Row; verified: boolean }) => void;
  };
  /** runs before a row is saved; throw to stop it, change `row` to adjust it */
  before?: Record<string, (k: import('./backend').Kit, op: 'insert' | 'update', row: Row, old: Row | null, who: Who) => void>;
  /** The app's old Lovable backend. Someone signing in with an account from there is brought across, with only their own rows. */
  legacy?: { url: string; key: string; /** table -> column holding the person's id */ mine?: Record<string, string>;
    /** anything else to bring, asked for as that person: `ask` calls the old app, `copy` copies rows they can see there */
    also?: (k: import('./backend').Kit, who: { id: string; email: string; was: string }, old: { ask: (path: string, body?: unknown) => Promise<any>; copy: (table: string, filter?: string, fix?: (row: Row) => void) => Promise<number> }) => Promise<void> | void };
  /** settings the server code reads by name */
  settings?: Record<string, string>;
  /** background work: returns when to run next, or null */
  tick?: (k: import('./backend').Kit) => Promise<number | null> | number | null;
}
