export const PAGED_HOST_ID = 'paged-host';

export function ensurePagedHost(): HTMLElement {
  let host = document.getElementById(PAGED_HOST_ID) as HTMLElement | null;
  if (!host) {
    host = document.createElement('div');
    host.id = PAGED_HOST_ID;
    host.className = 'paged-host';
    host.style.position = 'absolute';
    host.style.left = '-99999px';
    host.style.top = '-99999px';
    host.style.width = 'auto';
    host.style.height = 'auto';
    host.style.pointerEvents = 'none';
    document.body.appendChild(host);
  }
  return host;
}
