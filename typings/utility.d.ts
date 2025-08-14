type Camelize<T extends string> = T extends `${infer A}_${infer B}` ? `${A}${Camelize<Capitalize<B>>}` : T;

// https://medium.com/@fullstack-shepherd/typescript-transforming-types-with-snake-case-keys-to-camelcase-keys-or-how-to-keep-busy-in-9d5f074d9bfa
type CamelizeObjectKeys<T extends object> = {
  [key in keyof T as key extends string ? Camelize<key> : key]: T[key] extends object ? CamelizeKeys<T[key]> : T[key]
};

/**
 * Camelize Everything Keys
 */
type CamelizeKeys<T extends object | Array<object>> = T extends Array<object> ? Array<CamelizeObjectKeys<T[number]>> : CamelizeObjectKeys<T>;


type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] };

// https://github.com/microsoft/TypeScript/issues/30825
type OmitStrict<T extends object, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
