import { simulasi } from './kain.js';
let ke = 0;
onmessage = (e) => {
  const d = e.data; ke = d.id;
  const p = simulasi(d, (q) => postMessage({ id: d.id, pos: q.slice(), selesai: false }));
  postMessage({ id: d.id, pos: p, selesai: true });
};
