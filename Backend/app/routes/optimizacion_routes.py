from flask import Blueprint, request, jsonify
from app.models import SesionOptimizacion, ElectrodomesticoUsuario, ResultadoOptimizacion, db
from app.services.optimizer import optimize_consumption
import jwt
import os

optimizacion_bp = Blueprint('optimizacion', __name__)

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

import easyocr
from PIL import Image
import re
import numpy as np

# Inicializamos el reader de EasyOCR globalmente para no recargarlo por cada petición.
# gpu=False para máxima compatibilidad (funcionará usando CPU en cualquier servidor).
reader = easyocr.Reader(['es', 'en'], gpu=False)

@optimizacion_bp.route('/ocr', methods=['POST'])
def escanear_recibo():
    if 'file' not in request.files:
        return jsonify({'error': 'No se encontró archivo en la petición'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Nombre de archivo vacío'}), 400
        
    try:
        # Intentar abrir la imagen y convertir a RGB
        image = Image.open(file.stream).convert('RGB')
        
        # --- REDUCIR TAMAÑO DE LA IMAGEN PARA EVITAR ERRORES DE MEMORIA ---
        # Las fotos de celular pueden tener muchísimos megapíxeles y agotar la RAM.
        max_size = 1500
        if max(image.size) > max_size:
            ratio = max_size / max(image.size)
            new_size = (int(image.size[0] * ratio), int(image.size[1] * ratio))
            # Usar LANCZOS para mantener la nitidez de las letras
            image = image.resize(new_size, Image.Resampling.LANCZOS)
            
        img_array = np.array(image)
        
        # Extraer texto usando EasyOCR
        resultados_ocr = reader.readtext(img_array)
        # Extraemos solo los strings detectados
        textos = [res[1] for res in resultados_ocr]
        texto_extraido = " ".join(textos)
        
        # --- DEBUG ---
        with open('debug_ocr.txt', 'w', encoding='utf-8') as f:
            f.write(texto_extraido)
            
        # --- BÚSQUEDA DE PATRONES MEJORADA ---
        # 1. Buscar el Consumo
        # Estrategia A: Fila de la tabla de tarifas "Consumo 1.118,53 151 168.898,03"
        consumo_match = re.search(r'Consumo\s+[\d\.,]+\s+(\d{1,4})\s+[\d\.,]+', texto_extraido, re.IGNORECASE)
        
        if not consumo_match:
            # Estrategia B: Fila de la lectura "Activa BT 14725 14576 151"
            # IMPORTANTE: Usar \s+ para obligar a que haya espacios entre los números y evitar que un número se parta.
            consumo_match = re.search(r'Activa\s+BT\s+\d+\s+\d+\s+(\d+)', texto_extraido, re.IGNORECASE)
            
        if not consumo_match:
            # Estrategia C: "Consumo KWh" y los dígitos que le sigan
            consumo_match = re.search(r'Consumo\s+KWh\s*[:\-\s]?\s*(\d{2,4})', texto_extraido, re.IGNORECASE)
            
        if not consumo_match:
            # Estrategia D: Número seguido de kWh
            consumo_match = re.search(r'([0-9]{2,4})\s*(?:kWh|kwh)', texto_extraido, re.IGNORECASE)
        if not consumo_match:
            # Fallback 2: Palabra consumo y el número cerca
            consumo_match = re.search(r'consumo[^\d]{0,15}(\d{2,4})\b', texto_extraido, re.IGNORECASE)
            
        # 2. Buscar el Costo Unitario / CU estrictamente al lado de la palabra "CU"
        # Formato numérico: puede ser 1.118,53 o 1118.53 o 850,50
        regex_numero = r'(\d{1,3}(?:[\.,]\d{3})*[\.,]\d{1,4}|\d{3,4}[\.,]\d{1,4})'
        
        # Buscamos "CU" seguido de dos puntos, espacios, guiones o comas, y luego el número.
        costo_pleno_match = re.search(r'\bCU\s*[:;,\-\s]\s*' + regex_numero, texto_extraido, re.IGNORECASE)
        
        if not costo_pleno_match:
            # Fallback: buscar "Tarifa" y el número muy cerca (máximo 15 caracteres no numéricos)
            costo_pleno_match = re.search(r'Tarifa[^\d]{0,15}' + regex_numero, texto_extraido, re.IGNORECASE)
            
        # --- MANEJO DE CASOS DONDE NO SE ENCUENTRAN DATOS ---
        if not consumo_match or not costo_pleno_match:
            return jsonify({
                'success': False,
                'mensaje': 'No pudimos extraer el "Consumo (kWh)" o el "Costo Unitario". Por favor, toma la foto acercando la cámara específicamente a esa área del recibo y asegúrate de que el texto sea legible.',
                'texto_detectado': texto_extraido # Para que en el frontend el usuario o tú puedan depurar qué leyó
            }), 200 # Devolvemos 200 porque la petición fue exitosa, pero la lógica de negocio pide otra foto

        def parse_colombian_float(val_str):
            val_str = val_str.replace(" ", "")
            last_comma = val_str.rfind(',')
            last_dot = val_str.rfind('.')
            last_sep_idx = max(last_comma, last_dot)
            if last_sep_idx == -1:
                return float(val_str)
            entero = val_str[:last_sep_idx].replace('.', '').replace(',', '')
            decimal = val_str[last_sep_idx+1:]
            return float(f"{entero}.{decimal}")

        # Procesar valores
        consumo = float(consumo_match.group(1).replace(',', '.'))
        costo_pleno = parse_colombian_float(costo_pleno_match.group(1))
        
        return jsonify({
            'success': True,
            'mensaje': 'Datos extraídos correctamente',
            'datos': {
                'consumo_kwh_reportado': consumo,
                'costo_unitario_pleno': costo_pleno,
                'texto_bruto': texto_extraido # Para debug
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error procesando la imagen: {str(e)}'}), 500

@optimizacion_bp.route('/', methods=['POST'])
def submit_optimizacion():
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401

    data = request.get_json()
    session_data = data.get('sessionData', {})
    electrodomesticos = data.get('electrodomesticos', [])

    # Ejecutar el optimizador
    opt_result = optimize_consumption(session_data, electrodomesticos)

    # Guardar en la base de datos
    nueva_sesion = SesionOptimizacion(
        usuario_id=user_id,
        periodo_facturacion=session_data.get('periodo_facturacion', ''),
        consumo_kwh_reportado=session_data.get('consumo_kwh_reportado', 0),
        costo_unitario_pleno=session_data.get('costo_unitario_pleno', 0),
        subsidio_unitario=session_data.get('subsidio_unitario', 0),
        umbral_kwh=session_data.get('umbral_kwh', 173),
        consumo_actual_kwh=opt_result['consumo_actual_kwh'],
        consumo_optimizado_kwh=opt_result['consumo_optimizado_kwh'],
        costo_actual_cop=opt_result['costo_actual_cop'],
        costo_optimizado_cop=opt_result['costo_optimizado_cop'],
        ahorro_cop=opt_result['ahorro_cop'],
        excedente_kwh=max(0, opt_result['consumo_optimizado_kwh'] - session_data.get('umbral_kwh', 173))
    )
    db.session.add(nueva_sesion)
    db.session.commit()

    for el in opt_result['resultados_electrodomesticos']:
        # Obtener los datos originales ingresados para este electrodoméstico
        el_input = next(x for x in electrodomesticos if x['id'] == el['electrodomestico_id'])
        
        nuevo_electro_usuario = ElectrodomesticoUsuario(
            sesion_id=nueva_sesion.id,
            catalogo_id=el_input.get('catalogo_id'),
            potencia_w=el_input['potencia_w'],
            horas_min_dia=el_input['horas_min_dia'],
            horas_max_dia=el_input['horas_max_dia'],
            potencia_personalizada=el_input.get('potencia_personalizada', False)
        )
        db.session.add(nuevo_electro_usuario)
        db.session.flush() # Para obtener el ID generado
        
        resultado_electro = ResultadoOptimizacion(
            sesion_id=nueva_sesion.id,
            electrodomestico_usuario_id=nuevo_electro_usuario.id,
            horas_optimas=el['horas_optimas'],
            reduccion_horas=el['reduccion_horas'],
            ahorro_kwh=el['ahorro_kwh']
        )
        db.session.add(resultado_electro)

    db.session.commit()

    return jsonify({
        'message': 'Optimización completada', 
        'data': opt_result,
        'sesion_id': nueva_sesion.id
    }), 200

@optimizacion_bp.route('/historial', methods=['GET'])
def get_historial():
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401

    sesiones = SesionOptimizacion.query.filter_by(usuario_id=user_id).order_by(SesionOptimizacion.fecha.desc()).all()
    
    result = []
    for s in sesiones:
        result.append({
            'id': s.id,
            'fecha': s.fecha.isoformat(),
            'consumo_actual_kwh': float(s.consumo_actual_kwh),
            'consumo_optimizado_kwh': float(s.consumo_optimizado_kwh),
            'ahorro_cop': float(s.ahorro_cop)
        })

    return jsonify(result), 200

from app.models import ElectrodomesticoCatalogo

@optimizacion_bp.route('/<int:sesion_id>', methods=['GET'])
def get_optimizacion_by_id(sesion_id):
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401
        
    sesion = SesionOptimizacion.query.filter_by(id=sesion_id, usuario_id=user_id).first()
    if not sesion:
        return jsonify({'error': 'Sesión no encontrada'}), 404
        
    # Obtener electrodomésticos involucrados
    resultados = ResultadoOptimizacion.query.filter_by(sesion_id=sesion_id).all()
    
    plan_electrodomesticos = []
    for r in resultados:
        el_usuario = ElectrodomesticoUsuario.query.get(r.electrodomestico_usuario_id)
        el_catalogo = ElectrodomesticoCatalogo.query.get(el_usuario.catalogo_id) if el_usuario.catalogo_id else None
        
        plan_electrodomesticos.append({
            'nombre': el_catalogo.nombre if el_catalogo else 'Aparato',
            'potencia_w': float(el_usuario.potencia_w),
            'horas_max_dia': float(el_usuario.horas_max_dia),
            'horas_optimas': float(r.horas_optimas),
            'reduccion_horas': float(r.reduccion_horas),
            'ahorro_kwh': float(r.ahorro_kwh)
        })
        
    return jsonify({
        'id': sesion.id,
        'fecha': sesion.fecha.isoformat(),
        'consumo_kwh_reportado': float(sesion.consumo_kwh_reportado),
        'consumo_actual_kwh': float(sesion.consumo_actual_kwh),
        'consumo_optimizado_kwh': float(sesion.consumo_optimizado_kwh),
        'costo_actual_cop': float(sesion.costo_actual_cop),
        'costo_optimizado_cop': float(sesion.costo_optimizado_cop),
        'ahorro_cop': float(sesion.ahorro_cop),
        'umbral_kwh': float(sesion.umbral_kwh),
        'plan_electrodomesticos': plan_electrodomesticos
    }), 200

@optimizacion_bp.route('/<int:sesion_id>', methods=['DELETE'])
def delete_optimizacion_by_id(sesion_id):
    user_id = get_user_from_token(request)
    if not user_id:
        return jsonify({'error': 'No autorizado'}), 401
        
    sesion = SesionOptimizacion.query.filter_by(id=sesion_id, usuario_id=user_id).first()
    if not sesion:
        return jsonify({'error': 'Sesión no encontrada'}), 404
        
    # Eliminar resultados y electrodomésticos relacionados primero para evitar errores de llave foránea
    ResultadoOptimizacion.query.filter_by(sesion_id=sesion_id).delete()
    ElectrodomesticoUsuario.query.filter_by(sesion_id=sesion_id).delete()
    
    db.session.delete(sesion)
    db.session.commit()
    
    return jsonify({'message': 'Optimización eliminada exitosamente'}), 200
