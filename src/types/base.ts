export interface IThirdPartyResponseWrapper<T = undefined> {
  code: number;
  message: string;
  data: T;
}
