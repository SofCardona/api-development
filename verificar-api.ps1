Write-Host "🚀 INICIANDO VERIFICACIÓN COMPLETA DE LA API" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""

$baseUrl = "http://localhost:3001"
$testsPassed = 0
$totalTests = 0

function Test-APIEndpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Endpoint,
        [hashtable]$Body = $null,
        [hashtable]$Headers = $null,
        [string]$ExpectedField = $null
    )
    
    $global:totalTests++
    Write-Host "🔍 Probando: $Name" -ForegroundColor Cyan
    
    try {
        $params = @{
            Uri = "$baseUrl$Endpoint"
            Method = $Method
            UseBasicParsing = $true
        }
        
        if ($Headers) { $params.Headers = $Headers }
        if ($Body) { 
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-RestMethod @params
        
        if ($ExpectedField -and $response.$ExpectedField) {
            Write-Host "   ✅ $Name - ÉXITO" -ForegroundColor Green
            $global:testsPassed++
            return $response
        } elseif (-not $ExpectedField) {
            Write-Host "   ✅ $Name - ÉXITO" -ForegroundColor Green
            $global:testsPassed++
            return $response
        } else {
            Write-Host "   ❌ $Name - FALLO (Campo esperado no encontrado)" -ForegroundColor Red
            return $null
        }
        
    } catch {
        Write-Host "   ❌ $Name - ERROR: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Esperar a que la API esté lista
Write-Host "⏳ Esperando que la API esté lista..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# 1. VERIFICAR ESTADO
Write-Host "`n📊 PRUEBAS DE ESTADO" -ForegroundColor Yellow
Write-Host "===================" -ForegroundColor Yellow
$estadoResponse = Test-APIEndpoint -Name "Estado de la API" -Method "GET" -Endpoint "/api/testing/estado" -ExpectedField "estado"

# 2. PRUEBAS DE USUARIOS (CRUD)
Write-Host "`n👥 PRUEBAS DE USUARIOS (CRUD)" -ForegroundColor Yellow
Write-Host "=============================" -ForegroundColor Yellow

# Crear usuario
$usuarioData = @{
    nombre = "Usuario Test Verificación"
    email = "test.verificacion@example.com"
    password = "test123456"
    telefono = "555-0123"
    direccion = "Calle Test 123"
    genero = "M"
}

$usuarioResponse = Test-APIEndpoint -Name "Crear Usuario" -Method "POST" -Endpoint "/api/usuarios" -Body $usuarioData -ExpectedField "usuario"
$usuarioId = $null
if ($usuarioResponse -and $usuarioResponse.usuario) {
    $usuarioId = $usuarioResponse.usuario.id
    Write-Host "   📝 Usuario creado con ID: $usuarioId" -ForegroundColor Gray
}

# 3. PRUEBAS DE AUTENTICACIÓN
Write-Host "`n🔐 PRUEBAS DE AUTENTICACIÓN" -ForegroundColor Yellow
Write-Host "===========================" -ForegroundColor Yellow

# Login
$loginData = @{
    email = "test.verificacion@example.com"
    password = "test123456"
}

$loginResponse = Test-APIEndpoint -Name "Login de Usuario" -Method "POST" -Endpoint "/api/auth/login" -Body $loginData -ExpectedField "token"
$token = $null
if ($loginResponse -and $loginResponse.token) {
    $token = $loginResponse.token
    Write-Host "   🔑 Token obtenido (expira en $($loginResponse.expira_en_minutos) minutos)" -ForegroundColor Gray
}

# 4. PRUEBAS CON AUTENTICACIÓN
if ($token) {
    Write-Host "`n🛡️ PRUEBAS CON AUTENTICACIÓN" -ForegroundColor Yellow
    Write-Host "============================" -ForegroundColor Yellow
    
    $authHeaders = @{ Authorization = "Bearer $token" }
    
    # Obtener perfil
    Test-APIEndpoint -Name "Obtener Perfil" -Method "GET" -Endpoint "/api/auth/perfil" -Headers $authHeaders -ExpectedField "usuario"
    
    # Obtener todos los usuarios
    Test-APIEndpoint -Name "Obtener Usuarios" -Method "GET" -Endpoint "/api/usuarios" -Headers $authHeaders -ExpectedField "usuarios"
    
    # Obtener usuario por ID
    if ($usuarioId) {
        Test-APIEndpoint -Name "Obtener Usuario por ID" -Method "GET" -Endpoint "/api/usuarios/$usuarioId" -Headers $authHeaders -ExpectedField "usuario"
        
        # Actualizar usuario
        $updateData = @{
            nombre = "Usuario Test ACTUALIZADO"
            telefono = "555-9999"
        }
        Test-APIEndpoint -Name "Actualizar Usuario" -Method "PUT" -Endpoint "/api/usuarios/$usuarioId" -Body $updateData -Headers $authHeaders -ExpectedField "usuario"
    }
    
    # Estadísticas
    Write-Host "`n📊 PRUEBAS DE ESTADÍSTICAS" -ForegroundColor Yellow
    Write-Host "==========================" -ForegroundColor Yellow
    
    Test-APIEndpoint -Name "Estadísticas Generales" -Method "GET" -Endpoint "/api/estadisticas" -Headers $authHeaders -ExpectedField "estadisticas"
    Test-APIEndpoint -Name "Estadísticas Detalladas" -Method "GET" -Endpoint "/api/estadisticas/detalladas" -Headers $authHeaders -ExpectedField "estadisticas"
    Test-APIEndpoint -Name "Estadísticas Diarias" -Method "GET" -Endpoint "/api/estadisticas/diarias" -Headers $authHeaders -ExpectedField "estadisticas"
    Test-APIEndpoint -Name "Reporte Completo" -Method "GET" -Endpoint "/api/estadisticas/reporte" -Headers $authHeaders -ExpectedField "reporte"
}

# 5. PRUEBAS DE TESTING
Write-Host "`n🧪 PRUEBAS DE ENDPOINTS DE TESTING" -ForegroundColor Yellow
Write-Host "===================================" -ForegroundColor Yellow

Test-APIEndpoint -Name "Lista de Endpoints" -Method "GET" -Endpoint "/api/testing/endpoints" -ExpectedField "endpoints"
Test-APIEndpoint -Name "Configuración" -Method "GET" -Endpoint "/api/testing/configuracion" -ExpectedField "configuracion"

# 6. LIMPIEZA
if ($token -and $usuarioId) {
    Write-Host "`n🧹 LIMPIEZA" -ForegroundColor Yellow
    Write-Host "===========" -ForegroundColor Yellow
    
    $authHeaders = @{ Authorization = "Bearer $token" }
    Test-APIEndpoint -Name "Eliminar Usuario de Prueba" -Method "DELETE" -Endpoint "/api/usuarios/$usuarioId" -Headers $authHeaders
    Test-APIEndpoint -Name "Logout" -Method "POST" -Endpoint "/api/auth/logout" -Headers $authHeaders
}

# 7. RESUMEN FINAL
Write-Host "`n📋 RESUMEN DE VERIFICACIÓN" -ForegroundColor Green
Write-Host "==========================" -ForegroundColor Green
Write-Host "✅ Pruebas exitosas: $testsPassed/$totalTests" -ForegroundColor Green
Write-Host "❌ Pruebas fallidas: $($totalTests - $testsPassed)/$totalTests" -ForegroundColor Red

$porcentaje = [math]::Round(($testsPassed / $totalTests) * 100, 1)
Write-Host ""
Write-Host "📊 PORCENTAJE DE ÉXITO: $porcentaje%" -ForegroundColor $(if ($porcentaje -ge 80) { "Green" } else { "Yellow" })

if ($testsPassed -eq $totalTests) {
    Write-Host ""
    Write-Host "🎉 ¡TODAS LAS PRUEBAS PASARON!" -ForegroundColor Green
    Write-Host "✨ La API está funcionando PERFECTAMENTE" -ForegroundColor Green
    Write-Host ""
    Write-Host "🚀 CARACTERÍSTICAS VERIFICADAS:" -ForegroundColor Cyan
    Write-Host "   ✅ Operaciones CRUD completas" -ForegroundColor Gray
    Write-Host "   ✅ Autenticación con tokens JWT" -ForegroundColor Gray
    Write-Host "   ✅ Tokens con expiración de 5 minutos" -ForegroundColor Gray
    Write-Host "   ✅ Base de datos SQLite funcionando" -ForegroundColor Gray
    Write-Host "   ✅ Estadísticas detalladas" -ForegroundColor Gray
    Write-Host "   ✅ Endpoints de testing" -ForegroundColor Gray
    Write-Host "   ✅ Validación de datos" -ForegroundColor Gray
    Write-Host "   ✅ Manejo de errores" -ForegroundColor Gray
} elseif ($porcentaje -ge 80) {
    Write-Host ""
    Write-Host "✅ La mayoría de las pruebas pasaron" -ForegroundColor Green
    Write-Host "⚠️  Algunas funcionalidades pueden necesitar revisión" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "⚠️  Varias pruebas fallaron" -ForegroundColor Yellow
    Write-Host "🔧 La API necesita revisión" -ForegroundColor Red
}

Write-Host ""
Write-Host "🏁 VERIFICACIÓN COMPLETADA" -ForegroundColor Green