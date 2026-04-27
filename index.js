const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
app.use(express.static('public'));
app.use(express.json());

// ==========================
// DB
// ==========================
const sequelize = new Sequelize('clinica_db', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

// ==========================
// MODELOS
// ==========================
const Paciente = sequelize.define('Paciente', {
  id_paciente: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  dni: { type: DataTypes.STRING, allowNull: false, unique: true },
  nombre_completo: { type: DataTypes.STRING, allowNull: false },
  fecha_nacimiento: { type: DataTypes.DATEONLY }
}, { tableName: 'pacientes', timestamps: false });

const Personal = sequelize.define('Personal', {
  id_personal: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre_completo: { type: DataTypes.STRING, allowNull: false },
  rol: { type: DataTypes.STRING, allowNull: false }
}, { tableName: 'personal', timestamps: false });

const Admision = sequelize.define('Admision', {
  id_admision: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha_ingreso: { type: DataTypes.DATE, defaultValue: Sequelize.NOW },
  motivo: { type: DataTypes.STRING, allowNull: false }
}, { tableName: 'admisiones', timestamps: false });

const HistorialClinico = sequelize.define('HistorialClinico', {
  id_historial: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha_atencion: { type: DataTypes.DATEONLY, allowNull: false }, 
  diagnostico: { type: DataTypes.TEXT, allowNull: false },        
  tipos_alergias: { type: DataTypes.TEXT },
  enfermedades_previas: { type: DataTypes.TEXT }
}, { tableName: 'historial_clinico', timestamps: false });

// ==========================
// RELACIONES
// ==========================
Paciente.hasMany(Admision, { foreignKey: 'paciente_id', onDelete: 'CASCADE' });
Admision.belongsTo(Paciente, { foreignKey: 'paciente_id' });

Personal.hasMany(Admision, { foreignKey: 'personal_id', onDelete: 'CASCADE' });
Admision.belongsTo(Personal, { foreignKey: 'personal_id' });

Paciente.hasOne(HistorialClinico, { foreignKey: 'paciente_id', onDelete: 'CASCADE' });
HistorialClinico.belongsTo(Paciente, { foreignKey: 'paciente_id' });

// ==========================
// RUTAS - CRUD COMPLETAS
// ==========================

// --- PACIENTES ---
app.get('/pacientes', async (req, res) => { res.json(await Paciente.findAll()); });
app.post('/pacientes', async (req, res) => {
  try { res.json(await Paciente.create(req.body)); } 
  catch (error) { res.status(400).json({ error: error.errors ? error.errors[0].message : error.message }); }
});
app.put('/pacientes/:id', async (req, res) => {
  try { await Paciente.update(req.body, { where: { id_paciente: req.params.id } }); res.json({ message: 'Actualizado' }); } 
  catch (error) { res.status(400).json({ error: error.message }); }
});
app.delete('/pacientes/:id', async (req, res) => {
  await Paciente.destroy({ where: { id_paciente: req.params.id } }); res.json({ message: 'Eliminado' });
});

// --- PERSONAL ---
app.get('/personal', async (req, res) => { res.json(await Personal.findAll()); });
app.post('/personal', async (req, res) => {
  try { res.json(await Personal.create(req.body)); } catch (error) { res.status(400).json({ error: error.message }); }
});
app.put('/personal/:id', async (req, res) => {
  try { await Personal.update(req.body, { where: { id_personal: req.params.id } }); res.json({ message: 'Actualizado' }); } 
  catch (error) { res.status(400).json({ error: error.message }); }
});
app.delete('/personal/:id', async (req, res) => {
  await Personal.destroy({ where: { id_personal: req.params.id } }); res.json({ message: 'Eliminado' });
});

// --- ADMISIONES ---
app.get('/admisiones', async (req, res) => {
  const admisiones = await Admision.findAll({
    include: [ { model: Paciente, attributes: ['nombre_completo'] }, { model: Personal, attributes: ['nombre_completo'] } ]
  });
  res.json(admisiones);
});
app.post('/admisiones', async (req, res) => {
  try { res.json(await Admision.create(req.body)); } catch (error) { res.status(400).json({ error: error.message }); }
});
app.put('/admisiones/:id', async (req, res) => { // NUEVA RUTA PUT
  try { await Admision.update(req.body, { where: { id_admision: req.params.id } }); res.json({ message: 'Actualizado' }); } 
  catch (error) { res.status(400).json({ error: error.message }); }
});
app.delete('/admisiones/:id', async (req, res) => {
  await Admision.destroy({ where: { id_admision: req.params.id } }); res.json({ message: 'Eliminada' });
});

// --- HISTORIAL CLÍNICO ---
app.get('/historial', async (req, res) => {
  const historial = await HistorialClinico.findAll({ include: [{ model: Paciente, attributes: ['nombre_completo'] }] });
  res.json(historial);
});
app.post('/historial', async (req, res) => {
  try { res.json(await HistorialClinico.create(req.body)); } catch (error) { res.status(400).json({ error: error.message }); }
});
app.put('/historial/:id', async (req, res) => { // NUEVA RUTA PUT
  try { await HistorialClinico.update(req.body, { where: { id_historial: req.params.id } }); res.json({ message: 'Actualizado' }); } 
  catch (error) { res.status(400).json({ error: error.message }); }
});
app.delete('/historial/:id', async (req, res) => {
  await HistorialClinico.destroy({ where: { id_historial: req.params.id } }); res.json({ message: 'Eliminado' });
});

// ==========================
// SERVER
// ==========================
// Ya puedes dejar esto en false porque ya se crearon las tablas en el paso anterior.
sequelize.sync({ force: false }).then(() => { 
  console.log('✅ Base de datos conectada');
  app.listen(3000, () => console.log('🚀 Servidor en http://localhost:3000'));
});