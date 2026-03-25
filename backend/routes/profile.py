from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import json
from models import db, User

profile_bp = Blueprint('profile', __name__)

@profile_bp.route('/api/profile', methods=['GET'])
@jwt_required()
def get_profile():
    identity = json.loads(get_jwt_identity())
    user = User.query.get(identity['id'])
    if not user:
        return jsonify({"msg": "User not found"}), 404
    return jsonify(user.to_profile_dict()), 200

@profile_bp.route('/api/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    identity = json.loads(get_jwt_identity())
    user = User.query.get(identity['id'])
    if not user:
        return jsonify({"msg": "User not found"}), 404

    data = request.get_json()

    # Update fields
    if 'full_name' in data:
        if not data['full_name'].strip():
            return jsonify({"msg": "Full name is required"}), 400
        user.full_name = data['full_name'].strip()

    if 'email' in data:
        email = data['email'].strip()
        if email and email != user.email:
            existing = User.query.filter_by(email=email).first()
            if existing and existing.id != user.id:
                return jsonify({"msg": "Email already in use"}), 400
            user.email = email

    if 'phone' in data:
        user.phone = data['phone'].strip()

    if 'address' in data:
        user.address = data['address'].strip()

    if 'dob' in data:
        user.dob = data['dob'].strip()

    if 'role' in data:
        user.role = data['role'].strip()

    if 'profile_image' in data:
        user.profile_image = data['profile_image']

    try:
        db.session.commit()
        return jsonify({"msg": "Profile updated successfully", "profile": user.to_profile_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": f"Failed to update profile: {str(e)}"}), 500
