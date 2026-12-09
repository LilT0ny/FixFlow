import { LEGAL_INFO } from '../../constants/legal';

/** Muestra el dato o un aviso visible de que falta completarlo. */
export const Dato = ({ v, mail }: { v: string; mail?: boolean }) =>
  v ? (
    mail ? <a href={`mailto:${v}`}>{v}</a> : <>{v}</>
  ) : (
    <mark className="rounded bg-warning-100 px-1 text-warning-700 dark:bg-amber-950 dark:text-amber-300">
      pendiente de completar
    </mark>
  );

export const Titular = () => <Dato v={LEGAL_INFO.titular} />;
