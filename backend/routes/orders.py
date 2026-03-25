from flask import Blueprint, request, jsonify
from models import Order
from sqlalchemy import or_

orders_bp = Blueprint('orders', __name__)

@orders_bp.route('/api/orders', methods=['GET'])
def get_orders():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '', type=str)
    sort_by = request.args.get('sort_by', 'created_at', type=str)
    sort_order = request.args.get('sort_order', 'desc', type=str)
    category = request.args.get('category', '', type=str)
    status = request.args.get('status', '', type=str)

    query = Order.query

    if search:
        query = query.filter(
            Order.customer_name.ilike(f'%{search}%') | 
            Order.product_name.ilike(f'%{search}%')
        )
    if category and category != 'All':
        query = query.filter(Order.category == category)
    if status and status != 'All':
        query = query.filter(Order.status == status)
        
    if sort_order == 'desc':
        query = query.order_by(getattr(Order, sort_by).desc())
    else:
        query = query.order_by(getattr(Order, sort_by).asc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        "data": [order.to_dict() for order in pagination.items],
        "total": pagination.total,
        "pages": pagination.pages,
        "current_page": pagination.page
    })

@orders_bp.route('/api/search', methods=['GET'])
def global_search():
    q = request.args.get('q', '', type=str).strip()
    if not q or len(q) < 2:
        return jsonify({"orders": [], "customers": [], "products": []})

    # Search orders
    orders = Order.query.filter(
        or_(
            Order.customer_name.ilike(f'%{q}%'),
            Order.product_name.ilike(f'%{q}%'),
            Order.category.ilike(f'%{q}%')
        )
    ).order_by(Order.created_at.desc()).limit(8).all()

    # Unique customers matching
    customer_set = set()
    customers = []
    for o in orders:
        if o.customer_name.lower() not in customer_set and q.lower() in o.customer_name.lower():
            customer_set.add(o.customer_name.lower())
            customers.append({"name": o.customer_name, "order_id": o.id})
            if len(customers) >= 4:
                break

    # Unique products matching
    product_set = set()
    products = []
    for o in orders:
        if o.product_name.lower() not in product_set and q.lower() in o.product_name.lower():
            product_set.add(o.product_name.lower())
            products.append({"name": o.product_name, "category": o.category, "amount": o.amount})
            if len(products) >= 4:
                break

    return jsonify({
        "orders": [o.to_dict() for o in orders[:5]],
        "customers": customers,
        "products": products,
    })

