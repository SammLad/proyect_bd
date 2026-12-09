const API_URL =
    window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
        ? "http://localhost:3000"
        : "https://proyect-bd.onrender.com";

// Elementos del DOM
const imagenUrlActualInput = document.getElementById("imagenUrlActual");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const imagenArchivoInput = document.getElementById("imagenArchivo");
const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
const vistaPrevia = document.getElementById("vistaPrevia");
const textoVistaPrevia = document.getElementById("textoVistaPrevia");


// Prouctos
const listaProductos = document.getElementById("listaProductos");
const formulario = document.getElementById("formularioProducto");
const productoId = document.getElementById("productoId");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");


// MENSAJES
const listaMensajes = document.getElementById("listaMensajes");
const formContacto = document.getElementById("formularioContacto");
const mensajeId = document.getElementById("mensajeId");
const nombreCompletoInput = document.getElementById("nombreCompleto");
const emailInput = document.getElementById("email");
const asuntoInput = document.getElementById("asunto");
const mensajeInput = document.getElementById("mensaje");
// Guardamos los productos en memoria para cargarlos facilmente al editar

let productosMemoria = [];

// Imagen SVG por defecto cuano un producto aún no tien imagen subida a Cloudinary

const IMAGEN_POR_DEFECTO =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill="url(#bg)"/> 
      <rect x="135" y="70" width="130" height="90" rx="10" fill="none" stroke="#60a5fa" stroke-width="4"/>
      <line x1="175" y1="180" x2="225" y2="180" stroke="#60a5fa" stroke-width="4" stroke-linecap="round"/>
      <line x1="200" y1="160" x2="200" y2="180" stroke="#60a5fa" stroke-width="4"/>
      <text x="200" y="220" font-family="Arial, sans-serif" font-size="15" fill="#93c5fd" text-anchor="middle">
        MiTienda Tech — Sin imagen
      </text>
    </svg>
  `);

// Convertir un archivo seleccionado en <input type="file" a cadena Base64
function convertirArchivoABase64(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => resolve(lector.result);
        lector.onerror = (error) => reject(error);
        lector.readAsDataURL(archivo);
    });
}

// Mostrar vista previa inmediata cuando el usuario escoge una imagen de su pc

if (imagenUrlActualInput) {
    imagenArchivoInput.addEventListener("change", async (e) => {
        const archivo = e.target.files[0];
        if (!archivo) return;

        const base64 = await convertirArchivoABase64(archivo);
        vistaPreviaImagen.src = base64;
        contenedorVistaPrevia.style.display = "flex";
    });
}

// 1. Función para consultar los productos y mostrarlos en el DOM (READ)
async function cargarProductos() {
    if (!listaProductos) return;

    try {
        const respuesta = await fetch(`${API_URL}/productos`);
        const productos = await respuesta.json();
        productosMemoria = Array.isArray(productos) ? productos : [];

        listaProductos.innerHTML = "";

        if (productos.length === 0) {
            listaProductos.innerHTML = "<p style='color: #64748b;'>No hay productos registrados.</p>";
            return;
        }

        productosMemoria.forEach((producto) => {
            const elemento = document.createElement("div");
            elemento.classList.add("producto");

            const urlFoto = producto.imagen_url ? producto.imagen_url : IMAGEN_POR_DEFECTO;

            elemento.innerHTML = `
        <div class="producto-imagen-box">
          <img src="${urlFoto}" alt="${producto.nombre}" class="producto-img" />
        </div>
        <div class="producto-cuerpo">
          <div>
            <h3>${producto.nombre}</h3>
            <p class="producto-precio">Precio: $${producto.precio}</p>
            <p>Stock: ${producto.stock} unidades</p>
          </div>
          <div class="acciones">
            <button class="btn-editar" onclick="cargarEnFormulario(${producto.id})">Editar</button>
            <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
          </div>
        </div>
      `;
            // HASTA AQUI

            listaProductos.appendChild(elemento);
        });
    } catch (error) {
        console.error("Error al cargar productos:", error);
    }
}

// 2. Cargar datos del producto en el formulario para editar (UPDATE - Paso 1)
function cargarEnFormulario(id) {
    const producto = productosMemoria.find((p) => p.id === id);
    if (!producto) return;

    productoId.value = producto.id;
    nombreInput.value = producto.nombre;
    precioInput.value = producto.precio;
    stockInput.value = producto.stock;
    imagenUrlActualInput.value = producto.imagen_url || "";
    if (imagenArchivoInput) imagenArchivoInput.value = "";

    if (producto.imagen_url && contenedorVistaPrevia) {
        vistaPreviaImagen.src = producto.imagen_url;
        textoVistaPrevia.textContent = "Imagen actual en Cloudinary (elige otra si deseas cambiar)";
        contenedorVistaPrevia.style.display = "flex"; // CAMMBIAR
    } else if (contenedorVistaPrevia) {
        contenedorVistaPrevia.style.display = "none";
    }

    tituloFormulario.textContent = "Editar Producto";
    btnGuardar.textContent = "Actualizar Producto";
    btnCancelar.style.display = "block";
    nombreInput.focus();
}

// Cancelar edición y restaurar formulario
function cancelarEdicion() {
    if (!formulario) return;
    formulario.reset();
    productoId.value = "";

    if (imagenUrlActualInput) imagenUrlActualInput.value = "";
    if (contenedorVistaPrevia) contenedorVistaPrevia.style.display = "none";
    tituloFormulario.textContent = "Registrar Producto";
    btnGuardar.textContent = "Guardar Producto";
    btnCancelar.style.display = "none";
}

if (btnCancelar) {
    btnCancelar.addEventListener("click", cancelarEdicion);
}

// 3. Guardar o Actualizar producto (subiendo la imagen a Cloudinary si se seleccionó una)
if (formulario) {
    formulario.addEventListener("submit", async (event) => {
        event.preventDefault();

        const id = productoId.value;
        const nombre = nombreInput.value.trim();
        const precio = precioInput.value;
        const stock = stockInput.value;
        const imagen_url = imagenUrlActualInput ? imagenUrlActualInput.value : null;
        const archivoSeleccionado = imagenArchivoInput?.files[0];

        const textoOriginalBoton = btnGuardar.textContent;

        try {
            btnGuardar.disabled = true;
            btnGuardar.textContent = archivoSeleccionado ? "Subiendo imagen a Cloudinary..." : "Guardando...";

            let imagenBase64 = null;
            if (archivoSeleccionado) {
                imagenBase64 = await convertirArchivoABase64(archivoSeleccionado);
            }

            const respuesta = await fetch(id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`, {
                method: id ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nombre,
                    precio,
                    stock,
                    imagen_url,
                    imagenBase64,
                }),
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                alert("Aviso: " + (datos.mensaje || "No se pudo guardar el producto."));
                return;
            }

            cancelarEdicion();
            cargarProductos();
        } catch (error) {
            console.error("Error al guardar el producto:", error);
            alert("Error de conexión con el servidor.");
        } finally {
            btnGuardar.disabled = false;
            btnGuardar.textContent = textoOriginalBoton;
        }
    });
}

