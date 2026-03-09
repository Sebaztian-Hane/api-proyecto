// routes/registros.js — Endpoints CRUD de registros
const express = require('express');
const router  = express.Router();
const pool    = require('../database');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/registros
// Obtener todos los registros
// Filtros opcionales: ?fecha=2024-04-15  o  ?tipo=Plástico
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const { fecha, tipo } = req.query;

        let sql    = 'SELECT * FROM registros';
        let params = [];

        if (fecha && tipo && tipo !== 'Todos') {
            sql += ' WHERE DATE(fecha) = ? AND tipo_residuo = ?';
            params = [fecha, tipo];
        } else if (fecha) {
            sql += ' WHERE DATE(fecha) = ?';
            params = [fecha];
        } else if (tipo && tipo !== 'Todos') {
            sql += ' WHERE tipo_residuo = ?';
            params = [tipo];
        }

        sql += ' ORDER BY fecha DESC';

        const [rows] = await pool.execute(sql, params);
        res.json({ ok: true, data: rows });

    } catch (error) {
        console.error('Error GET /registros:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al obtener registros' });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/registros/reporte/resumen
// Resumen agrupado por tipo (para MyReport)
// Filtros opcionales: ?fechaInicio=2024-04-01&fechaFin=2024-04-30
// ─────────────────────────────────────────────────────────────────────────────
router.get('/reporte/resumen', async (req, res) => {
    try {
        const { fechaInicio, fechaFin } = req.query;

        let sql    = `SELECT tipo_residuo,
                             SUM(peso)  AS total_kg,
                             COUNT(*)   AS cantidad
                      FROM registros`;
        let params = [];

        if (fechaInicio && fechaFin) {
            sql += ' WHERE DATE(fecha) BETWEEN ? AND ?';
            params = [fechaInicio, fechaFin];
        }

        sql += ' GROUP BY tipo_residuo ORDER BY total_kg DESC';

        const [rows] = await pool.execute(sql, params);
        res.json({ ok: true, data: rows });

    } catch (error) {
        console.error('Error GET /reporte/resumen:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al generar reporte' });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/registros/:id
// Obtener un registro por ID
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(
            'SELECT * FROM registros WHERE id = ?', [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Registro no encontrado' });
        }

        res.json({ ok: true, data: rows[0] });

    } catch (error) {
        console.error('Error GET /registros/:id:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al obtener el registro' });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/registros
// Crear nuevo registro (llamado desde Mysync.java en Android)
// Body: { tipoResiduo, peso, cantidadBolsas, ubicacion, fecha }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { tipoResiduo, peso, cantidadBolsas, ubicacion, fecha } = req.body;

        // Validaciones
        if (!tipoResiduo || !peso || !cantidadBolsas || !ubicacion || !fecha) {
            return res.status(400).json({
                ok     : false,
                mensaje: 'Faltan campos: tipoResiduo, peso, cantidadBolsas, ubicacion, fecha'
            });
        }

        if (isNaN(peso) || Number(peso) <= 0) {
            return res.status(400).json({ ok: false, mensaje: 'El peso debe ser mayor a 0' });
        }

        if (isNaN(cantidadBolsas) || Number(cantidadBolsas) <= 0) {
            return res.status(400).json({ ok: false, mensaje: 'La cantidad debe ser mayor a 0' });
        }

        // Insertar en MySQL
        const [result] = await pool.execute(
            `INSERT INTO registros (tipo_residuo, peso, cantidad_bolsas, ubicacion, fecha)
             VALUES (?, ?, ?, ?, ?)`,
            [tipoResiduo, peso, cantidadBolsas, ubicacion, fecha]
        );

        res.status(201).json({
            ok     : true,
            mensaje: 'Registro creado correctamente',
            data   : {
                id: result.insertId,
                tipoResiduo,
                peso,
                cantidadBolsas,
                ubicacion,
                fecha
            }
        });

    } catch (error) {
        console.error('Error POST /registros:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al crear el registro' });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/registros/:id
// Eliminar un registro por ID
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM registros WHERE id = ?', [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Registro no encontrado' });
        }

        res.json({ ok: true, mensaje: 'Registro eliminado correctamente' });

    } catch (error) {
        console.error('Error DELETE /registros/:id:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar el registro' });
    }
});

module.exports = router;