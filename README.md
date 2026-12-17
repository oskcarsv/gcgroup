# GCG — GT Consulting Group · Landing MVP

Sitio estático: HTML, CSS y JS sin dependencias ni paso de build.

```
index.html            Contenido y estructura
assets/css/styles.css Sistema visual (colores, tipografía, layout)
assets/js/main.js     Nav, animaciones, configurador "¿Cuál es su reto?", formulario, topografía del hero
```

## Sistema visual

- **Color:** blanco, negro y azul cobalto `#1B3BFF` en bloques completos (sin degradados).
- **Tipografía:** Host Grotesk, grande y con tracking negativo en titulares.
- **Firma visual "Señal":** imágenes trazadas con líneas verticales que se disuelven en píxeles
  (`assets/js/main.js`, objeto `FIELDS`). El hero dibuja los volcanes de Agua, Acatenango y Fuego.
  Las fotos reales de los socios deberían pasar por el mismo tratamiento o ir en B/N con el mismo encuadre.

## Ver en local

```bash
python3 -m http.server 8000   # luego abrir http://localhost:8000
```

## Publicar

Arrastrar la carpeta a Vercel, Netlify o Cloudflare Pages. No requiere configuración.

## Pendiente antes de lanzar

- [ ] Confirmar el nombre final (GCG / GT Consulting Group / GC Group) y el logo
- [ ] Fotos (B/N, mismo encuadre), nombres y cargos reales de los socios (sección "La firma")
- [ ] Artículos reales para "Perspectivas" (hoy dicen "Próximamente")
- [ ] Casos de éxito con cifras verificables
- [ ] Conectar el formulario a un backend (Formspree, Resend, HubSpot…); hoy abre el cliente de correo
- [ ] Versión en inglés si el cliente objetivo incluye Norteamérica
- [ ] Imagen para compartir (Open Graph) y favicon

## Experiencia de scroll

`assets/js/main.js`, sección "EXPERIENCIA DE SCROLL". Usa Lenis (scroll suave) y GSAP + ScrollTrigger desde jsDelivr.
Si no cargan, o si el usuario tiene activado "reducir movimiento", el sitio funciona sin animaciones.

- Hero: el titular entra línea por línea, la retícula se dibuja, foto y cuadros con parallax.
- Señal → ciudad: la banda de volcanes trazados se fija en pantalla y se revela la fotografía real de Ciudad de Guatemala.
- Statement: las palabras se encienden mientras se lee.
- Cifras que cuentan, método que avanza con el scroll (sección fijada), imágenes que se revelan con máscara.
- Marquee "Hablemos · Let's talk" que acelera con la velocidad del scroll; el "GCG" del footer emerge al final.

## Fotografía

Imágenes de Unsplash (licencia Unsplash, uso comercial permitido) en `assets/img/`. IDs originales:
guatemala-volcanes `1785353442276-851086048050`, antigua-arco `1775132678892-54a608a85766`,
volcan-fuego `1607482701496-a08ee0543a75`, fuego-erupcion `1709501803681-5e77ebe27960`,
oficina-atrio `1531972111231-7482a960e109`, ciudad-atardecer `1787244808730-e36c48aca71c`,
oficina-equipo `1531973576160-7125cd663d86`. Idealmente reemplazarlas por una sesión propia.
