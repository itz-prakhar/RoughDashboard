from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    role = db.Column(db.String(20), default='admin')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    # Profile fields
    full_name = db.Column(db.String(150), default='')
    phone = db.Column(db.String(30), default='')
    address = db.Column(db.String(300), default='')
    dob = db.Column(db.String(20), default='')
    profile_image = db.Column(db.Text, default='')

    def to_profile_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'full_name': self.full_name or self.username,
            'phone': self.phone or '',
            'address': self.address or '',
            'dob': self.dob or '',
            'profile_image': self.profile_image or '',
            'created_at': self.created_at.isoformat() if self.created_at else '',
        }

class Order(db.Model):
    __tablename__ = 'orders'
    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100), nullable=False)
    product_name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='Completed')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        db.Index('idx_order_created_at', 'created_at'),
        db.Index('idx_order_category', 'category'),
    )

    def to_dict(self):
        return {
            'id': self.id,
            'customer_name': self.customer_name,
            'product_name': self.product_name,
            'category': self.category,
            'amount': self.amount,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }
