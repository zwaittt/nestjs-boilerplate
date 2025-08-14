export function genTitleFromDate(value = new Date()) {
  const add0 = v => v < 10 ? `0${v}` : v;
  const date = typeof value === 'string' ? new Date(value) : value;
  const Y = date.getFullYear();
  const M = date.getMonth() + 1;
  const D = date.getDate();
  const h = date.getHours();
  const m = date.getMinutes();

  const flag = h >= 12 ? 'pm' : 'am';
  const hours = h % 12 === 0 ? 12 : h;

  return `${add0(M)}/${add0(D)}/${Y}, ${add0(hours)}:${add0(m)} ${flag}`;
}

export function getTimestamp() {
  return Math.floor(Date.now() / 1000);
}
