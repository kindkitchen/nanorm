function genSelectWithAlias<
  T extends Record<string, unknown>,
  A extends string = string,
>(
  keyObj: Record<keyof T, null>,
  alias: A,
) {
  type KeysForClient =
    & Record<keyof T & string, `${A}.${keyof T & string}`>
    & Record<`${keyof T & string}_in_result`, `${A}_${keyof T & string}`>
    & Record<
      `${keyof T & string}_in_select`,
      `${A}.${keyof T & string} AS ${A}_${keyof T & string}`
    >;
  const keysForClient = Object.keys(keyObj).reduce((acc, k) => {
    const alias_dot_key = `${alias}.${k}`;
    const alias_dash_key = `${alias}_${k}`;

    acc[k] = alias_dot_key;
    acc[`${k}_in_result`] = alias_dash_key;
    acc[`${k}_in_select`] = `${alias_dot_key} AS ${alias_dash_key}`;

    return acc;
  }, {} as Record<string, unknown>) as KeysForClient;

  keysForClient.toString = (() => alias).bind(keysForClient);

  return keysForClient;
}

function argsTo$<T extends Record<string, string | boolean | null | number>>(
  args: T,
) {
  const parameters: T[string][] = [];
  let counter = 0;

  return {
    $: new Proxy(args, {
      get(target, p, receiver) {
        const value = Reflect.get(target, p, receiver);

        parameters.push(value as any); // TODO

        return `$${++counter}`;
      },
    }),
    parameters,
  };
}

type InnerIntersection<
  T extends Record<string, any>,
  U extends Record<string, any>,
> = keyof Omit<
  T & U,
  keyof (Omit<T, keyof U> & Omit<U, keyof T>)
>;

/**
 * @example
 * ```typescript
 * import { expect } from 'jsr:@std/expect';
 * type Student = {
 *   id: string;
 *   email: string;
 *   age: number;
 *   teacher_id: string;
 * }
 *
 * type Teacher = {
 *   id: string;
 *   email: string;
 *   age: string;
 * }
 *
 * const student = nOrm.make_alias({ id: null, email: null, age: null, teacher_id: null }, 's');
 * const teacher = nOrm.make_alias({ id: null, email: null, age: null }, 't');
 * const sql = String.raw;
 * const query = sql`
 * SELECT ${teacher.email}, ${student.email}
 * FROM ${student}
 * LEFT JOIN ${teacher}
 * ON ${student.teacher_id} = ${teacher.id}
 * `;
 *
 * expect(query).toBe(sql`
 * SELECT t.email, s.email
 * FROM s
 * LEFT JOIN t
 * ON s.teacher_id = t.id
 * `)
 * ```
 */
export const nOrm = {
  make_alias: genSelectWithAlias,
  args_to_$: argsTo$,
};
