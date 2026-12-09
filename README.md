# Visit Conecta 2027

Prototipo de **Visit Conecta**, subportal de [visitbogota.co](https://visitbogota.co) orientado al turismo **MICE** (Meetings, Incentives, Conferences & Exhibitions).

Es un **wireframe lo-fi navegable**: solo negro, grises y líneas punteadas, sin compromiso gráfico. Está hecho 100 % en HTML, CSS y JavaScript, sin frameworks ni servidor.

## Cómo verlo

Abre `index.html` desde un servidor estático. Por ejemplo, con Python:

```bash
python3 -m http.server 5500
```

y entra a <http://localhost:5500>.

## Páginas

| Página | Contenido |
|---|---|
| `index.html` | Home: hero con buscador "Háblanos de tu evento", Bogotá en cifras (burbujas al hacer scroll), Razones para elegir a Bogotá y Organiza tu evento |
| `razon-ubicacion.html` | Ubicación y esencia: zoom del continente a Bogotá |
| `razon-conectividad.html` | Conectividad: avión que recorre la ruta y revela los datos |
| `razon-infraestructura.html` | Infraestructura: plano del Distrito Ferial que se arma, con contadores |
| `razon-eventos.html` | Anfitriona de eventos internacionales / Casos de éxito: línea horizontal de eventos |
| `listado.html` | Listado tipo e-commerce de locaciones, alojamiento y proveedores, con filtros |

El listado lee su estado de la URL (`?tipo=locaciones&asistentes=100-500&evento=congreso&fecha=2027-03`). Así responde igual desde el buscador del home, el menú principal o las tarjetas.

## Estructura

```
.
├── index.html
├── listado.html
├── razon-*.html          # 4 internas de "Razones para elegir a Bogotá"
├── css/
│   ├── styles.css        # base, header, menú, home
│   ├── razones.css       # internas y escenas de scroll
│   └── listado.css       # listado y filtros
└── js/
    ├── main.js           # menú, submenús, buscador
    ├── razones.js        # escenas ligadas al scroll
    └── listado.js        # datos de ejemplo, filtros, orden
```

## Datos

Los datos de "Bogotá en cifras" y de las internas provienen de [bogotabureau.org](https://bogotabureau.org). Los textos Lorem ipsum, las cifras en `0`/`00` y los resultados del listado son contenido de ejemplo.
