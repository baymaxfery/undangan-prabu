export default function MapLink({address}:{address:string}) {
  if (!address?.trim()) return null;
  return <a className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4 py-3"
    href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address.trim())}
    target="_blank" rel="noopener noreferrer" aria-label={'Buka Google Maps untuk '+address}>
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>Buka Google Maps
  </a>;
}
