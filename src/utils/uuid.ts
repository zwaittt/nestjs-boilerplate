import { customAlphabet } from 'nanoid';

export const uuid = customAlphabet(
  '0123456789abcdefghijklmnopqrstuvwxyz',
  16,
);


export const uuid24 = customAlphabet(
  '0123456789abcdefghijklmnopqrstuvwxyz',
  24,
);
