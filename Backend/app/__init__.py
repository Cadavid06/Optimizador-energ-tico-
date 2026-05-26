from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()

def create_app():
    app = Flask(__name__)
    CORS(app)
    
    # Actualiza esto para usar postgresql en producción/desarrollo
    # Por defecto usa sqlite para desarrollo fácil si no se provee base de datos
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URI', 'sqlite:///optimizador.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')

    db.init_app(app)

    # Registrar Blueprints
    from app.routes.auth_routes import auth_bp
    from app.routes.optimizacion_routes import optimizacion_bp
    from app.routes.catalogo_routes import catalogo_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/usuarios')
    app.register_blueprint(optimizacion_bp, url_prefix='/api/optimizacion')
    app.register_blueprint(catalogo_bp, url_prefix='/api/catalogo')

    return app
