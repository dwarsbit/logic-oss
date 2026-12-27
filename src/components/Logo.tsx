/** The app's mark: the turnstile on a page, the sign for "this proves that". */
export function Logo() {
  return (
    <svg className="logo" viewBox="100 100 824 824" aria-hidden>
      <rect className="logo-tile" x="100" y="100" width="824" height="824" rx="185.4" />
      <rect
        className="logo-page"
        x="256.56"
        y="256.56"
        width="510.88"
        height="510.88"
        rx="85.828"
      />
      <path d="M410 372V652M410 512H614" />
    </svg>
  );
}
