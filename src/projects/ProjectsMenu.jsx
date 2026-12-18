import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import './projects.css';

// Scanned photos are megabytes each, so they stay in this browser and out of saved projects.
const strip = boards => boards.map(({ photo: _photo, ...b }) => b);

export default function ProjectsMenu({ components, boards, onLoad, onNew }) {
  const [current, setCurrent] = useState(null);   // { id, name } of the project being edited
  const [list, setList] = useState(null);         // null = closed
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const lastSaved = useRef('');   // JSON of what Supabase already has for the open project

  const snapshot = JSON.stringify({ components, boards: strip(boards) });

  // Autosave: a moment after the circuit stops changing, write it to the open project.
  useEffect(() => {
    if (!current || snapshot === lastSaved.current) return;
    const t = setTimeout(async () => {
      setMsg('Saving…');
      const { error } = await supabase.from('projects')
        .update({ data: JSON.parse(snapshot), updated_at: new Date().toISOString() }).eq('id', current.id);
      if (error) return setMsg(`Autosave failed: ${error.message}`);
      lastSaved.current = snapshot;
      setMsg('All changes saved');
    }, 1500);
    return () => clearTimeout(t);
  }, [snapshot, current]);

  async function save(asNew) {
    let name = current?.name;
    if (asNew || !current) {
      name = prompt('Project name', current?.name ?? '')?.trim();
      if (!name) return;
    }
    setBusy(true); setMsg('');
    const row = { name, data: { components, boards: strip(boards) }, updated_at: new Date().toISOString() };
    const q = !asNew && current
      ? supabase.from('projects').update(row).eq('id', current.id)
      : supabase.from('projects').insert(row);
    const { data, error } = await q.select('id, name').single();
    setBusy(false);
    if (error) return setMsg(`Couldn't save: ${error.message}`);
    lastSaved.current = JSON.stringify(row.data);
    setCurrent(data);
    setMsg(`Saved “${data.name}”`);
  }

  async function open() {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.from('projects').select('id, name, updated_at').order('updated_at', { ascending: false });
    setBusy(false);
    if (error) return setMsg(`Couldn't load projects: ${error.message}`);
    setList(data);
  }

  async function load(p) {
    setBusy(true);
    const { data, error } = await supabase.from('projects').select('id, name, data').eq('id', p.id).single();
    setBusy(false);
    if (error) return setMsg(`Couldn't open: ${error.message}`);
    const doc = { components: data.data.components ?? [], boards: data.data.boards?.length ? data.data.boards : [{ id: 'B1', x: 0, y: 0 }] };
    lastSaved.current = JSON.stringify({ components: doc.components, boards: strip(doc.boards) });
    onLoad(doc);
    setCurrent({ id: data.id, name: data.name });
    setList(null);
    setMsg(`Opened “${data.name}”`);
  }

  async function remove(p) {
    if (!confirm(`Delete “${p.name}”? This can't be undone.`)) return;
    const { error } = await supabase.from('projects').delete().eq('id', p.id);
    if (error) return setMsg(`Couldn't delete: ${error.message}`);
    setList(l => l.filter(x => x.id !== p.id));
    if (current?.id === p.id) setCurrent(null);
  }

  return (
    <div className="projects">
      <span className="projects-name">{current ? current.name : 'Unsaved project (click Save to keep it)'}</span>
      <button disabled={busy} onClick={() => { if (confirm('Start a new empty project? Unsaved changes will be lost.')) { onNew(); setCurrent(null); setMsg(''); } }}>New</button>
      {!current && <button disabled={busy} onClick={() => save(false)}>Save</button>}
      {current && <button disabled={busy} onClick={() => save(true)}>Save as…</button>}
      <button disabled={busy} onClick={open}>Open…</button>
      {msg && <span className="projects-msg">{msg}</span>}

      {list && (
        <div className="projects-modal" onClick={() => setList(null)}>
          <div className="projects-dialog" onClick={e => e.stopPropagation()}>
            <h2>Your projects</h2>
            {list.length === 0 && <p className="muted">Nothing saved yet.</p>}
            <ul>
              {list.map(p => (
                <li key={p.id}>
                  <button className="projects-open" onClick={() => load(p)}>
                    <strong>{p.name}</strong>
                    <small>{new Date(p.updated_at).toLocaleString()}</small>
                  </button>
                  <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>Delete</button>
                </li>
              ))}
            </ul>
            <button onClick={() => setList(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
