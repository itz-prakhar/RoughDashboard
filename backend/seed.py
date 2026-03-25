import random
from datetime import datetime, timedelta
from faker import Faker
import bcrypt
from app import create_app
from models import db, User, Order

fake = Faker()
app = create_app()

CATEGORIES = ['Electronics', 'Clothing', 'Furniture', 'Software', 'Accessories']
STATUSES = ['Completed', 'In Progress', 'Cancelled']
PRODUCTS = {
    'Electronics': ['Smartphone', 'Laptop', 'Headphones', 'Smart Watch', 'Tablet', 'Monitor'],
    'Clothing': ['T-Shirt', 'Jeans', 'Jacket', 'Sneakers', 'Hoodie'],
    'Furniture': ['Office Chair', 'Desk', 'Bookshelf', 'Sofa', 'Lamp'],
    'Software': ['Antivirus 1YR', 'Video Editor Pro', 'Office Suite', 'Cloud Storage 1TB'],
    'Accessories': ['Mouse', 'Keyboard', 'USB-C Cable', 'Phone Case', 'Power Bank']
}

def seed_database(num_orders=1200):
    with app.app_context():
        print("Dropping existing tables...")
        db.drop_all()
        print("Creating tables...")
        db.create_all()

        print("Seeding Admin User...")
        # Password is 'admin123'
        hashed_pw = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        admin_user = User(
            username='admin',
            email='admin@dashtreme.com',
            password_hash=hashed_pw,
            role='Admin',
            full_name='Admin User',
            phone='+1 (555) 123-4567',
            address='123 Dashboard St, Analytics City',
            dob='1990-01-15',
            profile_image='',
        )
        db.session.add(admin_user)

        print(f"Seeding {num_orders} orders...")
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=365) # Generate data for the past year
        
        orders_to_add = []
        for _ in range(num_orders):
            category = random.choice(CATEGORIES)
            product = random.choice(PRODUCTS[category])
            
            # Amount based on category to make it realistic
            amount_ranges = {
                'Electronics': (100, 2000),
                'Clothing': (20, 150),
                'Furniture': (50, 1000),
                'Software': (30, 300),
                'Accessories': (10, 80)
            }
            amount = round(random.uniform(*amount_ranges[category]), 2)
            
            status = random.choices(STATUSES, weights=[70, 20, 10])[0] # 70% completed
            
            # Random date within the year
            random_days = random.randrange((end_date - start_date).days)
            created_at = start_date + timedelta(days=random_days, hours=random.randint(0,23), minutes=random.randint(0,59))

            order = Order(
                customer_name=fake.name(),
                product_name=product,
                category=category,
                amount=amount,
                status=status,
                created_at=created_at
            )
            orders_to_add.append(order)

            # Batch commit to speed things up
            if len(orders_to_add) >= 200:
                db.session.add_all(orders_to_add)
                db.session.commit()
                orders_to_add = []

        # Commit remaining
        if orders_to_add:
            db.session.add_all(orders_to_add)
            db.session.commit()

        print("Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