// 4. Eliminar un producto (DELETE)
async function eliminarProducto(id) {
    const confirmar = confirm("¿Deseas eliminar este producto de la base de datos?");
    if (!confirmar) return;

    try {
        await fetch(`${API_URL}/productos/${id}`, {
            method: "DELETE",
        });

        if (productoId && productoId.value == id) {
            cancelarEdicion();
        }

        cargarProductos();
    } catch (error) {
        console.error("Error al eliminar producto:", error);
    }
}

const btnRecargarMensajes = document.getElementById("btnRecargarMensajes");



// 5. Formulario de contacto (envío a la base de datos vía API - POST /mensajes)
if (formContacto) {
    formContacto.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nombre = document.getElementById("contactoNombre").value.trim();
        const email = document.getElementById("contactoEmail").value.trim();
        const asunto = document.getElementById("contactoAsunto").value.trim();
        const mensaje = document.getElementById("contactoMensaje").value.trim();
        const botonSubmit = formContacto.querySelector("button[type='submit']");

        try {
            if (botonSubmit) {
                botonSubmit.disabled = true;
                botonSubmit.textContent = "Enviando...";
            }

            const respuesta = await fetch(`${API_URL}/mensajes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre, email, asunto, mensaje }),
            });

            const datos = await respuesta.json();

            if (respuesta.ok) {
                alert(datos.mensaje || "¡Mensaje de contacto enviado con éxito!");
                formContacto.reset();
                cargarMensajes(); // Actualiza la lista en tiempo real sin recargar página
            } else {
                alert("Error al enviar mensaje: " + (datos.mensaje || "Ocurrió un problema"));
            }
        } catch (error) {
            console.error("Error al enviar mensaje de contacto:", error);
            alert("No se pudo conectar con el servidor. Verifica que el backend esté encendido.");
        } finally {
            if (botonSubmit) {
                botonSubmit.disabled = false;
                botonSubmit.textContent = "Enviar Mensaje";
            }
        }
    });
}

// 6. Consultar y mostrar los mensajes de contacto en pantalla (READ - GET /mensajes)
// ==========================================================================================================
// Leer mensajes
async function cargarMensajes() {
    if (!listaMensajes) return;

    try {
        const respuesta = await fetch(`${API_URL}/mensajes`);
        const mensajes = await respuesta.json();

        listaMensajes.innerHTML = "";

        if (mensajes.length === 0) {
            listaMensajes.innerHTML = "<p style='color: #64748b;'>No hay mensajes registrados.</p>";
            return;
        }

        mensajes.forEach((msg) => {
            const elemento = document.createElement("div");
            elemento.classList.add("producto");

            elemento.innerHTML = `
                <div>
                  <h3>${msg.nombre}</h3>
                  <p><strong>Email:</strong> ${msg.email}</p>
                  <p><strong>Asunto:</strong> ${msg.asunto}</p>
                  <p><strong>Mensaje:</strong> ${msg.mensaje}</p>
                  <p style="font-size: 0.8rem; color: #94a3b8;">Fecha: ${msg.fecha_hora}</p>
                </div>
                <div class="acciones" style="margin-top: 10px;">
                  <button class="btn-eliminar" onclick="eliminarMensaje(${msg.id})">Eliminar</button>
                </div>
            `;
            listaMensajes.appendChild(elemento);
        });
    } catch (error) {
        console.error("Error al cargar mensajes:", error);
    }
}

// Cargar mensaje

if (formContacto) {
    formContacto.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nombre = nombreCompletoInput.value;
        const email = emailInput.value;
        const asunto = asuntoInput.value;
        const mensaje = mensajeInput.value;

        try {
            const res = await fetch(`${API_URL}/mensajes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre, email, asunto, mensaje }),
            });

            if (res.ok) {
                alert("¡Mensaje enviado con éxito!");
                formContacto.reset();
                cargarMensajes();
            }
        } catch (error) {
            console.error("Error al enviar el mensaje:", error);
        }
    });
}

