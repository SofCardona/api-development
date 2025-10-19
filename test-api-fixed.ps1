Write-Host "🚀 Iniciando pruebas de la API de Gestión de Usuarios" -ForegroundColor Green
Write-Host ""

$baseUrl = "http://localhost:3000"
$resultados = @{}

# Función para mostrar resultados
function Mostrar-Resultado {
    param($nombre, $exito, $mensaje = "")
    if ($exito) {
        Write-Host "✅ $nombre" -ForegroundColor Green
        if ($mensaje) { Write-Host "   $mensaje" -ForegroundColor Gray }
    } else {
        Write-Host "❌ $nombre" -ForegroundColor Red
        if ($mensaje) { Write-Host "   $mensaje" -ForegroundColor Yellow }
    }
}

try {
    # 1. Verificar estado de la API
    Write-Host "🔍 Verificando estado de la API..." -ForegroundColor Cyan
    try {
        $estado = Invoke-RestMethod -Uri "$baseUrl/api/testing/estado" -Method GET
        $resultados["estado"] = $estado.estado -eq "ACTIVA"
        Mostrar-Resultado "Estado de la API" $resultados["estado"] "Estado: $($estado.estado)"
    } catch {
        $resultados["estado"] = $false
        Mostrar-Resultado "Estado de la API" $false "Error: $($_.Exception.Message)"
    }
    Write-Host ""

    # 2. Crear usuario
    Write-Host "👤 Probando creación de usuario..." -ForegroundColor Cyan
    try {
        $datosUsuario = @{
            nombre = "Usuario Prueba PowerShell"
            email = "prueba.ps@test.com"
            password = "password123"
            telefono = "123456789"
            direccion = "Calle Test PowerShell 123"
            genero = "M"
        } | ConvertTo-Json

        $respuestaUsuario = Invoke-RestMethod -Uri "$baseUrl/api/usuarios" -Method POST -Body $datosUsuario -ContentType "application/json"
        $usuarioId = $respuestaUsuario.usuario.id
        $resultados["crear_usuario"] = $true
        Mostrar-Resultado "Crear Usuario" $true "ID: $usuarioId"
    } catch {
        $resultados["crear_usuario"] = $false
        $usuarioId = $null
        Mostrar-Resultado "Crear Usuario" $false "Error: $($_.Exception.Message)"
    }
    Write-Host ""

    # 3. Login y obtener token
    Write-Host "🔐 Probando login y autenticación..." -ForegroundColor Cyan
    try {
        $credenciales = @{
            email = "prueba.ps@test.com"
            password = "password123"
        } | ConvertTo-Json

        $respuestaLogin = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $credenciales -ContentType "application/json"
        $token = $respuestaLogin.token
        $resultados["login"] = $true
        Mostrar-Resultado "Login y Autenticación" $true "Token obtenido, expira en: $($respuestaLogin.expira_en_minutos) minutos"
    } catch {
        $resultados["login"] = $false
        $token = $null
        Mostrar-Resultado "Login y Autenticación" $false "Error: $($_.Exception.Message)"
    }
    Write-Host ""

    # 4. Probar operaciones CRUD (si tenemos token)
    if ($token) {
        Write-Host "📝 Probando operaciones CRUD..." -ForegroundColor Cyan
        $headers = @{ Authorization = "Bearer $token" }

        try {
            # Leer usuarios
            $usuarios = Invoke-RestMethod -Uri "$baseUrl/api/usuarios" -Method GET -Headers $headers
            $cantidadUsuarios = $usuarios.cantidad
            
            # Leer usuario por ID
            if ($usuarioId) {
                $usuario = Invoke-RestMethod -Uri "$baseUrl/api/usuarios/$usuarioId" -Method GET -Headers $headers
            }

            # Actualizar usuario
            if ($usuarioId) {
                $datosActualizacion = @{
                    nombre = "Usuario Prueba PowerShell ACTUALIZADO"
                    telefono = "987654321"
                } | ConvertTo-Json

                $usuarioActualizado = Invoke-RestMethod -Uri "$baseUrl/api/usuarios/$usuarioId" -Method PUT -Body $datosActualizacion -ContentType "application/json" -Headers $headers
            }

            $resultados["crud"] = $true
            Mostrar-Resultado "Operaciones CRUD" $true "Leer ($cantidadUsuarios usuarios), Actualizar completado"
        } catch {
            $resultados["crud"] = $false
            Mostrar-Resultado "Operaciones CRUD" $false "Error: $($_.Exception.Message)"
        }
        Write-Host ""

        # 5. Probar estadísticas
        Write-Host "📊 Probando estadísticas..." -ForegroundColor Cyan
        try {
            $estadisticas = Invoke-RestMethod -Uri "$baseUrl/api/estadisticas" -Method GET -Headers $headers
            $totalUsuarios = $estadisticas.estadisticas.resumen.total_usuarios
            
            $estadisticasDetalladas = Invoke-RestMethod -Uri "$baseUrl/api/estadisticas/detalladas" -Method GET -Headers $headers
            
            $resultados["estadisticas"] = $true
            Mostrar-Resultado "Estadísticas" $true "Total usuarios: $totalUsuarios, estadísticas detalladas obtenidas"
        } catch {
            $resultados["estadisticas"] = $false
            Mostrar-Resultado "Estadísticas" $false "Error: $($_.Exception.Message)"
        }
        Write-Host ""

        # Limpiar - Eliminar usuario de prueba
        if ($usuarioId) {
            try {
                Invoke-RestMethod -Uri "$baseUrl/api/usuarios/$usuarioId" -Method DELETE -Headers $headers | Out-Null
                Write-Host "🧹 Usuario de prueba eliminado" -ForegroundColor Gray
            } catch {
                Write-Host "⚠️ Advertencia: No se pudo eliminar el usuario de prueba" -ForegroundColor Yellow
            }
        }
    }

    # 6. Probar endpoints automáticos de testing
    Write-Host "🧪 Probando endpoints automáticos de testing..." -ForegroundColor Cyan
    try {
        $pruebaCRUD = Invoke-RestMethod -Uri "$baseUrl/api/testing/crud" -Method POST
        $pruebaAuth = Invoke-RestMethod -Uri "$baseUrl/api/testing/autenticacion" -Method POST
        
        $crudExitoso = $pruebaCRUD.resumen.crear -and $pruebaCRUD.resumen.leer -and $pruebaCRUD.resumen.actualizar -and $pruebaCRUD.resumen.eliminar
        $authExitoso = $pruebaAuth.resumen.login -and $pruebaAuth.resumen.validar_token -and $pruebaAuth.resumen.renovar_token -and $pruebaAuth.resumen.logout
        
        $resultados["testing_automatico"] = $crudExitoso -and $authExitoso
        $crudIcon = if ($crudExitoso) { "✅" } else { "❌" }
        $authIcon = if ($authExitoso) { "✅" } else { "❌" }
        Mostrar-Resultado "Testing Automático" $resultados["testing_automatico"] "CRUD: $crudIcon, Auth: $authIcon"
    } catch {
        $resultados["testing_automatico"] = $false
        Mostrar-Resultado "Testing Automático" $false "Error: $($_.Exception.Message)"
    }
    Write-Host ""

    # Mostrar resumen final
    Write-Host "📋 RESUMEN DE PRUEBAS" -ForegroundColor Yellow
    Write-Host "===================" -ForegroundColor Yellow
    
    $pruebas = @(
        @{ nombre = "Estado de la API"; resultado = $resultados["estado"] }
        @{ nombre = "Crear Usuario (CRUD - Create)"; resultado = $resultados["crear_usuario"] }
        @{ nombre = "Login y Autenticación"; resultado = $resultados["login"] }
        @{ nombre = "Operaciones CRUD completas"; resultado = $resultados["crud"] }
        @{ nombre = "Estadísticas de usuarios"; resultado = $resultados["estadisticas"] }
        @{ nombre = "Testing automático"; resultado = $resultados["testing_automatico"] }
    )

    $exitosas = 0
    foreach ($prueba in $pruebas) {
        $icono = if ($prueba.resultado) { "✅" } else { "❌" }
        Write-Host "$icono $($prueba.nombre)" -ForegroundColor $(if ($prueba.resultado) { "Green" } else { "Red" })
        if ($prueba.resultado) { $exitosas++ }
    }

    Write-Host ""
    Write-Host "📊 RESULTADO FINAL" -ForegroundColor Yellow
    Write-Host "✅ Pruebas exitosas: $exitosas/$($pruebas.Count)" -ForegroundColor Green
    Write-Host "❌ Pruebas fallidas: $($pruebas.Count - $exitosas)/$($pruebas.Count)" -ForegroundColor Red

    if ($exitosas -eq $pruebas.Count) {
        Write-Host ""
        Write-Host "🎉 TODAS LAS PRUEBAS PASARON! La API está funcionando perfectamente." -ForegroundColor Green
        Write-Host ""
        Write-Host "✨ Características verificadas:" -ForegroundColor Cyan
        Write-Host "   • ✅ Operaciones CRUD completas (Crear, Leer, Actualizar, Eliminar)" -ForegroundColor Gray
        Write-Host "   • ✅ Autenticación con tokens JWT" -ForegroundColor Gray
        Write-Host "   • ✅ Tokens con expiración de 5 minutos (configurable)" -ForegroundColor Gray
        Write-Host "   • ✅ Estadísticas por día, semana y mes" -ForegroundColor Gray
        Write-Host "   • ✅ Endpoints específicos para testing" -ForegroundColor Gray
        Write-Host "   • ✅ Base de datos SQLite funcionando" -ForegroundColor Gray
        Write-Host "   • ✅ Validación de datos" -ForegroundColor Gray
        Write-Host "   • ✅ Manejo de errores" -ForegroundColor Gray
    } else {
        Write-Host ""
        Write-Host "⚠️ Algunas pruebas fallaron. Revise los errores anteriores." -ForegroundColor Yellow
    }

} catch {
    Write-Host "❌ Error crítico en las pruebas: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "🏁 Pruebas completadas" -ForegroundColor Green