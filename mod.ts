type KeysForClient<
  T extends Record<string, unknown>,
  A extends string = string,
> =
  & Record<keyof T & string, `${A}.${keyof T & string}`>
  & Record<`${keyof T & string}_in_result`, `${A}_${keyof T & string}`>
  & Record<
    `${keyof T & string}_in_select`,
    `${A}.${keyof T & string} AS ${A}_${keyof T & string}`
  >;

function genSelectWithAlias<
  T extends Record<string, unknown>,
  A extends string = string,
>(
  keyObj: Record<keyof T, null>,
  alias: A,
): KeysForClient<T, A> {
  const keysForClient = Object.keys(keyObj).reduce((acc, k) => {
    const alias_dot_key = `${alias}.${k}`;
    const alias_dash_key = `${alias}_${k}`;

    acc[k] = alias_dot_key;
    acc[`${k}_in_result`] = alias_dash_key;
    acc[`${k}_in_select`] = `${alias_dot_key} AS ${alias_dash_key}`;

    return acc;
  }, {} as Record<string, unknown>) as KeysForClient<T, A>;

  keysForClient.toString = (() => alias).bind(keysForClient);

  return keysForClient;
}

function argsTo$<T extends Record<string, string | boolean | null | number>>(
  args: T,
): { $: T; parameters: (string | boolean | null | number)[] } {
  const parameters: (string | boolean | null | number)[] = [];
  let counter = 0;

  return {
    $: new Proxy(args, {
      get(target, p, receiver) {
        const value = Reflect.get(target, p, receiver);

        parameters.push(value);

        return `$${++counter}`;
      },
    }),
    parameters,
  };
}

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
 * FROM students as ${student}
 * LEFT JOIN teachers as ${teacher}
 * ON ${student.teacher_id} = ${teacher.id}
 * `;
 *
 * expect(query).toBe(sql`
 * SELECT t.email, s.email
 * FROM students as s
 * LEFT JOIN teachers as t
 * ON s.teacher_id = t.id
 * `)
 * ```
 */
export const nOrm = {
  make_alias: genSelectWithAlias,
  args_to_$: argsTo$,
};
