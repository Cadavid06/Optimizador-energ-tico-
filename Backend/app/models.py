from app import db
from datetime import datetime

class Categoria(db.Model):
    __tablename__ = 'categoria'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(60), unique=True, nullable=False)
    descripcion = db.Column(db.String(200))

class ElectrodomesticoCatalogo(db.Model):
    __tablename__ = 'electrodomestico_catalogo'
    id = db.Column(db.Integer, primary_key=True)
    categoria_id = db.Column(db.Integer, db.ForeignKey('categoria.id'), nullable=False)
    nombre = db.Column(db.String(100), nullable=False)
    potencia_w = db.Column(db.Numeric(8, 2), nullable=False)
    descripcion = db.Column(db.String(200))
    es_personalizado = db.Column(db.Boolean, default=False, nullable=False)

class Usuario(db.Model):
    __tablename__ = 'usuario'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    estrato = db.Column(db.SmallInteger, nullable=False)
    municipio = db.Column(db.String(100))
    fecha_registro = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

class SesionOptimizacion(db.Model):
    __tablename__ = 'sesion_optimizacion'
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuario.id'), nullable=False)
    fecha = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    periodo_facturacion = db.Column(db.String(30))
    consumo_kwh_reportado = db.Column(db.Numeric(8, 2), nullable=False)
    costo_unitario_pleno = db.Column(db.Numeric(10, 2), nullable=False)
    subsidio_unitario = db.Column(db.Numeric(10, 2), nullable=False)
    umbral_kwh = db.Column(db.Numeric(8, 2), nullable=False)
    consumo_actual_kwh = db.Column(db.Numeric(8, 2))
    consumo_optimizado_kwh = db.Column(db.Numeric(8, 2))
    costo_actual_cop = db.Column(db.Numeric(12, 2))
    costo_optimizado_cop = db.Column(db.Numeric(12, 2))
    ahorro_cop = db.Column(db.Numeric(12, 2))
    excedente_kwh = db.Column(db.Numeric(8, 2))

class ElectrodomesticoUsuario(db.Model):
    __tablename__ = 'electrodomestico_usuario'
    id = db.Column(db.Integer, primary_key=True)
    sesion_id = db.Column(db.Integer, db.ForeignKey('sesion_optimizacion.id'), nullable=False)
    catalogo_id = db.Column(db.Integer, db.ForeignKey('electrodomestico_catalogo.id'))
    potencia_w = db.Column(db.Numeric(8, 2), nullable=False)
    potencia_personalizada = db.Column(db.Boolean, default=False, nullable=False)
    horas_min_dia = db.Column(db.Numeric(4, 2), nullable=False)
    horas_max_dia = db.Column(db.Numeric(4, 2), nullable=False)
    es_fijo = db.Column(db.Boolean, default=False, nullable=False)

class ResultadoOptimizacion(db.Model):
    __tablename__ = 'resultado_optimizacion'
    id = db.Column(db.Integer, primary_key=True)
    sesion_id = db.Column(db.Integer, db.ForeignKey('sesion_optimizacion.id'), nullable=False)
    electrodomestico_usuario_id = db.Column(db.Integer, db.ForeignKey('electrodomestico_usuario.id'), nullable=False)
    horas_optimas = db.Column(db.Numeric(4, 2), nullable=False)
    reduccion_horas = db.Column(db.Numeric(4, 2), nullable=False)
    ahorro_kwh = db.Column(db.Numeric(8, 4), nullable=False)
