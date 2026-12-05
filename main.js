// Textos y líneas que aparecen con un barrido al entrar en pantalla (como en Wix):
// arrancan apenas asoman ~30px y se animan una sola vez.
(function () {
  const items = document.querySelectorAll('.reveal, .glide-m');
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -30px 0px', threshold: 0 });
  const start = () => items.forEach(el => io.observe(el));
  // Si la intro está en pantalla, las animaciones esperan a que termine
  if (document.documentElement.classList.contains('si-lock')) window.addEventListener('silvestri:intro-fin', start, { once: true });
  else start();
})();

// Video de "¿Cómo ejercemos la defensa?": se reproduce solo cuando está a la vista
// y un clic lo pausa o lo reanuda (igual que en Wix).
(function () {
  const v = document.querySelector('.defensa__media video');
  if (!v) return;
  let pausadoPorUsuario = false;
  // Con "reducir movimiento" activado, el video arranca pausado
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { pausadoPorUsuario = true; v.removeAttribute('autoplay'); v.pause(); }
  const caja = v.closest('.defensa__media');
  const alternar = () => {
    if (v.paused) { pausadoPorUsuario = false; v.play().catch(() => {}); }
    else { pausadoPorUsuario = true; v.pause(); }
  };
  caja.addEventListener('click', alternar);
  caja.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(); } });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !pausadoPorUsuario) v.play().catch(() => {});
      else if (!e.isIntersecting) v.pause();
    }).observe(v);
  }
})();

// ============ MAPA DEL PIE (Google Maps) ============
// Sin clave: muestra el mapa común de Google (iframe), centrado en la sede de La Plata.
// Con clave: queda IGUAL al de Wix (oscuro, 3 oficinas, globo "Sede La Plata" abierto).
// Para activarlo, pegá tu clave entre las comillas:
const GOOGLE_MAPS_KEY = 'AIzaSyAEINSu9xkGDg3D-wK-rk_7II4Iml3lJNM';

(function () {
  const el = document.getElementById('mapa');
  if (!el) return;
  // En tablet y celular el mapa está oculto: no se carga (no gasta cargas de Google)
  if (getComputedStyle(el).display === 'none') return;
  const oficinas = [
    { nombre: 'Sede La Plata',   lat: -34.9204948, lng: -57.9535657 },
    { nombre: 'Oficina Dolores', lat: -36.3152317, lng: -57.6753107 },
    { nombre: 'Oficina Pila',    lat: -35.999892,  lng: -58.1456885 },
  ];

  // Mapa común de Google, oscurecido con un filtro (se usa sin clave o si Google rechaza la clave,
  // por ejemplo al abrir el sitio desde tu PC: la clave solo funciona en silvestriabogados.com.ar).
  function mapaSimple() {
    el.innerHTML = '<iframe class="mapa-oscuro" title="Mapa - Sede La Plata" loading="lazy" referrerpolicy="no-referrer-when-downgrade" ' +
      'src="https://maps.google.com/maps?q=' + oficinas[0].lat + ',' + oficinas[0].lng + '&z=6&hl=es&output=embed"></iframe>';
  }
  window.gm_authFailure = mapaSimple;
  if (!GOOGLE_MAPS_KEY || location.protocol === 'file:') { mapaSimple(); return; }

  // Estilo oscuro exacto del sitio de Wix
  const estilo = [
    {featureType:'all',elementType:'labels.text.fill',stylers:[{saturation:36},{color:'#000000'},{lightness:40}]},
    {featureType:'all',elementType:'labels.text.stroke',stylers:[{visibility:'on'},{color:'#000000'},{lightness:16}]},
    {featureType:'all',elementType:'labels.icon',stylers:[{visibility:'off'}]},
    {featureType:'administrative',elementType:'geometry.fill',stylers:[{color:'#000000'},{lightness:20}]},
    {featureType:'administrative',elementType:'geometry.stroke',stylers:[{color:'#000000'},{lightness:17},{weight:1.2}]},
    {featureType:'administrative.locality',elementType:'labels.text',stylers:[{visibility:'on'},{color:'#ff0000'}]},
    {featureType:'administrative.locality',elementType:'labels.text.fill',stylers:[{color:'#ff549b'}]},
    {featureType:'administrative.locality',elementType:'labels.text.stroke',stylers:[{weight:0.01},{color:'#ff549b'}]},
    {featureType:'landscape',elementType:'geometry',stylers:[{color:'#000000'},{lightness:20}]},
    {featureType:'poi',elementType:'geometry',stylers:[{color:'#000000'},{lightness:21}]},
    {featureType:'road.highway',elementType:'geometry.fill',stylers:[{color:'#000000'},{lightness:17}]},
    {featureType:'road.highway',elementType:'geometry.stroke',stylers:[{color:'#000000'},{lightness:29},{weight:0.2}]},
    {featureType:'road.arterial',elementType:'geometry',stylers:[{color:'#000000'},{lightness:18}]},
    {featureType:'road.local',elementType:'geometry',stylers:[{color:'#000000'},{lightness:16}]},
    {featureType:'road.local',elementType:'geometry.stroke',stylers:[{color:'#00aadc'}]},
    {featureType:'transit',elementType:'geometry',stylers:[{color:'#000000'},{lightness:19}]},
    {featureType:'water',elementType:'geometry',stylers:[{color:'#000000'},{lightness:17}]}
  ];

  window.iniciarMapa = function () {
    const mapa = new google.maps.Map(el, {
      center: { lat: oficinas[0].lat, lng: oficinas[0].lng }, zoom: 4,
      styles: estilo, mapTypeControl: false, streetViewControl: false,
      zoomControl: true, fullscreenControl: true
    });
    const globo = new google.maps.InfoWindow();
    oficinas.forEach((o, i) => {
      const m = new google.maps.Marker({ position: { lat: o.lat, lng: o.lng }, map: mapa, title: o.nombre });
      const html = '<strong>' + o.nombre + '</strong><br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + o.lat + ',' + o.lng + '">Direcciones</a>';
      m.addListener('click', () => { globo.setContent(html); globo.open(mapa, m); });
      if (i === 0) { globo.setContent(html); globo.open(mapa, m); }
    });
  };
  // Se carga recién cuando el pie se acerca a la pantalla
  const cargar = () => {
    const s = document.createElement('script');
    s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(GOOGLE_MAPS_KEY) + '&language=es&region=AR&loading=async&callback=iniciarMapa';
    s.async = true;
    s.onerror = mapaSimple;   // si Google no responde, mapa común
    document.head.appendChild(s);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); cargar(); } }, { rootMargin: '400px' });
    io.observe(el);
  } else cargar();
})();

// Celular: el título y la línea del encabezado se desvanecen al bajar (0 a ~110px), con un leve retardo
(function () {
  const el = document.querySelector('.m-marca');
  if (!el) return;
  const DIST = 110;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actual = 1, objetivo = 1, corriendo = false;
  const calc = () => { objetivo = Math.max(0, 1 - scrollY / DIST); };
  const paso = () => {
    actual += (objetivo - actual) * (reduce ? 1 : 0.12);
    if (Math.abs(objetivo - actual) < 0.002) actual = objetivo;
    el.style.opacity = actual.toFixed(3);
    el.style.visibility = actual === 0 ? 'hidden' : 'visible';
    if (actual !== objetivo) requestAnimationFrame(paso); else corriendo = false;
  };
  const tick = () => { calc(); if (!corriendo) { corriendo = true; requestAnimationFrame(paso); } };
  addEventListener('scroll', tick, { passive: true });
  calc(); actual = objetivo; el.style.opacity = actual;
})();
