declare module "@coschedule/tm-data-server" {
  interface PgSettings {
    table?: string;
    postgres_url?: string | false;
    follower_url?: string | false;
    timestamps?: boolean;
    debug?: boolean;
    [key: string]: unknown;
  }

  interface RestSettings {
    route?: string;
    allowed?: {
      create?: boolean;
      read?: boolean;
      update?: boolean;
      delete?: boolean;
    };
  }

  type NextCallback = (error?: unknown) => void;

  interface RestContext {
    name: string;
    // Express request/response — left loose to avoid coupling to a version.
    req: any;
    res: any;
    result?: unknown;
    // Populated by our authorize() hook (see collections/authorize.ts).
    session?: { user: { id: string; name?: string; email?: string } };
    [key: string]: unknown;
  }

  class TmDataPg {
    settings: PgSettings;
    constructor(settings?: PgSettings);
    config(data: PgSettings): void;
    setTable(table: string): void;
    define(def: Record<string, unknown>): void;
    defineIndexes(defs: Array<Record<string, unknown>>): void;
    createTable(): Promise<unknown> | string;
    createIndexes(): Promise<unknown>;
    createTableAndIndexes(): Promise<void>;
    on(type: string, cb: (...args: any[]) => void): void;
    sql(
      statement: string,
      values?: unknown[],
      sqlOptions?: { omitGettersAndVirtuals?: boolean },
    ): Promise<any[]>;
    read(params?: unknown, options?: unknown): any;
    create(data?: unknown, options?: unknown): any;
    update(params?: unknown, data?: unknown, options?: unknown): any;
    del(params?: unknown, options?: unknown): any;
    [key: string]: any;
  }

  class TmDataRest {
    db: TmDataPg;
    settings: RestSettings;
    constructor(restSettings: RestSettings, pgSettings?: PgSettings);
    config(restSettings: RestSettings, pgSettings?: PgSettings): void;
    connect(app: unknown): void;
    allow(name: string): void;
    disallow(name: string): void;
    before(
      name: string | string[],
      cb: (context: RestContext, next: NextCallback) => void,
    ): void;
    after(
      name: string | string[],
      cb: (context: RestContext, next: NextCallback) => void,
    ): void;
    authorize(cb: (context: RestContext, next: NextCallback) => void): void;
    route(
      name: string,
      verb: string,
      path: string,
      build: (context: RestContext, next: NextCallback) => void,
      priority?: number,
    ): void;
  }

  export const pg: typeof TmDataPg;
  export const rest: typeof TmDataRest;
}
