from flask import Blueprint, Response
from models import Order
import csv
from io import StringIO

export_bp = Blueprint('export', __name__)

@export_bp.route('/api/export/csv', methods=['GET'])
def export_csv():
    orders = Order.query.all()
    
    si = StringIO()
    cw = csv.writer(si)
    cw.writerow(['ID', 'Customer Name', 'Product Name', 'Category', 'Amount', 'Status', 'Date'])
    
    for order in orders:
        cw.writerow([
            order.id, 
            order.customer_name, 
            order.product_name, 
            order.category, 
            order.amount, 
            order.status,
            order.created_at.strftime('%Y-%m-%d %H:%M:%S')
        ])
    
    output = si.getvalue()
    si.close()
    
    return Response(
        output,
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=orders_export.csv"}
    )
