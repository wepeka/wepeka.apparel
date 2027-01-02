// Supaya skrip di folder ini bisa memakai berkas studio yang menulis "import ... from 'three'".
import { registerHooks } from 'node:module';
const tiga = new URL('../studio/three.module.min.js', import.meta.url).href;
registerHooks({ resolve(s, c, n) { return s === 'three' ? { url: tiga, shortCircuit: true } : n(s, c); } });
