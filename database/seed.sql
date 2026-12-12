USE sushiyang;

-- Development-only demo accounts.
-- admin / admin123
-- kasir1 / cashier123
INSERT INTO users(username,password_hash,name,role) VALUES
('admin','$2a$10$wzCw0.SapnqLTU2dEPAVBuhb81QPthAoj/NJsGVJllMqCICFYduBW','Sushiyang Admin','admin'),
('kasir1','$2a$10$KBnpv6d248GFeu3.913KU.WEyk71ANFgszJeDGxlT2aW1TYywd3jK','Kasir Sushiyang','cashier');

INSERT INTO categories(name,slug,icon,sort_order) VALUES
('Nigiri','nigiri','🍣',1),
('Roll','roll','◍',2),
('Sashimi','sashimi','◈',3),
('Set Menu','set-menu','▣',4),
('Minuman','minuman','🥤',5);

INSERT INTO restaurant_tables(table_number,qr_token) VALUES
('1','sushi-table-1-demo'),('2','sushi-table-2-demo'),('3','sushi-table-3-demo'),('4','sushi-table-4-demo'),
('5','sushi-table-5-demo'),('6','sushi-table-6-demo'),('7','sushi-table-7-demo'),('8','sushi-table-8-demo');

INSERT INTO menu_items(category_id,name,description,price,image_url,is_popular,sort_order) VALUES
(1,'Salmon Nigiri','Salmon fresh dengan nasi sushi.',18000,'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80',1,1),
(2,'Tuna Roll','Tuna roll dengan nori dan sayuran.',22000,'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=80',1,2),
(3,'Salmon Sashimi','Irisan salmon premium tanpa nasi.',35000,'https://images.unsplash.com/photo-1617196034183-421b4917c92d?auto=format&fit=crop&w=900&q=80',1,3),
(4,'Chicken Teriyaki Set','Chicken teriyaki, nasi, dan pendamping.',42000,'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=900&q=80',1,4),
(5,'Green Tea (Dingin)','Green tea dingin yang ringan.',12000,'https://images.unsplash.com/photo-1558160074-4d7d8b8a4e8d?auto=format&fit=crop&w=900&q=80',0,5),
(2,'Spicy Kani Roll','Crab roll dengan saus pedas creamy.',24000,'https://images.unsplash.com/photo-1563612116625-3012372fccce?auto=format&fit=crop&w=900&q=80',0,6),
(1,'Ebi Nigiri','Udang ebi dengan nasi sushi.',20000,'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',0,7),
(5,'Lychee Yakult','Minuman lychee segar dan yakult.',15000,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80',0,8);

INSERT INTO banners(title,subtitle,image_url,discount_text,sort_order) VALUES
('Weekend Sushi Treat','Potongan khusus untuk dine-in via QR meja.','https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=85','Diskon 15%',1);
