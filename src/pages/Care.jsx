import { displayDate } from '../date.js';
import { Button, Empty, Field, Form, QueryState, useQuery } from '../ui.jsx';
import { petFields, today } from './Pets.jsx';

// Los cuidados usan la mascota seleccionada y las consultas existentes.
export function Care({api,onError,page,petId,setPetId,allowed}) {
  const result=useQuery(api,`{listarPerros{${petFields} cartilla{vacunas{nombre fechaAplicacion estado}}}}`,{},onError);
  return <QueryState result={result}>{({listarPerros})=>{
    const pet=listarPerros.find(p=>p.id===petId) || listarPerros[0];
    if(!pet) return <><h2>Primero, su perfil</h2><Empty title="Añade a tu mascota">Después podrás consultar sus cuidados y registrar su actividad.</Empty>{allowed('nueva-mascota') && <Button to="nueva-mascota" className="primary">Añadir mascota</Button>}</>;
    return <><div className="toolbar"><h2>{pet.nombre} y sus cuidados</h2></div><label htmlFor="pet-select">Tu mascota</label><select id="pet-select" value={pet.id} onChange={event=>setPetId(event.target.value)}>{listarPerros.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select><div style={{marginTop:24}}><PetCare key={`${page}:${pet.id}`} api={api} onError={onError} page={page} pet={pet} allowed={allowed} /></div></>;
  }}</QueryState>;
}
function PetCare({api,onError,page,pet,allowed}) {
  if(page==='nueva-actividad') return <NewActivity api={api} onError={onError} pet={pet} />;
  // Los accesos de la tarjeta siguen las mismas reglas que la barra lateral.
  if (page === 'detalle') return <div className="card">
    <span className="pill">{pet.sexo}</span>
    <h2 style={{ marginTop: 20 }}>Pequeños detalles sobre {pet.nombre}</h2>
    <p>{pet.peso} kg · {pet.tamano} · {pet.color || 'Color sin registrar'}</p>
    <p>Nacimiento: {displayDate(pet.fechaNacimiento)}</p>
    <div className="hero-actions">
      {allowed('ACTIVIDAD') && <Button to="ACTIVIDAD" className="primary">Ver actividad</Button>}
      {allowed('HISTORIAL') && <Button to="HISTORIAL" className="outline">Historial y vacunas</Button>}
      {allowed('CITAS') && <Button to="CITAS" className="outline">Citas</Button>}
    </div>
  </div>;
  if(page==='ACTIVIDAD') return <Activity api={api} onError={onError} pet={pet} />;
  if(page==='HISTORIAL') return <Health api={api} onError={onError} pet={pet} />;
  return <Appointments api={api} onError={onError} pet={pet} />;
}
function NewActivity({api,onError,pet}) {
  async function save(values) {
    await api.query('mutation($input:RegistrarActividadInput!){registrarActividad(input:$input){id pasos}}',{input:{perroId:pet.id,fecha:values.fecha,pasos:Number(values.pasos),distancia:Number(values.distancia),tiempoActividad:Number(values.tiempoActividad)}});location.hash='ACTIVIDAD';
  }
  return <><Button to="ACTIVIDAD" className="quiet">← Actividad</Button><h2 style={{marginTop:20}}>Un paseo para recordar</h2><Form action={save} onError={onError} label="Guardar actividad" className="card form-panel"><Field name="fecha" label="Fecha" type="date" required defaultValue={today()} max={today()} /><div className="split"><div><Field name="pasos" label="Pasos" type="number" required min="0" step="1" /></div><div><Field name="distancia" label="Distancia en km" type="number" required min="0" step="0.01" /></div></div><Field name="tiempoActividad" label="Duración en minutos" type="number" required min="0" step="1" /></Form></>;
}
function Activity({api,onError,pet}) {
  const result=useQuery(api,'query($perroId:ID!){listarActividadPorPerro(perroId:$perroId){id fecha pasos distancia tiempoActividad metaCumplida}}',{perroId:pet.id},onError);
  return <><div className="toolbar"><h2>Sus momentos en movimiento</h2><Button to="nueva-actividad" className="primary">+ Registrar actividad</Button></div><QueryState result={result}>{({listarActividadPorPerro:rows})=>rows.length ? <section className="card">{rows.map(r=><article className="record" key={r.id}><h3>{displayDate(r.fecha)}</h3><p>{r.pasos} pasos · {r.distancia} km · {r.tiempoActividad} min</p>{r.metaCumplida && <span className="pill">Meta cumplida</span>}</article>)}</section> : <Empty title="Todavía no hay paseos guardados">Registra su próxima actividad y empieza a conocer su ritmo.</Empty>}</QueryState></>;
}
function Health({api,onError,pet}) {
  const result=useQuery(api,'query($perroId:ID!){listarRegistrosMedicos(perroId:$perroId){id tipoRegistro descripcion fechaRegistro diagnostico tratamiento}}',{perroId:pet.id},onError);
  const vaccines=pet.cartilla?.vacunas || [];
  return <><h2>Su salud, a mano</h2><section className="card"><h3>Historial médico</h3><QueryState result={result}>{({listarRegistrosMedicos:rows})=>rows.length ? rows.map(r=><article className="record" key={r.id}><strong>{r.tipoRegistro} · {displayDate(r.fechaRegistro)}</strong><p>{r.descripcion}</p>{r.diagnostico && <p>Diagnóstico: {r.diagnostico}</p>}{r.tratamiento && <p>Tratamiento: {r.tratamiento}</p>}</article>) : <p className="muted">No hay registros médicos para esta mascota.</p>}</QueryState></section><section className="card" style={{marginTop:20}}><h3>Vacunas</h3>{vaccines.length ? vaccines.map((v,i)=><article className="record" key={`${v.nombre}:${i}`}><strong>{v.nombre}</strong><p>{displayDate(v.fechaAplicacion)} · {v.estado}</p></article>) : <p className="muted">No hay vacunas registradas.</p>}</section></>;
}
function Appointments({api,onError,pet}) {
  const result=useQuery(api,'query($perroId:ID!){listarCitasPorPerro(perroId:$perroId){id fechaHora motivo estado notas}}',{perroId:pet.id},onError);
  return <><h2>Una cita con su bienestar</h2><QueryState result={result}>{({listarCitasPorPerro:rows})=>rows.length ? <section className="card">{rows.map(r=><article className="record" key={r.id}><h3>{r.motivo}</h3><p>{displayDate(r.fechaHora)} · {r.estado}</p><p className="muted">{r.notas}</p></article>)}</section> : <Empty title="Sin citas por ahora">Aquí aparecerán las citas registradas para tu mascota.</Empty>}</QueryState></>;
}
