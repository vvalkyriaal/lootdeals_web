# 🎮 LootDeals — Rastreador de Ofertas de Videojuegos en PC

Aplicación web interactiva desarrollada con **HTML5 semántico, CSS3 (Mobile-First, Grid y Flexbox) y JavaScript Vanilla**, conectada en tiempo real a la API pública de **CheapShark** para buscar, filtrar y guardar ofertas de videojuegos digitales en PC.

---

## 📋 Tabla Técnica de Planificación

| Requisitos | Descripción del Requisito | Respuesta del Alumno |
| :--- | :--- | :--- |
| **Temática** | Define de manera clara la temática sobre la que desarrollarás tu web. | Catálogo interactivo de videojuegos digitales en oferta para PC con lista de deseos (Wishlist), comparativa de tiendas y asistente virtual. |
| **Objetivo** | Establece los objetivos funcionales que esperas alcanzar con tu aplicación interactiva. | Permitir a los usuarios buscar ofertas en tiempo real, filtrar por precio máximo, ordenar por descuento o valoración, guardar favoritos con cálculo de ahorro, consultar dudas frecuentes mediante un chatbot y publicar recomendaciones mediante un formulario validado. |
| **Target** | Público objetivo (edad, sector profesional, intereses, etc.). | Jugadores de PC (16 a 40 años), estudiantes y aficionados a los videojuegos interesados en ahorrar dinero y descubrir ofertas oficiales. |
| **Alcance** | Determina el alcance conceptual del proyecto (local, nacional o mundial). | Mundial (catálogo global de tiendas digitales de PC). |
| **Nombre del sitio** | Define un título comercial y atractivo para tu aplicación. | **LootDeals** |
| **Logo del sitio** | Elige o diseña un logotipo que represente la identidad visual de tu web. | `./assets/logo.svg` (Logotipo vectorial de mando de videojuegos). |
| **Paleta de colores** | Define tu paleta de colores. | **Modo Oscuro (Principal):** Fondo `#0F172A`, Tarjetas `#1E293B`, Primario `#818CF8`, Descuento `#34D399`, Texto `#F8FAFC`.<br>**Modo Claro:** Fondo `#F8FAFC`, Tarjetas `#FFFFFF`, Primario `#6366F1`, Descuento `#10B981`, Texto `#0F172A`. |
| **Nombre y URL API externa** | Endpoint o servicio API público que consumirá la aplicación. | **CheapShark API**<br>`https://www.cheapshark.com/api/1.0/deals?pageSize=18&sortBy=Deal%20Rating` |
| **Tipografía principal** | Elegir la tipografía para los títulos y encabezados. | **Poppins** (Google Fonts) — H1: `1.65rem` (26px), H2: `1.45rem` (23px), H3: `1.05rem` (17px). |
| **Tipografía secundaria** | Elegir la tipografía para los textos de párrafo y cuerpo de contenido. | **Inter** (Google Fonts) — Párrafos: `1rem` (16px). |
| **Repositorio GitHub** | Enlace URL del repositorio público en GitHub. | `https://github.com/vvalkyriaal/lootdeals-web` |
| **Despliegue Vercel** | Enlace URL público de la aplicación operativa en Vercel. | `https://lootdeals-web.vercel.app` |

---

## ⚙️ Funcionamiento de la Aplicación

1. **Navegación por Pestañas (SPA Vanilla JS):**
   * **🔥 Ofertas:** Carga dinámicamente 18 ofertas reales desde *CheapShark API* mediante `fetch()` con `async/await` y control de errores `try...catch`. Incluye buscador en tiempo real, filtro por precio máximo, selector de ordenación y botón colapsable para ocultar/mostrar filtros.
   * **❤️ Favoritos (Wishlist):** Permite guardar y eliminar juegos favoritos persistentes en `localStorage`, calculando automáticamente el ahorro potencial total. Incluye una tabla comparativa de tiendas digitales (Steam, GOG, Epic Games, Humble Store).
   * **💬 Comunidad:** Formulario accesible con validación nativa HTML5 y retroalimentación visual en tiempo real.
2. **🤖 Asistente Virtual (LootBot):** Widget flotante desplegable/minimizable que responde preguntas frecuentes mediante botones rápidos o análisis de palabras clave escritas por el usuario.
3. **♿ Accesibilidad y Diseño Adaptativo:** Enfoque *Mobile-First* con CSS Grid y Flexbox, variables CSS en `:root`, conmutador de Modo Oscuro/Claro, botón de aumento de tamaño de fuente (`A+`) y elementos interactivos con área táctil mínima de `48px x 48px`.

---

## 🖼️ Capturas de Pantalla y Bocetos

* **Boceto Mobile:** `./assets/boceto-mobile.png`
* **Boceto Escritorio:** `./assets/boceto-desktop.png`
* **Vista Principal:** `./assets/captura-ofertas.png`

---

## 🤖 Declaración Transparente de IA

Para el desarrollo de este proyecto se ha consultado un asistente de Inteligencia Artificial (Gemini) como herramienta de apoyo en las siguientes tareas:
* **Planificación y arquitectura:** Lluvia de ideas sobre la temática, selección de una API pública sin problemas de CORS (*CheapShark API*) y estructuración modular de carpetas.
* **Maquetación y estilos:** Revisión de buenas prácticas de accesibilidad (tamaños táctiles de 48px, atributos ARIA y variables CSS en `:root`).
* **Lógica JavaScript:** Depuración de la gestión asíncrona con `fetch()` / `try...catch`, persistencia en `localStorage` y lógica de respuestas del asistente *LootBot*.

Todo el código ha sido revisado, probado en entorno local con Visual Studio Code y desplegado manualmente por la alumna.