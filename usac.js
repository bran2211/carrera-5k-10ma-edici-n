const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzRpq6FmFIA2UZGon3iwW0vrmr1OMs6SRWFgg_5JRCb_IAuFovRKE6u648zfgkIu3SQWw/exec";

const form = document.getElementById("registrationForm");
const categoriaSelect = document.getElementById("categoria");
const academicFields = document.getElementById("academicFields");
const carnetInput = document.getElementById("carnet");
const divisionInput = document.getElementById("division");
const carreraInput = document.getElementById("carrera");

const resultado = document.getElementById("resultado");
const resultNombre = document.getElementById("resultNombre");
const resultCodigo = document.getElementById("resultCodigo");
const newRegistrationButton = document.getElementById("newRegistration");

function limpiarTexto(texto) {
  return texto.trim().replace(/\s+/g, " ");
}

function validarTelefono(telefono) {
  const regex = /^[0-9]{8}$/;
  return regex.test(telefono);
}

function validarCUI(cui) {
  const regex = /^[0-9]{13}$/;
  return regex.test(cui);
}

function validarCorreo(correo) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(correo);
}

function controlarCamposAcademicos() {
  const categoria = categoriaSelect.value;

  if (categoria === "Estudiantes") {
    academicFields.hidden = false;

    carnetInput.required = true;
    divisionInput.required = true;
    carreraInput.required = true;

  } else {
    academicFields.hidden = true;

    carnetInput.required = false;
    divisionInput.required = false;
    carreraInput.required = false;

    carnetInput.value = "";
    divisionInput.value = "";
    carreraInput.value = "";
  }
}

async function registrarInscripcion(event) {
  event.preventDefault();

  const submitButton = form.querySelector(".submit-button");

  const nombre = limpiarTexto(document.getElementById("nombre").value);
  const telefono = limpiarTexto(document.getElementById("telefono").value);
  const cui = limpiarTexto(document.getElementById("cui").value);
  const correo = limpiarTexto(document.getElementById("correo").value);
  const categoria = categoriaSelect.value;

  let carnet = limpiarTexto(carnetInput.value);
  let division = limpiarTexto(divisionInput.value);
  let carrera = limpiarTexto(carreraInput.value);

  if (categoria !== "Estudiantes") {
    carnet = "";
    division = "";
    carrera = "";
  }

  if (!nombre || !telefono || !cui || !correo || !categoria) {
    alert("Por favor completa todos los campos obligatorios.");
    return;
  }

  if (!validarTelefono(telefono)) {
    alert("El teléfono debe contener exactamente 8 dígitos numéricos.");
    return;
  }

  if (!validarCUI(cui)) {
    alert("El CUI debe contener exactamente 13 dígitos numéricos.");
    return;
  }

  if (!validarCorreo(correo)) {
    alert("Ingresa un correo electrónico válido.");
    return;
  }

  if (categoria === "Estudiantes" && (!carnet || !division || !carrera)) {
    alert("Para estudiantes, el carnet, la división y la carrera son obligatorios.");
    return;
  }

  const datosInscripcion = {
    nombre,
    telefono,
    cui,
    correo,
    categoria,
    carnet,
    division,
    carrera
  };

  try {
    submitButton.disabled = true;
    submitButton.textContent = "Registrando inscripción...";

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(datosInscripcion)
    });

    const result = await response.json();

    if (!result.success) {
      alert(result.message || "No se pudo registrar la inscripción.");
      return;
    }

    mostrarResultado({
      nombre: result.nombre,
      codigo: result.codigo
    });

    form.reset();
    controlarCamposAcademicos();

  } catch (error) {
    console.error(error);
    alert("No se pudo conectar con el servidor de inscripciones. Intenta nuevamente.");

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Registrar inscripción";
  }
}

function mostrarResultado(inscripcion) {
  resultNombre.textContent = inscripcion.nombre;
  resultCodigo.textContent = inscripcion.codigo;

  resultado.hidden = false;
  resultado.scrollIntoView({ behavior: "smooth" });
}

categoriaSelect.addEventListener("change", controlarCamposAcademicos);

form.addEventListener("submit", registrarInscripcion);

newRegistrationButton.addEventListener("click", () => {
  resultado.hidden = true;
  document.getElementById("formulario").scrollIntoView({ behavior: "smooth" });
});

controlarCamposAcademicos();