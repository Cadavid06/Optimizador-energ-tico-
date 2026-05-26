from flask import Blueprint, jsonify, request
from app.models import Categoria, ElectrodomesticoCatalogo
from app import db

catalogo_bp = Blueprint('catalogo', __name__)

@catalogo_bp.route('/categorias', methods=['GET'])
def get_categorias():
    # Obtener todas las categorías
    categorias = Categoria.query.all()
    result = []
    for c in categorias:
        result.append({
            'id': c.id,
            'nombre': c.nombre,
            'descripcion': c.descripcion
        })
    return jsonify(result), 200

@catalogo_bp.route('/electrodomesticos/<int:categoria_id>', methods=['GET'])
def get_electrodomesticos_por_categoria(categoria_id):
    # Obtener electrodomésticos por categoría, incluyendo los personalizados
    electrodomesticos = ElectrodomesticoCatalogo.query.filter_by(categoria_id=categoria_id).all()
    result = []
    for e in electrodomesticos:
        result.append({
            'id': e.id,
            'nombre': e.nombre,
            'potencia_w': float(e.potencia_w),
            'descripcion': e.descripcion,
            'es_personalizado': e.es_personalizado
        })
    return jsonify(result), 200

@catalogo_bp.route('/electrodomestico_personalizado', methods=['POST'])
def crear_electrodomestico_personalizado():
    data = request.get_json()
    
    # Validar campos básicos
    if not data.get('nombre') or not data.get('categoria_id') or not data.get('potencia_w'):
        return jsonify({'error': 'Faltan campos requeridos'}), 400
        
    nuevo_electro = ElectrodomesticoCatalogo(
        categoria_id=data['categoria_id'],
        nombre=data['nombre'],
        potencia_w=data['potencia_w'],
        descripcion=data.get('descripcion', ''),
        es_personalizado=True
    )
    
    db.session.add(nuevo_electro)
    db.session.commit()
    
    return jsonify({
        'message': 'Electrodoméstico personalizado creado',
        'id': nuevo_electro.id,
        'nombre': nuevo_electro.nombre,
        'potencia_w': float(nuevo_electro.potencia_w),
        'categoria_id': nuevo_electro.categoria_id
    }), 201
