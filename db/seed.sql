-- Seed data — schema.sql ke baad run karein
-- Demo logins: admin / admin123   |   cashier / cashier123
INSERT INTO users (name, username, password_hash, role) VALUES
('Store Admin','admin','scrypt$636173686965722d64656d6f2d73616c74$a02c562976d1a47189e99efd69997b3a13acaad37e58c75d0f930f3ec0728998','admin'),
('Ali Cashier','cashier','scrypt$636173686965722d64656d6f2d73616c74$a226f6ea6af923c0c95e1ca98f0c21c3c205d9ff82f66d2d9f09cf276b6f549e','cashier');

INSERT INTO categories (name) VALUES ('Grocery'),('Drinks'),('Snacks'),('Dairy'),('Household');

INSERT INTO products (name, category_id, barcode, price, stock) VALUES
('Atta 10kg',1,'1001',1450,40),('Sugar 1kg',1,'1002',180,120),
('Rice Basmati 1kg',1,'1003',420,60),('Cooking Oil 1L',1,'1004',560,45),
('Coca Cola 1.5L',2,'2001',180,90),('Mineral Water 1.5L',2,'2002',80,200),
('Orange Juice 1L',2,'2003',350,8),
('Potato Chips',3,'3001',60,150),('Chocolate Bar',3,'3002',120,75),
('Biscuits Family Pack',3,'3003',250,55),
('Milk 1L',4,'4001',220,70),('Yogurt 400g',4,'4002',160,6),
('Eggs Dozen',4,'4003',380,35),
('Soap Bar',5,'5001',110,100),('Detergent 1kg',5,'5002',640,25);

INSERT INTO customers (name, phone) VALUES ('Walk-in Customer', NULL), ('Ahmed Raza','0300-1234567');
