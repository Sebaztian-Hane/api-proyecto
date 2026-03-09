require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const registros = require('./routes/registros');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors());          // permite peticiones desde Android
app.use(express.json()); // parsea el body en formato JSON

// ─── Ruta raíz: verificar que la API está viva ────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        ok     : true,
        mensaje: 'API ECOLIM S.A.C. funcionando',
        version: '1.0.0'
    });
});

// ─── Rutas principales ────────────────────────────────────────────────────────
app.use('/api/registros', registros);

// ─── Ruta no encontrada (404) ─────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

// ─── Manejo global de errores ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
});

// ─── Iniciar servidor ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n Servidor corriendo en http://localhost:${PORT}`);
    console.log(`\n Endpoints disponibles:`);
    console.log(`   GET    /api/registros`);
    console.log(`   GET    /api/registros?fecha=2024-04-15`);
    console.log(`   GET    /api/registros?tipo=Plástico`);
    console.log(`   GET    /api/registros/:id`);
    console.log(`   POST   /api/registros`);
    console.log(`   DELETE /api/registros/:id`);
    console.log(`   GET    /api/registros/reporte/resumen\n`);
});