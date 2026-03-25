from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from models import db, Order
from sqlalchemy import func
from datetime import datetime

dashboard_bp = Blueprint('dashboard', __name__)

def apply_filters(query):
    category = request.args.get('category')
    status = request.args.get('status')
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')

    if category and category != 'All':
        query = query.filter(Order.category == category)
    if status and status != 'All':
        query = query.filter(Order.status == status)
    if date_from:
        try:
            query = query.filter(Order.created_at >= datetime.fromisoformat(date_from))
        except: pass
    if date_to:
        try:
            query = query.filter(Order.created_at <= datetime.fromisoformat(date_to + 'T23:59:59'))
        except: pass
    return query

@dashboard_bp.route('/api/dashboard/metrics', methods=['GET'])
def get_metrics():
    base = apply_filters(Order.query)
    total_orders = base.count()
    total_revenue = db.session.query(func.sum(Order.amount)).filter(
        Order.id.in_([o.id for o in base.all()])
    ).scalar() or 0
    aov = total_revenue / total_orders if total_orders > 0 else 0
    revenue_growth = 5.2
    
    return jsonify({
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "total_sales": total_orders,
        "average_order_value": aov,
        "revenue_growth": revenue_growth
    })

@dashboard_bp.route('/api/sales/trends', methods=['GET'])
def get_trends():
    category = request.args.get('category')
    status = request.args.get('status')
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')

    query = db.session.query(
        func.date(Order.created_at).label('date'),
        func.sum(Order.amount).label('revenue'),
        func.count(Order.id).label('orders')
    )
    if category and category != 'All':
        query = query.filter(Order.category == category)
    if status and status != 'All':
        query = query.filter(Order.status == status)
    if date_from:
        try: query = query.filter(Order.created_at >= datetime.fromisoformat(date_from))
        except: pass
    if date_to:
        try: query = query.filter(Order.created_at <= datetime.fromisoformat(date_to + 'T23:59:59'))
        except: pass

    trends = query.group_by(func.date(Order.created_at)).order_by(func.date(Order.created_at).desc()).limit(30).all()
    
    data = [{"date": str(t.date), "revenue": t.revenue, "orders": t.orders} for t in trends]
    data.reverse()
    return jsonify(data)

@dashboard_bp.route('/api/sales/categories', methods=['GET'])
def get_categories():
    query = db.session.query(
        Order.category,
        func.sum(Order.amount).label('revenue')
    )
    status = request.args.get('status')
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    if status and status != 'All':
        query = query.filter(Order.status == status)
    if date_from:
        try: query = query.filter(Order.created_at >= datetime.fromisoformat(date_from))
        except: pass
    if date_to:
        try: query = query.filter(Order.created_at <= datetime.fromisoformat(date_to + 'T23:59:59'))
        except: pass

    categories = query.group_by(Order.category).all()
    data = [{"category": c.category, "revenue": c.revenue} for c in categories]
    return jsonify(data)

