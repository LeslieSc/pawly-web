import { useState } from 'react';
import { Empty, QueryState, useQuery } from '../ui.jsx';

// El catálogo usa la fuente que corresponda al modo de Pawly.
export function Breeds({ api, onError }) {
  const result=useQuery(api,'{listarRazas{id nombre tamanoPromedio descripcion nivelEnergia paisOrigen}}',{},onError);
  const [search,setSearch]=useState('');
  return <><p className="eyebrow">Conoce su mundo</p><div className="toolbar"><h1>Una raza, muchas historias.</h1></div><p className="muted">Explora el catálogo y descubre lo que los hace únicos.</p><label htmlFor="search">Buscar una raza</label><input className="search" id="search" type="search" placeholder="Escribe su nombre" value={search} onChange={event=>setSearch(event.target.value)} /><QueryState result={result}>{({listarRazas})=>{
    const rows=listarRazas.filter(b=>b.nombre.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
    return rows.length ? <div className="grid">{rows.map(b=><article className="card" key={b.id}><span className="pill">{b.tamanoPromedio}</span><h3 style={{marginTop:18}}>{b.nombre}</h3><p className="muted">{b.descripcion || 'Cada perro tiene su propia personalidad. Conoce sus necesidades con ayuda de tu veterinario.'}</p><p><small>Energía: {b.nivelEnergia}{b.paisOrigen && ` · ${b.paisOrigen}`}</small></p></article>)}</div> : <Empty title="Sin resultados">Prueba con otro nombre.</Empty>;
  }}</QueryState></>;
}
