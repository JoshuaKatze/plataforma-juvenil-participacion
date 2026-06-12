const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

// 1. Ruta correcta hacia la carpeta 'data'
const carpetaData = path.join(__dirname, "data");
const rutaCandidatos = path.join(carpetaData, "candidatos.json")
const rutaVotos = path.join(__dirname, "data", "votos.json");

function leerVotos() {
  const data = fs.readFileSync(rutaVotos, "utf8");
  return JSON.parse(data);
}

function guardarVotos(votos) {
  fs.writeFileSync(rutaVotos, JSON.stringify(votos, null, 2));
};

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

app.get("/api/votos", function (req, res) {
  const votos = leerVotos();
  res.json(votos);
});

app.post("/api/votos", function (req, res) {
  const identificacion = req.body.identificacion;
  const candidato = req.body.candidato;

  if (!identificacion || !candidato) {
    return res.status(400).json({
      mensaje: "Faltan datos: identificación o candidato"
    });
  }

  const votos = leerVotos();

  const yaVoto = votos.find(function (voto) {
    return voto.identificacion === identificacion;
  });

  if (yaVoto) {
    return res.status(400).json({
      mensaje: "Esta identificación ya registró un voto pedagógico"
    });
  }

  const nuevoVoto = {
    id: Date.now(),
    identificacion: identificacion,
    candidato: candidato,
    fecha: new Date().toISOString()
  };

  votos.push(nuevoVoto);
  guardarVotos(votos);

  res.status(201).json({
    mensaje: "Voto pedagógico guardado correctamente",
    voto: nuevoVoto
  });
});

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});