// Eliminar mensajes

async function eliminarMensaje(id) {
    if (!confirm("¿Deseas eliminar este mensaje?")) return;

    try {
        await fetch(`${API_URL}/mensajes/${id}`, {
            method: "DELETE",
        });
        cargarMensajes();
    } catch (error) {
        console.error("Error al eliminar mensaje:", error);
    }
}

// Botón para refrescar la lista de mensajes manualmente
if (btnRecargarMensajes) {
    btnRecargarMensajes.addEventListener("click", cargarMensajes);
}

// MÓDULO DE RESEÑAS DE PRODUCTOS
const listaResenas = document.getElementById('listaResenas')
const formularioResena = document.getElementById('formularioResena')
const resenaIdInput = document.getElementById('resenaId')
const resenaProductoInput = document.getElementById('resenaProducto')
const resenaClienteInput = document.getElementById('resenaCliente')
const resenaCalificacionInput = document.getElementById('resenaCalificacion')
const resenaEtiquetasInput = document.getElementById('resenaEtiquetas')
const resenaProsInput = document.getElementById('resenasPros')
const resenaContrasInput = document.getElementById('resenasContras')
const resenaComentarioInput = document.getElementById('resenaComentario')
const btnGuardarResena = document.getElementById('btnGuardarResena')
const btnCancelarResena = document.getElementById('btnCancelarResena')
const tituloFormularioResena = document.getElementById('tituloFormularioResena')

let resenasMemoria = []

// 8. Consultar las resenas y mostrarlas en el DOM (READ - GET / resenas)
async function cargarResenas() {
    if (!listaResenas) return;

    try {
        const respuesta = await fetch(`${API_URL}/resenas`);
        const resenas = await respuesta.json();
        resenasMemoria = Array.isArray(resenas) ? resenas : [];

        listaResenas.innerHTML = "";

        if (resenasMemoria.length == 0) {
            listaResenas.innerHTML =
                "<p style='color: #64748b;'>No hay reseñas registradas todavía</p>";
            return;
        }

        resenasMemoria.forEach((resena) => {
            const estrellasLlenas = "★".repeat(Number(resena.calificacion) || 5);
            const estrellasVacias = "☆".repeat(5 - (Number(resena.calificacion) || 5));

            const fechaFormateada = resena.fecha ? new Date(resena.fecha).toLocaleString("es-Es", {
                dateStyle: "short",
                timeStyle: "short",
            })
                : "Reciente";

            const etiquetasHTML =
                Array.isArray(resena.etiquetas) && resena.etiquetas.length > 0
                    ? `<div class="resena-etiquetas">
                        ${resena.etiquetas.map((tag) => `<span class="etiqueta-mongo">${tag}</span>`).join("")}
                      </div>`
                    : "";

            const pros = resena.detalles?.pros || "";
            const contras = resena.detalles?.contras || "";
            const detallesHTML =
                pros || contras
                    ? `<div class="resena-detalles">
                        ${pros ? `<div class="detalle-item detalle-pros"><strong>Pros:</strong> ${pros} </div>` : ""}
                        ${contras ? `<div class="detalle-item detalle-contras"><strong>Contras:</strong> ${contras} </div>` : ""}
                      </div>`
                    : "";

            const tarjeta = document.createElement("div");
            tarjeta.classList.add("tarjeta-resena");

            tarjeta.innerHTML = `
                <div class="resena-encabezado">
                  <div>
                    <div class="resena-producto">${resena.producto}</div>
                    <div class="resena-cliente">Por: <strong>${resena.cliente}</strong></div>
                  </div>
                  <div class="resena-estrellas" title="calificación: ${resena.calificacion} de 5">
                    ${estrellasLlenas}${estrellasVacias}
                  </div> 
                </div>

                <div class="resena-comentario">${resena.comentario}</div>

                ${detallesHTML}
                ${etiquetasHTML}

                <div class="resena-footer">
                  <span class="resena-meta"> Publicado: ${fechaFormateada} </span>
                  <div class="acciones">
                    <button class="btn-editar" onClick="cargarResenaEnFormulario('${resena._id}')">Editar</button>
                    <button class="btn-eliminar" onClick="eliminarResena('${resena._id}')">Eliminar</button>
                  </div>
                </div>
            `;
            listaResenas.appendChild(tarjeta);
        });
    } catch (error) {
        console.error("Error al cargar las reseñas:", error);
        listaResenas.innerHTML =
            "<p style='color: #dc2626;'>Error al conectar con el servidor para obtener las reseñas.</p>";
    }
}

