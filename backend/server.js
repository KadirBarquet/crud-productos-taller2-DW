import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase, getDBEngine } from './config/database.js';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectar a la base de datos seleccionada
await connectDatabase();

// Importar rutas dinámicamente después de conectar BD
const authRoutes = (await import('./routes/authRoutes.js')).default;
const productoRoutes = (await import('./routes/productoRoutes.js')).default;

// Usar rutas
app.use('/api/auth', authRoutes);
app.use('/api/productos', productoRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  const dbEngine = getDBEngine();

  res.json({
    success: true,
    message: 'API funcionando correctamente',
    version: '1.0.0',
    database: dbEngine.toLowerCase(),
    endpoints: {
      auth: {
        registro: 'POST /api/auth/registro',
        login: 'POST /api/auth/login',
        perfil: 'GET /api/auth/perfil (requiere token)'
      },
      productos: {
        crear: 'POST /api/productos (requiere token)',
        listar: 'GET /api/productos (requiere token)',
        obtener: 'GET /api/productos/:id (requiere token)',
        actualizar: 'PUT /api/productos/:id (requiere token)',
        eliminar: 'DELETE /api/productos/:id (requiere token)'
      }
    }
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

app.listen(PORT, () => {
  const dbEngine = getDBEngine();
  console.log(`\nServidor corriendo en puerto ${PORT}`);
  console.log(`- URL: http://localhost:${PORT}`);
  console.log(`- Base de datos activa: ${dbEngine}`);
  console.log(`- Documentación: http://localhost:${PORT}\n`);
});