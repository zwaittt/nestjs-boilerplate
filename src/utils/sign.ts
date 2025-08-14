import * as crypto from 'crypto';

export function genAuthSignHeaders(appId: string, appSecret: string) {
  const timestamp = `${Math.round(new Date().getTime() / 1000)}`;
  let nonce = Math.random().toString(36).slice(-8);
  // 如果不足8位，重试一次，几率巨小，例如随机数为0.5时
  if (nonce.length < 8) {
    nonce = Math.random().toString(36).slice(-8);
  }

  // 生成签名
  const signMeta = `app_key=${appId}&timestamp=${timestamp}&nonce=${nonce}`;
  const hmac = crypto.createHmac('sha256', appSecret).update(signMeta).digest();
  return {
    'X-App-Key': appId,
    'X-Sign': encodeURIComponent(hmac.toString('base64')),
    'X-Timestamp': timestamp,
    'X-Nonce': nonce,
  };
}
