import { displayDate } from '../date.js';
import { Button, Empty, Field, Form, QueryState, useQuery } from '../ui.jsx';

// Las pantallas de mascotas conservan el contrato GraphQL de la cuenta.
export const petFields = 'id nombre razaId sexo peso tamano fechaNacimiento color metaPasos';
export const today = () => new Date().toISOString().slice(0,10);

export function Pets({ api, onError, user, selectPet }) {
  const result=useQuery(api,`{listarPerros{${petFields}}}`,{},onError);
  return <><p className="eyebrow">Tu familia Pawly</p><div className="toolbar"><h1>Hola, {user.nombre.split(' ')[0]}.</h1><Button to="nueva-mascota" className="primary">+ Añadir mascota</Button></div><p className="muted">Cada día juntos cuenta. Aquí están tus compañeros de aventuras.</p><QueryState result={result}>{({listarPerros})=>listarPerros.length ? <div className="grid">{listarPerros.map(p=><article className="card" key={p.id}><div className="pet-avatar" aria-hidden="true">🐾</div><h2>{p.nombre}</h2><p className="muted">{p.tamano} · {p.peso} kg</p><p>Nació el {displayDate(p.fechaNacimiento)}</p><Button className="outline" onClick={()=>selectPet(p.id)}>Ver sus cuidados →</Button></article>)}</div> : <Empty title="Su historia empieza aquí">Añade tu primera mascota para llevar sus cuidados contigo.</Empty>}</QueryState></>;
}
export function NewPet({ api, onError, user }) {
  const result=useQuery(api,'{listarRazas{id nombre}}',{},onError);
  async function save(values) {
    await api.query('mutation($input:CrearPerroInput!){crearPerro(input:$input){id nombre}}',{input:{...values,nombre:values.nombre.trim(),usuarioId:user.id,peso:Number(values.peso)}});
    location.hash='MASCOTAS';
  }
  return <><Button to="MASCOTAS" className="quiet back">← Mis mascotas</Button><h2>Un nuevo compañero</h2><p className="muted">Cuéntanos un poco sobre tu mascota.</p><QueryState result={result}>{({listarRazas})=>!listarRazas.length ? <Empty title="El catálogo aún no tiene razas">Vuelve cuando se haya registrado una raza en el catálogo.</Empty> : <Form action={save} onError={onError} label="Guardar mascota" className="card form-panel"><Field name="nombre" label="Nombre" required maxLength={80} /><label htmlFor="razaId">Raza</label><select name="razaId" id="razaId">{listarRazas.map(b=><option key={b.id} value={b.id}>{b.nombre}</option>)}</select><div className="split"><div><label htmlFor="sexo">Sexo</label><select id="sexo" name="sexo"><option value="MACHO">Macho</option><option value="HEMBRA">Hembra</option></select></div><div><label htmlFor="tamano">Tamaño</label><select id="tamano" name="tamano"><option>PEQUEÑO</option><option>MEDIANO</option><option>GRANDE</option></select></div></div><div className="split"><div><Field name="fechaNacimiento" label="Fecha de nacimiento" type="date" required max={today()} /></div><div><Field name="peso" label="Peso en kg" type="number" required min="0.1" step="0.1" /></div></div><Field name="color" label="Color" maxLength={100} /></Form>}</QueryState></>;
}
