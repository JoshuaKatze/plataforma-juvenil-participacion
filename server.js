const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

// 1. Ruta correcta hacia la carpeta 'data'
const carpetaData = path.join(__dirname, "data");
const rutaCandidatos = path.join(carpetaData, "candidatos.json");

// 2. SEGURIDAD: Si la carpeta 'data' no existe, Node la crea automáticamente
if (!fs.existsSync(carpetaData)) {
  fs.mkdirSync(carpetaData);
}

function leerCandidatos() {
  try {
    // Si el archivo no existe dentro de 'data', lo creamos vacío la primera vez
    if (!fs.existsSync(rutaCandidatos)) {
      fs.writeFileSync(rutaCandidatos, "[]", "utf8");
      return [];
    }
    const data = fs.readFileSync(rutaCandidatos, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error al leer candidatos.json:", error);
    return [];
  }
}

function guardarCandidatos(candidatos) {
  try {
    fs.writeFileSync(rutaCandidatos, JSON.stringify(candidatos, null, 2), "utf8");
  } catch (error) {
    console.error("Error al escribir en candidatos.json:", error);
  }
}

app.get("/api/candidatos", function (req, res) {
  const candidatos = leerCandidatos();
  res.json(candidatos);
});

app.post("/api/candidatos", function (req, res) {
  const nuevoCandidato = {
    id: Date.now(),
    nombre: req.body.nombre,
    rol: req.body.rol,
    propuesta: req.body.propuesta,
    estado: "Perfil de práctica académica"
  };

  if (!nuevoCandidato.nombre || !nuevoCandidato.rol || !nuevoCandidato.propuesta) {
    return res.status(400).json({
      mensaje: "Faltan datos obligatorios"
    });
  }

  const candidatos = leerCandidatos();
  candidatos.push(nuevoCandidato);
  guardarCandidatos(candidatos);

  res.status(201).json({
    mensaje: "Perfil guardado correctamente",
    candidato: nuevoCandidato
  });
});

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});