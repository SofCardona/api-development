class EstadisticasController {
    constructor(usuarioModel, tokenModel) {
        this.usuarioModel = usuarioModel;
        this.tokenModel = tokenModel;
    }

    /**
     * Obtener estadísticas generales
     */
    async obtenerEstadisticasGenerales(req, res) {
        try {
            const estadisticas = await this.usuarioModel.obtenerEstadisticas();

            res.json({
                mensaje: 'Estadísticas generales obtenidas exitosamente',
                estadisticas: {
                    resumen: {
                        total_usuarios: estadisticas.total_usuarios,
                        usuarios_activos: estadisticas.usuarios_activos,
                        usuarios_inactivos: estadisticas.usuarios_inactivos
                    },
                    registros: {
                        hoy: estadisticas.registros_hoy,
                        esta_semana: estadisticas.registros_semana,
                        este_mes: estadisticas.registros_mes
                    }
                },
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener estadísticas generales:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener las estadísticas generales'
            });
        }
    }

    /**
     * Obtener estadísticas detalladas por período
     */
    async obtenerEstadisticasDetalladas(req, res) {
        try {
            const estadisticasDetalladas = await this.usuarioModel.obtenerEstadisticasDetalladas();

            res.json({
                mensaje: 'Estadísticas detalladas obtenidas exitosamente',
                estadisticas: {
                    por_dia: {
                        descripcion: 'Registros de usuarios por día (últimos 30 días)',
                        datos: estadisticasDetalladas.diario
                    },
                    por_semana: {
                        descripcion: 'Registros de usuarios por semana (últimas 12 semanas)',
                        datos: estadisticasDetalladas.semanal
                    },
                    por_mes: {
                        descripcion: 'Registros de usuarios por mes (últimos 12 meses)',
                        datos: estadisticasDetalladas.mensual
                    }
                },
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener estadísticas detalladas:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener las estadísticas detalladas'
            });
        }
    }

    /**
     * Obtener estadísticas por día
     */
    async obtenerEstadisticasDiarias(req, res) {
        try {
            const estadisticasDetalladas = await this.usuarioModel.obtenerEstadisticasDetalladas();

            res.json({
                mensaje: 'Estadísticas diarias obtenidas exitosamente',
                periodo: 'Últimos 30 días',
                estadisticas: estadisticasDetalladas.diario,
                total_dias: estadisticasDetalladas.diario.length,
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener estadísticas diarias:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener las estadísticas diarias'
            });
        }
    }

    /**
     * Obtener estadísticas por semana
     */
    async obtenerEstadisticasSemanales(req, res) {
        try {
            const estadisticasDetalladas = await this.usuarioModel.obtenerEstadisticasDetalladas();

            res.json({
                mensaje: 'Estadísticas semanales obtenidas exitosamente',
                periodo: 'Últimas 12 semanas',
                estadisticas: estadisticasDetalladas.semanal,
                total_semanas: estadisticasDetalladas.semanal.length,
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener estadísticas semanales:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener las estadísticas semanales'
            });
        }
    }

    /**
     * Obtener estadísticas por mes
     */
    async obtenerEstadisticasMensuales(req, res) {
        try {
            const estadisticasDetalladas = await this.usuarioModel.obtenerEstadisticasDetalladas();

            res.json({
                mensaje: 'Estadísticas mensuales obtenidas exitosamente',
                periodo: 'Últimos 12 meses',
                estadisticas: estadisticasDetalladas.mensual,
                total_meses: estadisticasDetalladas.mensual.length,
                fecha_consulta: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al obtener estadísticas mensuales:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudieron obtener las estadísticas mensuales'
            });
        }
    }

    /**
     * Obtener reporte completo de estadísticas
     */
    async obtenerReporteCompleto(req, res) {
        try {
            const [estadisticasGenerales, estadisticasDetalladas] = await Promise.all([
                this.usuarioModel.obtenerEstadisticas(),
                this.usuarioModel.obtenerEstadisticasDetalladas()
            ]);

            // Calcular tendencias
            const tendencias = this.calcularTendencias(estadisticasDetalladas);

            res.json({
                mensaje: 'Reporte completo de estadísticas obtenido exitosamente',
                reporte: {
                    resumen_general: {
                        total_usuarios: estadisticasGenerales.total_usuarios,
                        usuarios_activos: estadisticasGenerales.usuarios_activos,
                        usuarios_inactivos: estadisticasGenerales.usuarios_inactivos,
                        porcentaje_activos: ((estadisticasGenerales.usuarios_activos / estadisticasGenerales.total_usuarios) * 100).toFixed(2) + '%'
                    },
                    registros_recientes: {
                        hoy: estadisticasGenerales.registros_hoy,
                        esta_semana: estadisticasGenerales.registros_semana,
                        este_mes: estadisticasGenerales.registros_mes
                    },
                    tendencias: tendencias,
                    estadisticas_detalladas: {
                        por_dia: estadisticasDetalladas.diario.slice(0, 7), // Últimos 7 días
                        por_semana: estadisticasDetalladas.semanal.slice(0, 4), // Últimas 4 semanas
                        por_mes: estadisticasDetalladas.mensual.slice(0, 6) // Últimos 6 meses
                    }
                },
                fecha_generacion: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error al generar reporte completo:', error);
            res.status(500).json({
                error: 'Error interno del servidor',
                mensaje: 'No se pudo generar el reporte completo'
            });
        }
    }

    /**
     * Calcular tendencias de crecimiento
     */
    calcularTendencias(estadisticasDetalladas) {
        try {
            const diarios = estadisticasDetalladas.diario;
            const semanales = estadisticasDetalladas.semanal;
            const mensuales = estadisticasDetalladas.mensual;

            // Tendencia diaria (comparar últimos 7 días con anteriores 7 días)
            const ultimosSieteDias = diarios.slice(0, 7).reduce((sum, day) => sum + day.cantidad, 0);
            const anterioresSieteDias = diarios.slice(7, 14).reduce((sum, day) => sum + day.cantidad, 0);
            const tendenciaDiaria = anterioresSieteDias > 0 
                ? ((ultimosSieteDias - anterioresSieteDias) / anterioresSieteDias * 100).toFixed(2)
                : 0;

            // Tendencia semanal (comparar últimas 2 semanas)
            const ultimasSemanas = semanales.slice(0, 2).reduce((sum, week) => sum + week.cantidad, 0);
            const anterioresSemanas = semanales.slice(2, 4).reduce((sum, week) => sum + week.cantidad, 0);
            const tendenciaSemanal = anterioresSemanas > 0 
                ? ((ultimasSemanas - anterioresSemanas) / anterioresSemanas * 100).toFixed(2)
                : 0;

            // Tendencia mensual (comparar últimos 2 meses)
            const ultimosMeses = mensuales.slice(0, 2).reduce((sum, month) => sum + month.cantidad, 0);
            const anterioresMeses = mensuales.slice(2, 4).reduce((sum, month) => sum + month.cantidad, 0);
            const tendenciaMensual = anterioresMeses > 0 
                ? ((ultimosMeses - anterioresMeses) / anterioresMeses * 100).toFixed(2)
                : 0;

            return {
                diaria: {
                    porcentaje: tendenciaDiaria + '%',
                    direccion: tendenciaDiaria > 0 ? 'crecimiento' : tendenciaDiaria < 0 ? 'decrecimiento' : 'estable'
                },
                semanal: {
                    porcentaje: tendenciaSemanal + '%',
                    direccion: tendenciaSemanal > 0 ? 'crecimiento' : tendenciaSemanal < 0 ? 'decrecimiento' : 'estable'
                },
                mensual: {
                    porcentaje: tendenciaMensual + '%',
                    direccion: tendenciaMensual > 0 ? 'crecimiento' : tendenciaMensual < 0 ? 'decrecimiento' : 'estable'
                }
            };

        } catch (error) {
            console.error('Error al calcular tendencias:', error);
            return {
                diaria: { porcentaje: '0%', direccion: 'no disponible' },
                semanal: { porcentaje: '0%', direccion: 'no disponible' },
                mensual: { porcentaje: '0%', direccion: 'no disponible' }
            };
        }
    }
}

module.exports = EstadisticasController;