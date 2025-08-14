import { createRequire } from 'node:module';
import { camelCase, isArray, isObject, transform } from 'lodash';

export const camelize = <T extends object>(obj: T) => transform<T, CamelizeKeys<T>>(obj, (acc, value, key, target) => {
  const camelKey = isArray(target) ? key : camelCase(key as string);
  acc[camelKey as string | number] = isObject(value) ? camelize(value) : value;
});

export const nodeRequire = createRequire(`${process.cwd()}/node_modules`);
