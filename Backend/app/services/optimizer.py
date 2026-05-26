from pulp import LpProblem, LpMinimize, LpVariable, lpSum, LpStatus
import math

def optimize_consumption(session_data, electrodomesticos):
    """
    session_data: diccionario que contiene umbral_kwh, costo_unitario_pleno, subsidio_unitario
    electrodomesticos: lista de diccionarios con id, potencia_w, horas_min_dia, horas_max_dia
    """
    # Crear el problema
    prob = LpProblem("Minimizar_Consumo", LpMinimize)

    # Variables de decisión para las horas por día
    horas_vars = {}
    for el in electrodomesticos:
        el_id = el['id']
        horas_vars[el_id] = LpVariable(f"H_{el_id}", lowBound=float(el['horas_min_dia']), upBound=float(el['horas_max_dia']))

    # Función Objetivo: Minimizar el consumo total en kWh para 30 días
    # Total kWh = Sumatoria((potencia_w / 1000) * horas * 30) 
    # El frontend envía potencia_w en Watts (ej. 55.0 para Ventilador).
    
    total_kwh_expr = lpSum([horas_vars[el['id']] * (float(el['potencia_w']) / 1000) * 30 for el in electrodomesticos])
    
    prob += total_kwh_expr, "Consumo_Mensual_Total_kWh"

    # Restricción: Mantenerse dentro del umbral del subsidio si es posible
    # Si la suma de las horas mínimas ya pasa el umbral, el problema no tendría solución factible.
    # Para evitar eso, no pondremos el umbral como restricción estricta (hard constraint),
    # sino que el objetivo de minimizar ya empujará el consumo hacia abajo.
    
    # Resolver el problema
    prob.solve()

    # Resultados
    status = LpStatus[prob.status]
    consumo_optimizado_kwh = float(total_kwh_expr.value())
    
    resultados_electrodomesticos = []
    for el in electrodomesticos:
        el_id = el['id']
        horas_optimas = horas_vars[el_id].varValue
        ahorro_kwh = (float(el['horas_max_dia']) - horas_optimas) * (float(el['potencia_w']) / 1000) * 30
        
        resultados_electrodomesticos.append({
            'electrodomestico_id': el_id,
            'horas_optimas': round(horas_optimas, 2),
            'reduccion_horas': round(float(el['horas_max_dia']) - horas_optimas, 2),
            'ahorro_kwh': round(ahorro_kwh, 4)
        })

    # Calcular costos
    umbral = float(session_data.get('umbral_kwh', 173)) # valor por defecto para estrato 2
    costo_pleno = float(session_data['costo_unitario_pleno'])
    subsidio = float(session_data['subsidio_unitario'])
    
    # Costo optimizado
    if consumo_optimizado_kwh <= umbral:
        costo_optimizado = consumo_optimizado_kwh * (costo_pleno - subsidio)
    else:
        costo_optimizado = (umbral * (costo_pleno - subsidio)) + ((consumo_optimizado_kwh - umbral) * costo_pleno)

    # Costo máximo (sin optimizar, usando horas_max_dia)
    consumo_maximo_kwh = sum([(float(el['potencia_w']) / 1000) * float(el['horas_max_dia']) * 30 for el in electrodomesticos])
    if consumo_maximo_kwh <= umbral:
        costo_maximo = consumo_maximo_kwh * (costo_pleno - subsidio)
    else:
        costo_maximo = (umbral * (costo_pleno - subsidio)) + ((consumo_maximo_kwh - umbral) * costo_pleno)

    ahorro_cop = costo_maximo - costo_optimizado

    return {
        'status': status,
        'consumo_actual_kwh': round(consumo_maximo_kwh, 2),
        'consumo_optimizado_kwh': round(consumo_optimizado_kwh, 2),
        'costo_actual_cop': round(costo_maximo, 2),
        'costo_optimizado_cop': round(costo_optimizado, 2),
        'ahorro_cop': round(ahorro_cop, 2),
        'resultados_electrodomesticos': resultados_electrodomesticos
    }
