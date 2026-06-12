const botonMensaje = document.getElementById("btnMensaje");
const mensajeClase = document.getElementById("mensajeClase");

botonMensaje.addEventListener("click", function () {
  mensajeClase.textContent =
    "Clase 27: avanzamos en la estructura del proyecto conectando HTML, CSS y JavaScript.";
});

const botonesPerfil = document.querySelectorAll(".btnPerfil");
const detallePerfil = document.getElementById("detallePerfil");

botonesPerfil.forEach(function (boton) {
  boton.addEventListener("click", function () {
    const perfil = boton.getAttribute("data-perfil");

    detallePerfil.innerHTML = `
      <h3>Información del perfil</h3>
      <p><strong>Perfil seleccionado:</strong> ${perfil}</p>
      <p>
        Este perfil es ficticio y se utiliza únicamente como parte de una práctica académica
        para aprender a construir interfaces de participación ciudadana.
      </p>
      <p>
        No corresponde a una candidatura real, no permite votar y no debe usar datos personales reales.
      </p>
    `;
  });
});

const btnGuardarCandidato = document.getElementById("btnGuardarCandidato");
const mensajeGuardado = document.getElementById("mensajeGuardado");
const contenedorCandidatosGuardados = document.getElementById("contenedorCandidatosGuardados");

// GET: Cargar perfiles de forma segura
async function cargarCandidatosGuardados() {
  try {
    const respuesta = await fetch("/api/candidatos");
    if (!respuesta.ok) throw new Error("Error en el servidor al traer datos");
    
    const candidatos = await respuesta.json();
    contenedorCandidatosGuardados.innerHTML = "";

    candidatos.forEach(function (candidato) {
      const tarjeta = document.createElement("div");
      tarjeta.classList.add("tarjeta-guardada");

      tarjeta.innerHTML = `
        <h3>${candidato.nombre}</h3>
        <p><strong>Rol:</strong> ${candidato.rol}</p>
        <p><strong>Propuesta:</strong> ${candidato.propuesta}</p>
        <p><strong>Estado:</strong> ${candidato.estado}</p>
      `;

      contenedorCandidatosGuardados.appendChild(tarjeta);
    });
  } catch (error) {
    console.error("Error al cargar candidatos:", error);
  }
}

// POST: Guardar perfiles con manejo de estados
btnGuardarCandidato.addEventListener("click", async function (e) {
  e.preventDefault(); // Previene comportamientos extraños del botón

  const nombreInput = document.getElementById("nombreCandidato");
  const rolInput = document.getElementById("rolCandidato");
  const propuestaInput = document.getElementById("propuestaCandidato");

  const nombre = nombreInput.value.trim();
  const rol = rolInput.value.trim();
  const propuesta = propuestaInput.value.trim();

  if (!nombre || !rol || !propuesta) {
    mensajeGuardado.textContent = "Completa nombre, rol y propuesta.";
    mensajeGuardado.style.color = "red";
    return;
  }

  const nuevoPerfil = { nombre, rol, propuesta };

  try {
    mensajeGuardado.textContent = "Guardando perfil...";
    mensajeGuardado.style.color = "#8A1538";

    const respuesta = await fetch("/api/candidatos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(nuevoPerfil)
    });

    const resultado = await respuesta.json();

    if (respuesta.ok) {
      mensajeGuardado.textContent = resultado.mensaje;
      mensajeGuardado.style.color = "green";

      // Limpiar los inputs de forma efectiva
      nombreInput.value = "";
      rolInput.value = "";
      propuestaInput.value = "";

      // Actualizar la lista inmediatamente sin recargar pantalla
      await cargarCandidatosGuardados();
    } else {
      mensajeGuardado.textContent = resultado.mensaje || "Error al guardar.";
      mensajeGuardado.style.color = "red";
    }

  } catch (error) {
    console.error("Error en la petición POST:", error);
    mensajeGuardado.textContent = "No se pudo conectar con el servidor.";
    mensajeGuardado.style.color = "red";
  }
});

// Carga inicial al abrir la página
cargarCandidatosGuardados();