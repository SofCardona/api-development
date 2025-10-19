const express = require('express');
const router = express.Router();

function crearRutasUsuarios(usuarioController, authMiddleware) {
    

    router.post('/', async (req, res) => {
        await usuarioController.crearUsuario(req, res);
    });


    router.get('/', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.obtenerUsuarios(req, res);
    });


    router.get('/:id', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.obtenerUsuarioPorId(req, res);
    });


    router.put('/:id', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.actualizarUsuario(req, res);
    });


    router.delete('/:id', authMiddleware.validarToken, async (req, res) => {
        await usuarioController.eliminarUsuario(req, res);
    });

    return router;
}

module.exports = crearRutasUsuarios;