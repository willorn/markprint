export class PagedLoadError extends Error {
  code: 'ESM_IMPORT_FAIL' | 'CDN_LOAD_FAIL';
  constructor(code: 'ESM_IMPORT_FAIL' | 'CDN_LOAD_FAIL', message?: string) {
    super(message || code);
    this.name = 'PagedLoadError';
    this.code = code;
  }
}
