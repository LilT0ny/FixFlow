/** Primer elemento enfocable: permite saltar el menú con el teclado. */
export const SkipLink = () => (
  <a
    href="#contenido"
    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded-lg focus:bg-surface-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
  >
    Saltar al contenido
  </a>
);
