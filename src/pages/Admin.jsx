import { QueryState, useQuery } from '../ui.jsx';
import { AccountHeading } from './Account.jsx';

// El servidor decide quién puede consultar las cuentas administradas.
export function Users({api,onError}) {
  const result=useQuery(api,'{listarUsuarios{id nombre correo estado}}',{},onError);
  return <><AccountHeading eyebrow="Panel administrativo" title="Usuarios de Pawly" /><QueryState result={result}>{({listarUsuarios:rows})=><section className="card">{rows.map(u=><article className="record" key={u.id}><h3>{u.nombre}</h3><p>{u.correo}</p><span className="pill">{u.estado}</span></article>)}</section>}</QueryState></>;
}
