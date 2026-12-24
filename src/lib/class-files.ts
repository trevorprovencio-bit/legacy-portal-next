// Reads teachers' uploaded files for a ZIP, with safe names that don't repeat.
import { getFile } from './file-store';

export async function originals(files: { id: string; file: string }[]): Promise<{ name: string; data: Uint8Array }[]> {
  const out: { name: string; data: Uint8Array }[] = [], used = new Set<string>();
  for (const f of files) {
    const blob = await getFile(f.id);
    if (!blob) continue; // not in this browser
    const [, base, ext] = /^(.*?)(\.[^.]*)?$/.exec(f.file.replace(/[^A-Za-z0-9 ._()-]+/g, '-').replace(/^\.+/, ''))!;
    let name = (base || 'file') + (ext ?? '');
    for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base || 'file'} (${n})${ext ?? ''}`;
    used.add(name.toLowerCase());
    out.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  return out;
}
