-- Cashier Management System — report queries (app mein yehi chalti hain)

-- 1) Aaj ki total sale
SELECT COALESCE(SUM(total),0) AS today_sales FROM sales WHERE DATE(created_at) = CURDATE();

-- 2) Har cashier ki performance (JOIN + GROUP BY)
SELECT u.name, COUNT(s.id) AS bills, SUM(s.total) AS amount
FROM sales s JOIN users u ON u.id = s.cashier_id
GROUP BY u.id, u.name ORDER BY amount DESC;

-- 3) Sab se zyada bikne wale products
SELECT p.name, SUM(si.quantity) AS sold
FROM sale_items si JOIN products p ON p.id = si.product_id
GROUP BY p.id, p.name ORDER BY sold DESC LIMIT 5;

-- 4) Low stock alert
SELECT name, stock FROM products WHERE is_active = 1 AND stock < 10 ORDER BY stock;

-- 5) Category-wise revenue (3 tables ka JOIN)
SELECT c.name, SUM(si.quantity * si.unit_price) AS revenue
FROM sale_items si
JOIN products p ON p.id = si.product_id
JOIN categories c ON c.id = p.category_id
GROUP BY c.id, c.name ORDER BY revenue DESC;

-- 6) Checkout transaction (stock oversell rokne ke liye stock >= ? condition)
START TRANSACTION;
INSERT INTO sales (cashier_id, customer_id, subtotal, discount, tax, total, paid, change_amount, payment_method)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?);
UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?;
COMMIT;
