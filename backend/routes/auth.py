from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
import bcrypt
import json
from models import User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()
    if user and bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
        # Flask-JWT-Extended v4+ requires identity to be a string
        identity = json.dumps({'id': user.id, 'username': user.username, 'role': user.role})
        access_token = create_access_token(identity=identity)
        return jsonify({'token': access_token, 'user': {'id': user.id, 'username': user.username, 'role': user.role}}), 200
    
    return jsonify({"msg": "Bad username or password"}), 401