// 9. Cargar los datos de una reseña en el formulario para editarla
function cargarResenaEnFormulario(id) {
    const resena = resenasMemoria.find((r) => r._id === id);
    if (!resena) return;

    resenaIdInput.value = resena._id;
    resenaProductoInput.value = resena.producto;
    resenaClienteInput.value = resena.cliente;
    resenaCalificacionInput.value = resena.calificacion;
    resenaEtiquetasInput.value = Array.isArray(resena.etiquetas) ? resena.etiquetas.join(", ") : "";
    resenaProsInput.value = resena.detalles?.pros || "";
    resenaContrasInput.value = resena.detalles?.contras || "";
    resenaComentarioInput.value = resena.comentario;

    tituloFormularioResena.textContent = "Editar Reseña";
    btnGuardarResena.textContent = "Actualizar Reseña";
    btnCancelarResena.style.display = "block";
    resenaProductoInput.focus();
}


// Cancelar edición de reseña y limpiar el formulario
function cancelarEdicionResena() {
    if (!formularioResena) return;
    formularioResena.reset();

    resenaIdInput.value = "";
    tituloFormularioResena.textContent = "Registrar Reseña";
    btnGuardarResena.textContent = "Guardar Reseña";
    btnCancelarResena.style.display = "none";
}

if (btnCancelarResena) {
    btnCancelarResena.addEventListener("click", cancelarEdicionResena);
}

// 10. Crear o actualizar una reseña (POST /resenas - PUT /resenas/:id)
if (formularioResena) {
    formularioResena.addEventListener("submit", async (event) => {
        event.preventDefault();

        const id = resenaIdInput.value;
        const producto = resenaProductoInput.value.trim();
        const cliente = resenaClienteInput.value.trim();
        const calificacion = Number(resenaCalificacionInput.value);
        const comentario = resenaComentarioInput.value.trim();

        const etiquetas = resenaEtiquetasInput.value.split(",")
            .map((tag) => tag.trim()).filter((tag) => tag !== "");

        const detalles = {
            pros: resenaProsInput.value.trim(),
            contras: resenaContrasInput.value.trim()
        };

        const datosResena = { producto, cliente, calificacion, comentario, etiquetas, detalles, };

        try {
            if (id) {
                await fetch(`${API_URL}/resenas/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(datosResena),
                });
            } else {
                await fetch(`${API_URL}/resenas`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(datosResena),
                });
            }

            cancelarEdicionResena();
            cargarResenas();
        } catch (error) {
            console.error("Error al guardar la reseña:", error);
            alert("No se pudo guardar la reseña. Verifica que el backend esté activo");
        }
    });
}


// 11. Eliminar una resena (DELETE /resenas/:id)
async function eliminarResena(id) {
    const confirmar = confirm("¿Deseas eliminar esta reseña?");
    if (!confirmar) return;

    try {
        await fetch(`${API_URL}/resenas/${id}`, {
            method: "DELETE",
        });

        if (resenaIdInput && resenaIdInput.value === id) {
            cancelarEdicionResena();
        }

        cargarResenas();
    } catch (error) {
        console.error("Error al eliminar la reseña:", error);
    }
}


// Llamados iniciales al cargar la página
cargarProductos();
cargarMensajes();
cargarResenas();