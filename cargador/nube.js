/* ===== Conexión del Cargador con la oficina (Firebase) =====
   Las hojas se siguen guardando primero en este teléfono, igual que siempre.
   Si el cargador entró con su cuenta, cada hoja se sube sola a la nube cuando hay señal.
   Nada de esto borra ni cambia lo que hay en el teléfono. */
window.NUBEC = (() => {
  const CFG = { apiKey: 'AIzaSyBrHxyoKcPrz645uWgQ5ESjtmiXGyKws1E', authDomain: 'pollos-la-roca.firebaseapp.com', projectId: 'pollos-la-roca', storageBucket: 'pollos-la-roca.firebasestorage.app', messagingSenderId: '582011971201', appId: '1:582011971201:web:f68efc74cd53816b84cf80' };
  const LS = 'rvr:nube';
  const leer = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const meta = leer(LS, {}) || {};
  if (!meta.dispositivo) meta.dispositivo = 'c' + Math.random().toString(36).slice(2, 10);
  if (!meta.subido) meta.subido = {};
  const guardarMeta = () => { try { localStorage.setItem(LS, JSON.stringify(meta)); } catch (e) {} };
  let FBx = null, app = null, auth = null, db = null, usuario = null, rol = null, alCambiar = () => {};
  let estado = 'apagado', detalle = '', timer = null, subiendo = false, otraVez = false;
  /* pedidos que manda la oficina: se guardan en el teléfono para verlos sin señal */
  let alPedidos = () => {}, oyendoPed = null;
  const fechaLocal = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function escucharPedidos() {
    const h = new Date(); const dias = [-1, 0, 1].map((k) => fechaLocal(new Date(h.getFullYear(), h.getMonth(), h.getDate() + k)));
    const clave = dias.join(','); if (oyendoPed && oyendoPed.clave === clave) return;
    if (oyendoPed) oyendoPed.off.forEach((f) => { try { f(); } catch (e) {} });
    oyendoPed = { clave, off: dias.map((f) => FBx.onSnapshot(FBx.doc(db, 'catalogo', 'pedidos-' + f), (d) => {
      try { if (d.exists()) localStorage.setItem('rvr:pedidos:' + f, d.data().lista || '[]'); else localStorage.removeItem('rvr:pedidos:' + f); } catch (e) {}
      try { alPedidos(f); } catch (e) {}
    }, () => {})) };
  }
  /* lista de clientes de la oficina: solo se pide si este teléfono todavía no tiene la suya */
  let faltaLista = () => false, alLista = () => {}, offLista = null;
  function escucharClientes() {
    if (offLista || !faltaLista()) return;
    offLista = FBx.onSnapshot(FBx.doc(db, 'catalogo', 'clientes'), (d) => {
      if (!d.exists()) return;
      try { alLista(JSON.parse(d.data().lista || '[]')); } catch (e) { console.error(e); }
      if (!faltaLista() && offLista) { offLista(); offLista = null; }
    }, () => { offLista = null; });
  }
  let esperando = false; // abriendo con la sesión de la entrada única: todavía no sabemos quién es
  const poner = (e, d) => { esperando = false; estado = e; detalle = d || ''; try { alCambiar(); } catch (x) {} };

  let carga = null;
  function cargarSDK() {
    if (window.FB) return Promise.resolve();
    if (carga) return carga;
    carga = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'firebase.min.js'; s.onload = ok; s.onerror = () => { carga = null; mal(Object.assign(new Error('Sin internet'), { code: 'unavailable' })); }; document.head.appendChild(s); });
    return carga;
  }
  const conTiempo = (p, ms) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(Object.assign(new Error('timeout'), { code: 'unavailable' })), ms))]);
  let arrancando = null;
  function arrancar() {
    if (app) return Promise.resolve();
    if (arrancando) return arrancando;
    arrancando = (async () => {
      await cargarSDK(); FBx = window.FB;
      app = FBx.initializeApp(CFG); // una sola sesión para todas las apps de Pollos La Roca // sesión propia: no se mezcla con Oficina aunque estén en el mismo teléfono
      auth = FBx.getAuth(app);
      db = FBx.initializeFirestore(app, { localCache: FBx.memoryLocalCache() });
      FBx.onAuthStateChanged(auth, async (u) => {
        usuario = u;
        if (!u) { rol = null; if (meta.activa) { meta.activa = false; guardarMeta(); } poner('apagado'); return; }
        try {
          try { const r = await conTiempo(FBx.getDoc(FBx.doc(db, 'roles', u.uid)), 6000); rol = r.exists() ? r.data().rol : null; meta.rol = rol; }
          catch (e) { if (meta.uid === u.uid && meta.rol) rol = meta.rol; else throw e; }
          try { localStorage.setItem('pollos-rol', JSON.stringify({ uid: u.uid, rol, correo: u.email })); } catch (e) {}
          if (rol === 'chofer') { location.replace('../chofer/'); return; }
          if ((rol === 'admin' && !meta.activa) || rol === 'socio') { location.replace('../oficina/'); return; } // con la cuenta de la oficina, esta app te lleva a Oficina
          if (rol !== 'cargador' && rol !== 'admin') { meta.activa = false; guardarMeta(); poner('error', 'Esta cuenta no es del cargador.'); await FBx.signOut(auth); return; }
          if (meta.uid !== u.uid) meta.subido = {}; // otra cuenta: se vuelve a subir todo
          meta.uid = u.uid; meta.activa = true; meta.correo = u.email; guardarMeta();
          escucharPedidos(); escucharClientes();
          subirYa();
        } catch (e) { rol = meta.rol || null; poner(navigator.onLine ? 'error' : 'sinred', mensaje(e)); }
      });
    })().catch((e) => { arrancando = null; throw e; });
    return arrancando;
  }

  /* --- qué hojas faltan por subir --- */
  const DESDE = '2026-12-12'; // solo se suben hojas de este día en adelante; lo anterior ya está en la oficina
  const dias = () => (leer('rvr:dias', []) || []).filter((f) => f >= DESDE);
  function pendientes() {
    const p = [];
    dias().forEach((f) => { const h = leer('rvr:hoja:' + f, null); if (h && Array.isArray(h.filas) && meta.subido[f] !== (h.updatedAt || 0)) p.push({ f, h }); });
    Object.keys(meta.subido).filter((f) => f >= DESDE).forEach((f) => { if (!leer('rvr:hoja:' + f, null)) p.push({ f, h: null }); }); // hojas borradas
    return p;
  }
  const dentro = () => !!usuario && (rol === 'cargador' || rol === 'admin');
  function programar(ms) { if (!dentro()) return; clearTimeout(timer); timer = setTimeout(subirYa, ms === undefined ? 1500 : ms); }
  async function subirYa() {
    if (!dentro()) return;
    if (subiendo) { otraVez = true; return; }
    const p = pendientes();
    if (!p.length) { poner(navigator.onLine ? 'aldia' : 'sinred'); return; }
    subiendo = true; poner(navigator.onLine ? 'subiendo' : 'sinred');
    try {
      for (const { f, h } of p) {
        const ref = FBx.doc(db, 'cargador', f);
        if (!h) { await FBx.deleteDoc(ref); delete meta.subido[f]; guardarMeta(); continue; }
        const filas = h.filas.filter((r) => (r.cliente || '').trim() || +r.piezas > 0 || +r.repuestos > 0);
        const piezas = filas.reduce((s, r) => s + (Math.floor(+r.piezas) || 0), 0);
        const total = filas.reduce((s, r) => s + (Math.floor(+r.piezas) || 0) * (parseFloat(String(r.unidad).replace(',', '.')) || 0), 0);
        await FBx.setDoc(ref, { fecha: f, hoja: JSON.stringify(h), cargador: h.cargador || '', chofer: h.chofer || '', ventas: filas.length, enviada: h.enviadaNube || 0, piezas, total: Math.round(total * 100) / 100, cambio: h.updatedAt || 0, por: meta.dispositivo, correo: (usuario && usuario.email) || '', actualizado: FBx.serverTimestamp() });
        meta.subido[f] = h.updatedAt || 0; guardarMeta();
      }
      poner('aldia');
    } catch (e) { console.error(e); poner(navigator.onLine ? 'error' : 'sinred', mensaje(e)); }
    finally { subiendo = false; if (otraVez) { otraVez = false; programar(500); } }
  }

  function mensaje(e) {
    const c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return 'Correo o contraseña incorrectos.';
    if (/too-many-requests/.test(c)) return 'Demasiados intentos. Espera unos minutos.';
    if (/network|unavailable/.test(c)) return 'Sin señal. Se sube cuando vuelva.';
    if (/permission-denied/.test(c)) return 'Esta cuenta no tiene permiso.';
    return (e && e.message) || 'Algo falló con la nube.';
  }
  window.addEventListener('online', () => { if (meta.activa && !app) arrancar().catch(() => {}); programar(0); });
  window.addEventListener('offline', () => { if (dentro()) poner('sinred'); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { programar(300); if (dentro() && db) { escucharPedidos(); escucharClientes(); } } });

  return {
    init(cb) { alCambiar = cb || alCambiar; if (meta.activa) { poner(navigator.onLine ? 'conectando' : 'sinred'); arrancar().catch((e) => poner('sinred', mensaje(e))); } else if (localStorage.getItem('pollos-rol')) { esperando = true; setTimeout(() => { if (esperando) { esperando = false; try { alCambiar(); } catch (x) {} } }, 6000); arrancar().catch(() => { esperando = false; try { alCambiar(); } catch (x) {} }); } },
    esperando: () => esperando,
    async entrar(correo, clave) {
      poner('conectando');
      try {
        await arrancar(); const c = await FBx.signInWithEmailAndPassword(auth, correo.trim(), clave);
        const r = await conTiempo(FBx.getDoc(FBx.doc(db, 'roles', c.user.uid)), 8000); const ro = r.exists() ? r.data().rol : null;
        try { localStorage.setItem('pollos-rol', JSON.stringify({ uid: c.user.uid, rol: ro, correo: c.user.email })); } catch (e) {}
        if (ro === 'socio') { location.replace('../oficina/'); return; }
        if (ro === 'chofer') { location.replace('../chofer/'); return; }
        if (ro !== 'cargador' && ro !== 'admin') { await FBx.signOut(auth); throw Object.assign(new Error('Esta cuenta todavía no tiene permiso de cargador.'), { code: 'sin-rol' }); }
        if (meta.uid !== c.user.uid) meta.subido = {};
        rol = ro; meta.rol = ro; meta.uid = c.user.uid; meta.activa = true; meta.correo = c.user.email; guardarMeta();
      }
      catch (e) { const m = /network|unavailable/.test((e && e.code) || '') ? 'Para entrar necesitas señal.' : mensaje(e); poner('error', m); throw new Error(m); }
    },
    async salir() { meta.activa = false; guardarMeta(); if (auth) await FBx.signOut(auth); poner('apagado'); },
    programar,
    pedidos: (f) => { try { return JSON.parse(localStorage.getItem('rvr:pedidos:' + f) || '[]'); } catch (e) { return []; } },
    alPedidos: (cb) => { alPedidos = cb; },
    alClientes: (falta, cb) => { faltaLista = falta; alLista = cb; },
    // envía ya y espera: true = llegó, false = sin señal (se va sola después)
    async enviar(f) {
      if (!dentro()) return false;
      clearTimeout(timer);
      const listo = () => { const h = leer('rvr:hoja:' + f, null); return h && meta.subido[f] === (h.updatedAt || 0); };
      const t0 = Date.now();
      while (Date.now() - t0 < 15000) { if (!subiendo) { await subirYa(); if (listo()) return true; } await new Promise((r) => setTimeout(r, 400)); if (listo()) return true; }
      return listo();
    },
    subido: (f) => { const h = leer('rvr:hoja:' + f, null); return !!h && meta.subido[f] === (h.updatedAt || 0); },
    estado: () => ({ estado, detalle, rol: rol || meta.rol || '', activa: !!meta.activa, dentro: dentro(), correo: (usuario && usuario.email) || meta.correo || '', pendientes: meta.activa ? pendientes().length : 0 }),
  };
})();
