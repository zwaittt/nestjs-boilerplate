import * as crypto from 'crypto';

const SECRET_KEY = '';
const IV = Buffer.from('e34c260e8a0e6012998198d024965512', 'hex');

export function encrypt(text) {
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(SECRET_KEY), IV);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return encrypted.toString('hex');
}

export function decrypt(cipherText) {
  const decipher = crypto.createDecipheriv(
    'aes-256-cbc',
    Buffer.from(SECRET_KEY),
    IV,
  );
  let decrypted = decipher.update(Buffer.from(cipherText, 'hex'));
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

// // 使用示例
// const originalText = 'fdhf3fjdofejihf-png';
// const encrypted = encrypt(originalText);
// console.log('Encrypted:', encrypted);

// const decrypted = decrypt(encrypted);
// console.log('Decrypted:', decrypted);

export const md5 = (content: string) => crypto.createHash('md5').update(content).digest('hex');
