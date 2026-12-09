/* HINKO Ingeniería — comportamiento compartido por todas las páginas */
(function(){
  const page=location.pathname.replace(/^\/|\.html$/g,'')||'inicio';
  const svc=document.body.dataset.svc||'';
  window.dataLayer=window.dataLayer||[];

  /* ---------- nav ---------- */
  const nav=document.getElementById('nav');
  const onScroll=()=>nav&&nav.classList.toggle('scrolled',window.scrollY>30);
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  const mt=document.getElementById('menuToggle');
  const closeMenu=()=>{document.body.classList.remove('menu-open');mt&&mt.setAttribute('aria-expanded','false');};
  mt&&mt.addEventListener('click',()=>{const o=document.body.classList.toggle('menu-open');mt.setAttribute('aria-expanded',o?'true':'false');});
  document.querySelectorAll('#mobile-menu a').forEach(a=>a.addEventListener('click',closeMenu));
  window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

  /* ---------- reveal ---------- */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  /* ---------- eventos de clic para GTM: call · whatsapp · agendar_click ---------- */
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-ev]');
    if(a)window.dataLayer.push({event:a.dataset.ev,servicio:a.dataset.svc||svc||page,pagina:location.pathname});
  });

  /* ---------- pantalla de entrada (solo si la visita entra por el inicio; la activa el <head> de index.html) ---------- */
  // Toda página marca la sesión: quien entra por una página de servicio (Google Ads) no la ve luego en el inicio.
  try{sessionStorage.setItem('hk_intro','1');}catch(e){}
  const root=document.documentElement;
  if(root.classList.contains('intro')){
    const intro=document.getElementById('intro');
    const saltar=['pointerdown','keydown','wheel','touchstart'];
    let fuera=false;
    const terminar=()=>{
      if(fuera)return;fuera=true;
      saltar.forEach(t=>window.removeEventListener(t,terminar));
      root.classList.replace('intro','intro-fin');
      setTimeout(()=>{root.classList.remove('intro-fin');intro&&intro.remove();},500);
    };
    saltar.forEach(t=>window.addEventListener(t,terminar,{passive:true}));
    setTimeout(terminar,2000);  // logo completo a los ~1,45 s; medio segundo a la vista y sale
  }

  /* ---------- aviso de cookies (Google Consent Mode v2) ---------- */
  // El consentimiento por defecto ("denied") se fija en el <head> antes de GTM. Aquí se pregunta y se actualiza.
  // La decisión dura 12 meses; luego se vuelve a preguntar.
  const CK='hk_cookies';
  let ck=null;
  try{ck=JSON.parse(localStorage.getItem(CK)||'null');}catch(e){}
  if(ck&&!(Date.now()-ck.t<31536e6))ck=null;
  let acepta=!!(ck&&ck.v==='aceptadas'); // solo con cookies aceptadas la atribución se guarda 90 días
  const gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  const bar=document.createElement('div');
  bar.className='ckbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Aviso de cookies');
  bar.innerHTML='<p>Usamos cookies propias y de Google para medir las visitas y la efectividad de nuestros anuncios. Puede aceptarlas o rechazarlas: el sitio funciona igual. <a href="/tratamiento-de-datos#cookies">Más información</a></p>'+
    '<div class="b"><button type="button" data-ck="rechazadas">Rechazar</button><button type="button" data-ck="aceptadas">Aceptar</button></div>';
  bar.hidden=!!ck;
  document.body.appendChild(bar);
  bar.addEventListener('click',e=>{
    const b=e.target.closest('[data-ck]');if(!b)return;
    const v=b.dataset.ck,g=v==='aceptadas'?'granted':'denied';
    try{localStorage.setItem(CK,JSON.stringify({v,t:Date.now()}));}catch(_){}
    gtag('consent','update',{analytics_storage:g,ad_storage:g,ad_user_data:g,ad_personalization:g});
    window.dataLayer.push({event:'cookie_consent',decision:v});
    acepta=v==='aceptadas';
    if(!acepta){try{localStorage.removeItem('hk_origen');}catch(_){}}  // al rechazar se borra lo guardado
    guardarOrigen();
    bar.hidden=true;
  });
  document.addEventListener('click',e=>{if(e.target.closest('.ck-open')){bar.hidden=false;bar.querySelector('[data-ck]').focus();}});

  /* ---------- origen de la visita (Google Ads / UTM) ---------- */
  // Último clic con atribución. Con cookies aceptadas se guarda 90 días en localStorage (ventana de Google Ads),
  // para no perderlo si el visitante vuelve otro día a escribir. Si las rechazó (o aún no decide), solo dura la
  // sesión (sessionStorage), como antes. Un clic nuevo con gclid/UTM reemplaza al anterior.
  // Si el navegador bloquea el almacenamiento, vive en memoria durante la página.
  const KEYS=['utm_source','utm_medium','utm_campaign','utm_term','gclid','gbraid','wbraid'];
  const TTL=90*24*60*60*1000;
  const acceso=n=>{try{const st=window[n];st.setItem('hk_t','1');st.removeItem('hk_t');return st;}catch(e){return null;}};
  const sLocal=acceso('localStorage'),sSesion=acceso('sessionStorage');
  const leer=st=>{
    try{
      const r=st&&JSON.parse(st.getItem('hk_origen')||'null');
      if(r&&r.at&&Date.now()-r.at<TTL)return r;
      if(st)st.removeItem('hk_origen');
    }catch(e){}
    return null;
  };
  if(!acepta&&sLocal){try{sLocal.removeItem('hk_origen');}catch(e){}}  // sin cookies aceptadas no se conserva nada entre visitas
  let origen=(acepta&&leer(sLocal))||leer(sSesion)||{};
  const guardarOrigen=()=>{
    if(!origen.at)return;
    try{
      const j=JSON.stringify(origen);
      if(acepta&&sLocal)sLocal.setItem('hk_origen',j);
      else if(sSesion)sSesion.setItem('hk_origen',j);
    }catch(e){}
  };
  const qs=new URLSearchParams(location.search);
  if(KEYS.some(k=>qs.get(k))){
    origen={at:Date.now(),landing:location.pathname};
    KEYS.forEach(k=>{if(qs.get(k))origen[k]=qs.get(k).slice(0,255);});  // 255: un gclid truncado no sirve
    guardarOrigen();
  }
  // Respaldo del gclid: cookie llamada exactamente `gclid` (la guarda la etiqueta de GTM). Solo se lee con cookies
  // aceptadas, igual que el resto de lo que se conserva entre visitas. Se lee al enviar el formulario, no al cargar.
  const gclidCookie=()=>{
    if(!acepta)return '';
    const m=document.cookie.match(/(?:^|;\s*)gclid=([^;]*)/);
    try{return m?decodeURIComponent(m[1]).trim().slice(0,255):'';}catch(e){return '';}
  };
  // Campos que viajan al CRM como columnas propias (solo los que existen)
  const origenCampos=()=>{
    const o={};
    KEYS.forEach(k=>{if(origen[k])o[k]=origen[k];});
    if(origen.at){o.atribucion_at=new Date(origen.at).toISOString();o.landing_url=origen.landing;}
    // gclid: 1) el de la URL (o el del último clic guardado); 2) cookie `gclid`; 3) vacío. La URL gana sobre la cookie.
    if(!o.gclid){const c=gclidCookie();if(c)o.gclid=c;}
    return o;
  };

  /* ---------- formularios de visita → CRM (app.hinko.co) ---------- */
  const POLITICA='v1 del 7/11/2026'; // actualizar si cambia tratamiento-de-datos.html
  document.querySelectorAll('form.hk-form').forEach(form=>{
    const box=form.parentElement;
    const ok=box.querySelector('.fok');
    const err=form.querySelector('.err');
    const btn=form.querySelector('button[type=submit]');
    const label=btn.innerHTML;
    const errTxt=err.textContent;
    form.addEventListener('input',e=>{e.target.style.borderColor='';});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      err.style.display='none';err.textContent=errTxt;
      if(!form.checkValidity()){
        form.classList.add('tried');
        err.style.display='block';
        form.querySelectorAll(':invalid').forEach(x=>x.style.borderColor='#C27070');
        return;
      }
      btn.disabled=true;btn.textContent='Enviando…';
      try{
        const data=Object.fromEntries(new FormData(form));
        // Campo de calificación propio de cada página (tipo de propiedad, espacio, necesidad…): va como dato separado,
        // el CRM lo guarda en su propio campo (no se mezcla con el mensaje del cliente)
        form.querySelectorAll('[data-extra]').forEach(el=>{
          if(el.value&&!data.solicitud_valor){data.solicitud_tipo=el.dataset.extra;data.solicitud_valor=el.value;}
          delete data[el.name];
        });
        // Autorización de datos personales (Ley 1581 de 2012): el CRM la guarda con el contacto (fecha del servidor y
        // versión de la política). La casilla de información comercial es opcional y aparte.
        const autorizaDatos=!!data.autoriza_datos;
        const comercial=!!data.autoriza_comercial;
        delete data.autoriza_datos;delete data.autoriza_comercial;
        data.autoriza_datos=autorizaDatos;   // el servidor la exige: sin esto responde 400
        data.acepta_comercial=comercial;     // define si el contacto queda suscrito a campañas de correo
        data.politica_version=POLITICA;
        data.mensaje=(data.mensaje||'').trim();   // solo lo que escribió el cliente
        Object.assign(data,origenCampos());  // gclid, gbraid, wbraid, utm_*, landing_url, atribucion_at
        const res=await fetch(form.action,{method:'POST',body:JSON.stringify(data),headers:{'Accept':'application/json','Content-Type':'application/json'}});
        if(!res.ok)throw new Error('server');
        window.dataLayer.push({event:'formulario_enviado',servicio:data.servicio||'',pagina:location.pathname});
        window.dataLayer.push({event:'generate_lead',servicio:data.servicio||'',pagina:location.pathname});
        form.style.display='none';ok.style.display='block';
      }catch(_){
        err.textContent='No se pudo enviar. Intente de nuevo o escríbanos por WhatsApp.';
        err.style.display='block';
        btn.disabled=false;btn.innerHTML=label;
      }
    });
  });
})();
