from flask import Blueprint, request, jsonify
from app.models import Usuario
from app import db
import bcrypt
import jwt
import os
from datetime import datetime, timedelta

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if Usuario.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'El email ya está registrado'}), 400

    hashed_pw = bcrypt.hashpw(data.get('password').encode('utf-8'), bcrypt.gensalt())
    
    nuevo_usuario = Usuario(
        nombre=data.get('nombre'),
        email=data.get('email'),
        password_hash=hashed_pw.decode('utf-8'),
        estrato=data.get('estrato'),
        municipio=data.get('municipio')
    )
    
    db.session.add(nuevo_usuario)
    db.session.commit()
    
    return jsonify({'message': 'Usuario registrado exitosamente', 'id': nuevo_usuario.id}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    usuario = Usuario.query.filter_by(email=data.get('email')).first()
    
    if not usuario or not bcrypt.checkpw(data.get('password').encode('utf-8'), usuario.password_hash.encode('utf-8')):
        return jsonify({'error': 'Credenciales inválidas'}), 401

    # Generación simple de token JWT
    token = jwt.encode({
        'user_id': usuario.id,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, os.getenv('SECRET_KEY', 'dev-secret-key'), algorithm='HS256')

    return jsonify({
        'message': 'Login exitoso',
        'token': token,
        'user': {
            'id': usuario.id,
            'nombre': usuario.nombre,
            'email': usuario.email,
            'estrato': usuario.estrato,
            'municipio': usuario.municipio
        }
    }), 200

def get_user_from_token(req):
    auth_header = req.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, os.getenv('SECRET_KEY', 'dev-secret-key'), algorithms=['HS256'])
            return payload['user_id']
        except:
            return None
    return None

@auth_bp.route('/me', methods=['PUT'])
def update_profile():
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401

    usuario = Usuario.query.get(user_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404

    data = request.get_json()
    
    if data.get('email') and data.get('email') != usuario.email:
        if Usuario.query.filter_by(email=data.get('email')).first():
            return jsonify({'error': 'El email ya está en uso'}), 400
        usuario.email = data.get('email')

    if data.get('nombre'): usuario.nombre = data.get('nombre')
    if data.get('estrato'): usuario.estrato = data.get('estrato')
    if data.get('municipio'): usuario.municipio = data.get('municipio')

    if data.get('password') and data.get('password').strip() != '':
        hashed_pw = bcrypt.hashpw(data.get('password').encode('utf-8'), bcrypt.gensalt())
        usuario.password_hash = hashed_pw.decode('utf-8')

    db.session.commit()

    return jsonify({
        'message': 'Perfil actualizado correctamente',
        'user': {
            'id': usuario.id,
            'nombre': usuario.nombre,
            'email': usuario.email,
            'estrato': usuario.estrato,
            'municipio': usuario.municipio
        }
    }), 200

from app.models import SesionOptimizacion, ElectrodomesticoUsuario, ResultadoOptimizacion

@auth_bp.route('/me', methods=['DELETE'])
def delete_profile():
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401

    usuario = Usuario.query.get(user_id)
    if not usuario:
        return jsonify({'error': 'Usuario no encontrado'}), 404

    sesiones = SesionOptimizacion.query.filter_by(usuario_id=user_id).all()
    for sesion in sesiones:
        ResultadoOptimizacion.query.filter_by(sesion_id=sesion.id).delete()
        ElectrodomesticoUsuario.query.filter_by(sesion_id=sesion.id).delete()
        db.session.delete(sesion)
        
    db.session.delete(usuario)
    db.session.commit()

    return jsonify({'message': 'Cuenta eliminada exitosamente'}), 200
