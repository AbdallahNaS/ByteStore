const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const db = require('./db');
const pool = db.promise();

app.use(cors());
app.use(express.json());

const mapUser = (user) => ({
  id: user.CustomerID,
  role: 'user',
  name: user.Name,
  email: user.Email,
  phoneNumber: user.PhoneNumber || '',
  city: user.City || '',
  address: user.Address || '',
  dateOfBirth: user.DateOfBirth ? String(user.DateOfBirth).slice(0, 10) : '',
  profileImage: user.ProfileImage || ''
});

const mapAdmin = (admin) => ({
  id: admin.AdminID,
  role: 'admin',
  name: admin.Name,
  email: admin.Email,
  creationDate: admin.CreationDate
});

const mapProduct = (product) => ({
  id: product.ProductID,
  serialNumber: product.SerialNumber || '',
  name: product.Name,
  brand: product.Brand || '',
  category: product.CategoryName || 'Uncategorized',
  processor: product.Processor || '',
  ram: product.RAM || '',
  storage: product.Storage || '',
  image: product.Image || '',
  description: product.Description || '',
  details: product.Details || '',
  price: Number(product.Price || 0),
  stockQuantity: Number(product.StockQuantity || 0),
  rating: Number(product.AverageRating || 0),
  reviews: Number(product.ReviewCount || 0)
});

const mapAdminProduct = (product) => ({
  ...mapProduct(product),
  categoryId: product.CategoryID || '',
  adminId: product.AdminID || ''
});

const mapReview = (review) => ({
  id: review.ReviewID,
  productId: review.ProductID,
  productName: review.ProductName || '',
  customerId: review.CustomerID,
  customerName: review.CustomerName || '',
  rating: Number(review.Rating || 0),
  comment: review.Comment || '',
  reviewDate: review.ReviewDate
});

const mapTicket = (ticket) => ({
  id: ticket.TicketID,
  customerId: ticket.CustomerID,
  customerName: ticket.CustomerName || '',
  title: ticket.Title,
  category: ticket.Category,
  message: ticket.Message,
  status: ticket.Status,
  adminResponse: ticket.AdminResponse || '',
  createdAt: ticket.CreatedAt,
  updatedAt: ticket.UpdatedAt
});

const getProductSelect = () => `
  SELECT
    p.ProductID,
    p.SerialNumber,
    p.Name,
    p.Brand,
    p.Processor,
    p.RAM,
    p.Storage,
    p.Image,
    p.Description,
    p.Details,
    p.Price,
    p.StockQuantity,
    p.CategoryID,
    p.AdminID,
    c.CategoryName,
    COALESCE(rv.AverageRating, 0) AS AverageRating,
    COALESCE(rv.ReviewCount, 0) AS ReviewCount
  FROM Product p
  LEFT JOIN Category c ON p.CategoryID = c.CategoryID
  LEFT JOIN (
    SELECT ProductID, AVG(Rating) AS AverageRating, COUNT(ReviewID) AS ReviewCount
    FROM Review
    GROUP BY ProductID
  ) rv ON p.ProductID = rv.ProductID
`;

const getOrCreateCart = async (customerId) => {
  const [existing] = await pool.query('SELECT CartID FROM Cart WHERE CustomerID = ?', [customerId]);
  if (existing.length) return existing[0].CartID;

  const [result] = await pool.query('INSERT INTO Cart (CustomerID) VALUES (?)', [customerId]);
  return result.insertId;
};

const getCartItems = async (customerId) => {
  const cartId = await getOrCreateCart(customerId);
  const [items] = await pool.query(`
    SELECT
      ci.CartItemID,
      ci.Quantity,
      p.ProductID,
      p.SerialNumber,
      p.Name,
      p.Brand,
      p.Processor,
      p.RAM,
      p.Storage,
      p.Image,
      p.Description,
      p.Details,
      p.Price,
      p.StockQuantity,
      c.CategoryName,
      COALESCE(rv.AverageRating, 0) AS AverageRating,
      COALESCE(rv.ReviewCount, 0) AS ReviewCount
    FROM CartItem ci
    JOIN Product p ON ci.ProductID = p.ProductID
    LEFT JOIN Category c ON p.CategoryID = c.CategoryID
    LEFT JOIN (
      SELECT ProductID, AVG(Rating) AS AverageRating, COUNT(ReviewID) AS ReviewCount
      FROM Review
      GROUP BY ProductID
    ) rv ON p.ProductID = rv.ProductID
    WHERE ci.CartID = ?
  `, [cartId]);

  return items.map((item) => ({
    ...mapProduct(item),
    cartItemId: item.CartItemID,
    quantity: Number(item.Quantity)
  }));
};

const isPasswordMatch = async (password, savedPassword) => {
  if (!savedPassword) return false;
  if (password === savedPassword) return true;
  if (savedPassword.startsWith('$2') && await bcrypt.compare(password, savedPassword)) return true;
  return password === savedPassword;
};

const getCategoryId = async (categoryValue) => {
  if (!categoryValue) return null;
  if (!Number.isNaN(Number(categoryValue))) return Number(categoryValue);

  const [existing] = await pool.query('SELECT CategoryID FROM Category WHERE CategoryName = ?', [categoryValue]);
  if (existing.length) return existing[0].CategoryID;

  const [created] = await pool.query('INSERT INTO Category (CategoryName) VALUES (?)', [categoryValue]);
  return created.insertId;
};

app.post('/api/signup', async (req, res) => {
  const { name, email, password, phoneNumber } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields' });
  }

  try {
    const [existing] = await pool.query('SELECT CustomerID FROM Customer WHERE Email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      'INSERT INTO Customer (Name, Email, Password, PhoneNumber) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, phoneNumber || '']
    );

    res.status(201).json({ success: true, message: 'Account created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  try {
    const [admins] = await pool.query('SELECT * FROM Admin WHERE Email = ?', [email]);
    if (admins.length > 0 && await isPasswordMatch(password, admins[0].Password)) {
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        user: mapAdmin(admins[0])
      });
    }

    const [results] = await pool.query('SELECT * FROM Customer WHERE Email = ?', [email]);
    if (results.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }

    const user = results[0];

    if (await isPasswordMatch(password, user.Password)) {
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        user: mapUser(user)
      });
    }

    res.status(400).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/customers/:id', async (req, res) => {
  try {
    const [results] = await pool.query('SELECT * FROM Customer WHERE CustomerID = ?', [req.params.id]);
    if (!results.length) return res.status(404).json({ success: false, message: 'Customer not found' });

    res.json({ success: true, user: mapUser(results[0]) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phoneNumber, city, address, dateOfBirth } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  }

  try {
    const [result] = await pool.query(`
      UPDATE Customer
      SET Name = ?, Email = ?, PhoneNumber = ?, City = ?, Address = ?, DateOfBirth = ?
      WHERE CustomerID = ?
    `, [name, email, phoneNumber || '', city || '', address || '', dateOfBirth || null, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const [updated] = await pool.query('SELECT * FROM Customer WHERE CustomerID = ?', [id]);
    res.status(200).json({ success: true, message: 'Profile updated successfully', user: mapUser(updated[0]) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const [products] = await pool.query(`${getProductSelect()} ORDER BY p.ProductID DESC`);
    const [categories] = await pool.query('SELECT CategoryName FROM Category ORDER BY CategoryName');

    res.json({
      success: true,
      products: products.map(mapProduct),
      categories: ['All', ...categories.map((category) => category.CategoryName)]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load products' });
  }
});

app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const [reviews] = await pool.query(`
      SELECT r.ReviewID, r.Rating, r.Comment, r.ReviewDate, c.Name
      FROM Review r
      JOIN Customer c ON r.CustomerID = c.CustomerID
      WHERE r.ProductID = ?
      ORDER BY r.ReviewDate DESC
    `, [req.params.id]);

    res.json({
      success: true,
      reviews: reviews.map((review) => ({
        id: review.ReviewID,
        rating: review.Rating,
        comment: review.Comment,
        date: review.ReviewDate,
        customerName: review.Name
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load reviews' });
  }
});

app.post('/api/reviews', async (req, res) => {
  const { customerId, productId, rating, comment } = req.body;

  if (!customerId || !productId || !rating || !comment) {
    return res.status(400).json({ success: false, message: 'Please provide review details' });
  }

  try {
    await pool.query(
      'INSERT INTO Review (CustomerID, ProductID, Rating, Comment) VALUES (?, ?, ?, ?)',
      [customerId, productId, rating, comment]
    );

    res.status(201).json({ success: true, message: 'Review saved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save review' });
  }
});

app.get('/api/wishlist/:customerId', async (req, res) => {
  try {
    const [wishlist] = await pool.query(`
      ${getProductSelect()}
      JOIN Wishlist w ON p.ProductID = w.ProductID
      WHERE w.CustomerID = ?
      ORDER BY w.CreatedAt DESC
    `, [req.params.customerId]);

    res.json({ success: true, products: wishlist.map(mapProduct) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load wishlist' });
  }
});

app.post('/api/wishlist', async (req, res) => {
  const { customerId, productId } = req.body;

  if (!customerId || !productId) {
    return res.status(400).json({ success: false, message: 'Customer and product are required' });
  }

  try {
    await pool.query('INSERT IGNORE INTO Wishlist (CustomerID, ProductID) VALUES (?, ?)', [customerId, productId]);
    res.status(201).json({ success: true, message: 'Product saved to wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update wishlist' });
  }
});

app.delete('/api/wishlist/:customerId/:productId', async (req, res) => {
  try {
    await pool.query('DELETE FROM Wishlist WHERE CustomerID = ? AND ProductID = ?', [req.params.customerId, req.params.productId]);
    res.json({ success: true, message: 'Product removed from wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update wishlist' });
  }
});

app.get('/api/cart/:customerId', async (req, res) => {
  try {
    const items = await getCartItems(req.params.customerId);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    res.json({ success: true, items, total, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load cart' });
  }
});

app.post('/api/cart', async (req, res) => {
  const { customerId, productId, quantity = 1 } = req.body;

  if (!customerId || !productId) {
    return res.status(400).json({ success: false, message: 'Customer and product are required' });
  }

  try {
    const cartId = await getOrCreateCart(customerId);
    await pool.query(`
      INSERT INTO CartItem (CartID, ProductID, Quantity)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE Quantity = Quantity + VALUES(Quantity)
    `, [cartId, productId, quantity]);

    const items = await getCartItems(customerId);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    res.status(201).json({ success: true, items, total, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update cart' });
  }
});

app.delete('/api/cart/:customerId', async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.params.customerId);
    await pool.query('DELETE FROM CartItem WHERE CartID = ?', [cartId]);
    res.json({ success: true, items: [], total: 0, count: 0 });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to clear cart' });
  }
});

app.get('/api/orders/:customerId', async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT OrderID, OrderDate, Status, TotalAmount, ShippingAddress, PaymentMethod, PaymentStatus
      FROM Orders
      WHERE CustomerID = ?
      ORDER BY OrderDate DESC
    `, [req.params.customerId]);

    if (!orders.length) return res.json({ success: true, orders: [] });

    const orderIds = orders.map((order) => order.OrderID);
    const [items] = await pool.query(`
      SELECT od.OrderID, od.Quantity, od.UnitPrice, p.ProductID, p.Name, p.Image
      FROM OrderDetail od
      JOIN Product p ON od.ProductID = p.ProductID
      WHERE od.OrderID IN (?)
    `, [orderIds]);

    res.json({
      success: true,
      orders: orders.map((order) => ({
        id: order.OrderID,
        date: order.OrderDate,
        status: order.Status,
        total: Number(order.TotalAmount || 0),
        shippingAddress: order.ShippingAddress,
        paymentMethod: order.PaymentMethod,
        paymentStatus: order.PaymentStatus,
        items: items
          .filter((item) => item.OrderID === order.OrderID)
          .map((item) => ({
            id: item.ProductID,
            name: item.Name,
            image: item.Image,
            quantity: Number(item.Quantity),
            price: Number(item.UnitPrice)
          }))
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load orders' });
  }
});

app.post('/api/orders', async (req, res) => {
  const { customerId, shippingAddress, paymentMethod = 'Cash on delivery' } = req.body;

  if (!customerId || !shippingAddress) {
    return res.status(400).json({ success: false, message: 'Customer and shipping address are required' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const cartId = await getOrCreateCart(customerId);
    const [cartItems] = await connection.query(`
      SELECT ci.ProductID, ci.Quantity, p.Price
      FROM CartItem ci
      JOIN Product p ON ci.ProductID = p.ProductID
      WHERE ci.CartID = ?
    `, [cartId]);

    if (!cartItems.length) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const total = cartItems.reduce((sum, item) => sum + Number(item.Price) * Number(item.Quantity), 0) + 5;
    const [orderResult] = await connection.query(`
      INSERT INTO Orders (CustomerID, Status, TotalAmount, ShippingAddress, PaymentMethod, PaymentStatus)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [customerId, 'Cash on delivery confirmed', total, shippingAddress, paymentMethod, 'Pending']);

    const orderId = orderResult.insertId;
    for (const item of cartItems) {
      await connection.query(
        'INSERT INTO OrderDetail (OrderID, ProductID, Quantity, UnitPrice) VALUES (?, ?, ?, ?)',
        [orderId, item.ProductID, item.Quantity, item.Price]
      );
    }

    await connection.query('DELETE FROM CartItem WHERE CartID = ?', [cartId]);
    await connection.commit();

    res.status(201).json({ success: true, message: 'Order placed successfully', orderId });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: 'Failed to place order' });
  } finally {
    connection.release();
  }
});

app.get('/api/addresses/:customerId', async (req, res) => {
  try {
    const [addresses] = await pool.query(`
      SELECT AddressID, Label, FullName, PhoneNumber, City, StreetAddress, IsDefault, CreatedAt
      FROM Address
      WHERE CustomerID = ?
      ORDER BY IsDefault DESC, CreatedAt DESC
    `, [req.params.customerId]);

    res.json({
      success: true,
      addresses: addresses.map((address) => ({
        id: address.AddressID,
        label: address.Label,
        fullName: address.FullName,
        phoneNumber: address.PhoneNumber,
        city: address.City,
        streetAddress: address.StreetAddress,
        isDefault: Boolean(address.IsDefault),
        createdAt: address.CreatedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load addresses' });
  }
});

app.post('/api/addresses', async (req, res) => {
  const { customerId, label, fullName, phoneNumber, city, streetAddress, isDefault } = req.body;

  if (!customerId || !label || !fullName || !phoneNumber || !city || !streetAddress) {
    return res.status(400).json({ success: false, message: 'Please provide all address details' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    if (isDefault) {
      await connection.query('UPDATE Address SET IsDefault = FALSE WHERE CustomerID = ?', [customerId]);
    }

    const [result] = await connection.query(`
      INSERT INTO Address (CustomerID, Label, FullName, PhoneNumber, City, StreetAddress, IsDefault)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [customerId, label, fullName, phoneNumber, city, streetAddress, Boolean(isDefault)]);

    await connection.commit();
    res.status(201).json({ success: true, message: 'Address saved successfully', addressId: result.insertId });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: 'Failed to save address' });
  } finally {
    connection.release();
  }
});

app.delete('/api/addresses/:customerId/:addressId', async (req, res) => {
  try {
    await pool.query('DELETE FROM Address WHERE CustomerID = ? AND AddressID = ?', [req.params.customerId, req.params.addressId]);
    res.json({ success: true, message: 'Address removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove address' });
  }
});

app.get('/api/support-tickets/:customerId', async (req, res) => {
  try {
    const [tickets] = await pool.query(`
      SELECT TicketID, Title, Category, Message, Status, AdminResponse, CreatedAt, UpdatedAt
      FROM SupportTicket
      WHERE CustomerID = ?
      ORDER BY CreatedAt DESC
    `, [req.params.customerId]);

    res.json({
      success: true,
      tickets: tickets.map((ticket) => ({
        id: ticket.TicketID,
        title: ticket.Title,
        category: ticket.Category,
        message: ticket.Message,
        status: ticket.Status,
        adminResponse: ticket.AdminResponse || '',
        createdAt: ticket.CreatedAt,
        updatedAt: ticket.UpdatedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load support tickets' });
  }
});

app.post('/api/support-tickets', async (req, res) => {
  const { customerId, title, category, message } = req.body;

  if (!customerId || !title || !category || !message) {
    return res.status(400).json({ success: false, message: 'Please provide all ticket details' });
  }

  try {
    const [result] = await pool.query(`
      INSERT INTO SupportTicket (CustomerID, Title, Category, Message)
      VALUES (?, ?, ?, ?)
    `, [customerId, title, category, message]);

    res.status(201).json({ success: true, message: 'Support ticket created successfully', ticketId: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create support ticket' });
  }
});

app.get('/api/admin/dashboard', async (req, res) => {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM Customer) AS users,
        (SELECT COUNT(*) FROM Product) AS products,
        (SELECT COUNT(*) FROM Review) AS reviews,
        (SELECT COUNT(*) FROM SupportTicket) AS tickets,
        (SELECT COUNT(*) FROM Orders) AS orders
    `);
    const [activity] = await pool.query(`
      SELECT 'Order' AS Type, o.OrderDate AS ActivityDate, c.Name AS CustomerName,
        CONCAT('Order #', o.OrderID, ' - ', o.Status, ' - $', FORMAT(o.TotalAmount, 2)) AS Description
      FROM Orders o LEFT JOIN Customer c ON o.CustomerID = c.CustomerID
      UNION ALL
      SELECT 'Review' AS Type, r.ReviewDate AS ActivityDate, c.Name AS CustomerName,
        CONCAT('Rated ', p.Name, ' ', r.Rating, '/5') AS Description
      FROM Review r LEFT JOIN Customer c ON r.CustomerID = c.CustomerID LEFT JOIN Product p ON r.ProductID = p.ProductID
      UNION ALL
      SELECT 'Ticket' AS Type, st.CreatedAt AS ActivityDate, c.Name AS CustomerName,
        CONCAT(st.Title, ' - ', st.Status) AS Description
      FROM SupportTicket st LEFT JOIN Customer c ON st.CustomerID = c.CustomerID
      ORDER BY ActivityDate DESC LIMIT 8
    `);
    res.json({ success: true, counts, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load admin dashboard' });
  }
});

app.get('/api/admin/analysis', async (req, res) => {
  try {
    const [[overview]] = await pool.query(`
      SELECT
        COALESCE((SELECT SUM(TotalAmount) FROM Orders), 0) AS revenue,
        (SELECT COUNT(*) FROM Orders) AS orders,
        (SELECT COUNT(*) FROM Customer) AS customers,
        (SELECT COUNT(*) FROM Product) AS products,
        (SELECT COUNT(*) FROM Review) AS reviews,
        (SELECT COUNT(*) FROM SupportTicket) AS tickets,
        COALESCE((SELECT AVG(TotalAmount) FROM Orders), 0) AS averageOrderValue
    `);

    const [monthlySales] = await pool.query(`
      SELECT DATE_FORMAT(OrderDate, '%Y-%m') AS month,
        COUNT(*) AS orders,
        COALESCE(SUM(TotalAmount), 0) AS revenue
      FROM Orders
      GROUP BY DATE_FORMAT(OrderDate, '%Y-%m')
      ORDER BY month DESC
      LIMIT 8
    `);

    const [topProducts] = await pool.query(`
      SELECT p.ProductID, p.Name, p.Brand, c.CategoryName,
        COALESCE(SUM(od.Quantity), 0) AS quantitySold,
        COALESCE(SUM(od.Quantity * od.UnitPrice), 0) AS revenue,
        COALESCE(AVG(r.Rating), 0) AS rating,
        COUNT(DISTINCT w.WishlistID) AS wishlistCount,
        p.StockQuantity
      FROM Product p
      LEFT JOIN Category c ON p.CategoryID = c.CategoryID
      LEFT JOIN OrderDetail od ON p.ProductID = od.ProductID
      LEFT JOIN Review r ON p.ProductID = r.ProductID
      LEFT JOIN Wishlist w ON p.ProductID = w.ProductID
      GROUP BY p.ProductID, p.Name, p.Brand, c.CategoryName, p.StockQuantity
      ORDER BY revenue DESC, quantitySold DESC, wishlistCount DESC
      LIMIT 8
    `);

    const [categorySales] = await pool.query(`
      SELECT COALESCE(c.CategoryName, 'Uncategorized') AS category,
        COALESCE(SUM(od.Quantity), 0) AS quantitySold,
        COALESCE(SUM(od.Quantity * od.UnitPrice), 0) AS revenue
      FROM Product p
      LEFT JOIN Category c ON p.CategoryID = c.CategoryID
      LEFT JOIN OrderDetail od ON p.ProductID = od.ProductID
      GROUP BY COALESCE(c.CategoryName, 'Uncategorized')
      ORDER BY revenue DESC
    `);

    const [supportStatus] = await pool.query(`
      SELECT Status AS status, COUNT(*) AS count
      FROM SupportTicket
      GROUP BY Status
      ORDER BY count DESC
    `);

    const [lowStock] = await pool.query(`
      SELECT p.ProductID, p.Name, p.Brand, p.StockQuantity, COALESCE(c.CategoryName, 'Uncategorized') AS category
      FROM Product p
      LEFT JOIN Category c ON p.CategoryID = c.CategoryID
      WHERE p.StockQuantity <= 10
      ORDER BY p.StockQuantity ASC, p.Name ASC
      LIMIT 8
    `);

    const [customerLeaders] = await pool.query(`
      SELECT c.CustomerID, c.Name, c.Email,
        COUNT(DISTINCT o.OrderID) AS orders,
        COALESCE(SUM(o.TotalAmount), 0) AS totalSpent,
        COUNT(DISTINCT r.ReviewID) AS reviews,
        COUNT(DISTINCT w.WishlistID) AS wishlistItems,
        COUNT(DISTINCT st.TicketID) AS tickets
      FROM Customer c
      LEFT JOIN Orders o ON c.CustomerID = o.CustomerID
      LEFT JOIN Review r ON c.CustomerID = r.CustomerID
      LEFT JOIN Wishlist w ON c.CustomerID = w.CustomerID
      LEFT JOIN SupportTicket st ON c.CustomerID = st.CustomerID
      GROUP BY c.CustomerID, c.Name, c.Email
      ORDER BY totalSpent DESC, orders DESC, reviews DESC
      LIMIT 8
    `);

    res.json({
      success: true,
      overview: {
        revenue: Number(overview.revenue || 0),
        orders: Number(overview.orders || 0),
        customers: Number(overview.customers || 0),
        products: Number(overview.products || 0),
        reviews: Number(overview.reviews || 0),
        tickets: Number(overview.tickets || 0),
        averageOrderValue: Number(overview.averageOrderValue || 0)
      },
      monthlySales: monthlySales.reverse().map((item) => ({
        month: item.month,
        orders: Number(item.orders || 0),
        revenue: Number(item.revenue || 0)
      })),
      topProducts: topProducts.map((item) => ({
        id: item.ProductID,
        name: item.Name,
        brand: item.Brand || '',
        category: item.CategoryName || 'Uncategorized',
        quantitySold: Number(item.quantitySold || 0),
        revenue: Number(item.revenue || 0),
        rating: Number(item.rating || 0),
        wishlistCount: Number(item.wishlistCount || 0),
        stockQuantity: Number(item.StockQuantity || 0)
      })),
      categorySales: categorySales.map((item) => ({
        category: item.category,
        quantitySold: Number(item.quantitySold || 0),
        revenue: Number(item.revenue || 0)
      })),
      supportStatus: supportStatus.map((item) => ({
        status: item.status || 'Unknown',
        count: Number(item.count || 0)
      })),
      lowStock: lowStock.map((item) => ({
        id: item.ProductID,
        name: item.Name,
        brand: item.Brand || '',
        category: item.category,
        stockQuantity: Number(item.StockQuantity || 0)
      })),
      customerLeaders: customerLeaders.map((item) => ({
        id: item.CustomerID,
        name: item.Name,
        email: item.Email,
        orders: Number(item.orders || 0),
        totalSpent: Number(item.totalSpent || 0),
        reviews: Number(item.reviews || 0),
        wishlistItems: Number(item.wishlistItems || 0),
        tickets: Number(item.tickets || 0)
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load admin analysis' });
  }
});

app.get('/api/admin/user-activity-summary', async (req, res) => {
  const { search = '', customerId = '', type = '' } = req.query;

  try {
    const [customers] = await pool.query(`
      SELECT c.CustomerID, c.Name, c.Email, c.City,
        COUNT(DISTINCT o.OrderID) AS orders,
        COALESCE(SUM(o.TotalAmount), 0) AS totalSpent,
        COUNT(DISTINCT r.ReviewID) AS reviews,
        COUNT(DISTINCT w.WishlistID) AS wishlistItems,
        COUNT(DISTINCT st.TicketID) AS tickets,
        GREATEST(
          COALESCE(MAX(o.OrderDate), '1000-01-01'),
          COALESCE(MAX(r.ReviewDate), '1000-01-01'),
          COALESCE(MAX(w.CreatedAt), '1000-01-01'),
          COALESCE(MAX(st.CreatedAt), '1000-01-01')
        ) AS LastActivity
      FROM Customer c
      LEFT JOIN Orders o ON c.CustomerID = o.CustomerID
      LEFT JOIN Review r ON c.CustomerID = r.CustomerID
      LEFT JOIN Wishlist w ON c.CustomerID = w.CustomerID
      LEFT JOIN SupportTicket st ON c.CustomerID = st.CustomerID
      WHERE (? = '' OR c.Name LIKE ? OR c.Email LIKE ?)
        AND (? = '' OR c.CustomerID = ?)
      GROUP BY c.CustomerID, c.Name, c.Email, c.City
      ORDER BY LastActivity DESC, totalSpent DESC
      LIMIT 100
    `, [search, `%${search}%`, `%${search}%`, customerId, customerId]);

    const [activity] = await pool.query(`
      SELECT * FROM (
        SELECT c.CustomerID, c.Name AS CustomerName, c.Email, 'Order' AS Type, o.OrderDate AS ActivityDate,
          CONCAT('Order #', o.OrderID, ' - ', o.Status, ' - $', FORMAT(o.TotalAmount, 2)) AS Description
        FROM Orders o JOIN Customer c ON o.CustomerID = c.CustomerID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, c.Email, 'Review' AS Type, r.ReviewDate AS ActivityDate,
          CONCAT('Reviewed ', COALESCE(p.Name, 'product'), ' - ', r.Rating, '/5') AS Description
        FROM Review r JOIN Customer c ON r.CustomerID = c.CustomerID LEFT JOIN Product p ON r.ProductID = p.ProductID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, c.Email, 'Ticket' AS Type, st.CreatedAt AS ActivityDate,
          CONCAT(st.Title, ' - ', st.Status) AS Description
        FROM SupportTicket st JOIN Customer c ON st.CustomerID = c.CustomerID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, c.Email, 'Wishlist' AS Type, w.CreatedAt AS ActivityDate,
          CONCAT('Saved ', COALESCE(p.Name, 'product'), ' to wishlist') AS Description
        FROM Wishlist w JOIN Customer c ON w.CustomerID = c.CustomerID LEFT JOIN Product p ON w.ProductID = p.ProductID
      ) ua
      WHERE (? = '' OR ua.CustomerID = ?)
        AND (? = '' OR ua.Type = ?)
        AND (? = '' OR ua.CustomerName LIKE ? OR ua.Email LIKE ?)
      ORDER BY ua.ActivityDate DESC LIMIT 200
    `, [customerId, customerId, type, type, search, `%${search}%`, `%${search}%`]);

    res.json({
      success: true,
      customers: customers.map((customer) => ({
        id: customer.CustomerID,
        name: customer.Name,
        email: customer.Email,
        city: customer.City || '',
        orders: Number(customer.orders || 0),
        totalSpent: Number(customer.totalSpent || 0),
        reviews: Number(customer.reviews || 0),
        wishlistItems: Number(customer.wishlistItems || 0),
        tickets: Number(customer.tickets || 0),
        lastActivity: customer.LastActivity && String(customer.LastActivity).startsWith('1000') ? null : customer.LastActivity
      })),
      activity
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load user activity summary' });
  }
});

app.get('/api/admin/users', async (req, res) => {
  const { search = '', city = '' } = req.query;
  try {
    const [users] = await pool.query(`
      SELECT * FROM Customer
      WHERE (? = '' OR Name LIKE ? OR Email LIKE ? OR PhoneNumber LIKE ?)
        AND (? = '' OR City = ?)
      ORDER BY CustomerID DESC
    `, [search, `%${search}%`, `%${search}%`, `%${search}%`, city, city]);
    res.json({ success: true, users: users.map(mapUser) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load users' });
  }
});

app.put('/api/admin/users/:id', async (req, res) => {
  const { name, email, phoneNumber, city, address, dateOfBirth } = req.body;
  if (!name || !email) return res.status(400).json({ success: false, message: 'Name and email are required' });

  try {
    const [result] = await pool.query(`
      UPDATE Customer SET Name = ?, Email = ?, PhoneNumber = ?, City = ?, Address = ?, DateOfBirth = ?
      WHERE CustomerID = ?
    `, [name, email, phoneNumber || '', city || '', address || '', dateOfBirth || null, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Customer WHERE CustomerID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

app.get('/api/admin/products', async (req, res) => {
  const { search = '', category = '', stock = '' } = req.query;
  try {
    const [products] = await pool.query(`
      ${getProductSelect()}
      WHERE (? = '' OR p.Name LIKE ? OR p.Brand LIKE ? OR p.SerialNumber LIKE ?)
        AND (? = '' OR c.CategoryName = ?)
        AND (? = '' OR (? = 'low' AND p.StockQuantity <= 10) OR (? = 'out' AND p.StockQuantity = 0))
      ORDER BY p.ProductID DESC
    `, [search, `%${search}%`, `%${search}%`, `%${search}%`, category, category, stock, stock, stock]);
    const [categories] = await pool.query('SELECT CategoryID, CategoryName FROM Category ORDER BY CategoryName');
    res.json({ success: true, products: products.map(mapAdminProduct), categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load products' });
  }
});

app.post('/api/admin/products', async (req, res) => {
  const { serialNumber, name, brand, category, processor, ram, storage, image, description, details, price, stockQuantity, adminId } = req.body;
  if (!name || price === undefined) return res.status(400).json({ success: false, message: 'Name and price are required' });

  try {
    const categoryId = await getCategoryId(category);
    const [result] = await pool.query(`
      INSERT INTO Product (SerialNumber, Name, Brand, Processor, RAM, Storage, Image, Description, Details, Price, StockQuantity, CategoryID, AdminID)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [serialNumber || null, name, brand || '', processor || null, ram || null, storage || null, image || '', description || '', details || '', price, stockQuantity || 0, categoryId, adminId || null]);
    res.status(201).json({ success: true, message: 'Product created successfully', productId: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', async (req, res) => {
  const { serialNumber, name, brand, category, processor, ram, storage, image, description, details, price, stockQuantity, adminId } = req.body;
  if (!name || price === undefined) return res.status(400).json({ success: false, message: 'Name and price are required' });

  try {
    const categoryId = await getCategoryId(category);
    const [result] = await pool.query(`
      UPDATE Product SET SerialNumber = ?, Name = ?, Brand = ?, Processor = ?, RAM = ?, Storage = ?,
        Image = ?, Description = ?, Details = ?, Price = ?, StockQuantity = ?, CategoryID = ?, AdminID = ?
      WHERE ProductID = ?
    `, [serialNumber || null, name, brand || '', processor || null, ram || null, storage || null, image || '', description || '', details || '', price, stockQuantity || 0, categoryId, adminId || null, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
});

app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Product WHERE ProductID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
});

app.get('/api/admin/reviews', async (req, res) => {
  const { search = '', rating = '' } = req.query;
  try {
    const [reviews] = await pool.query(`
      SELECT r.*, c.Name AS CustomerName, p.Name AS ProductName
      FROM Review r LEFT JOIN Customer c ON r.CustomerID = c.CustomerID LEFT JOIN Product p ON r.ProductID = p.ProductID
      WHERE (? = '' OR c.Name LIKE ? OR p.Name LIKE ? OR r.Comment LIKE ?)
        AND (? = '' OR r.Rating = ?)
      ORDER BY r.ReviewDate DESC
    `, [search, `%${search}%`, `%${search}%`, `%${search}%`, rating, rating]);
    res.json({ success: true, reviews: reviews.map(mapReview) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load reviews' });
  }
});

app.put('/api/admin/reviews/:id', async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || !comment) return res.status(400).json({ success: false, message: 'Rating and comment are required' });

  try {
    const [result] = await pool.query('UPDATE Review SET Rating = ?, Comment = ? WHERE ReviewID = ?', [rating, comment, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update review' });
  }
});

app.delete('/api/admin/reviews/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Review WHERE ReviewID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete review' });
  }
});

app.get('/api/admin/tickets', async (req, res) => {
  const { search = '', status = '' } = req.query;
  try {
    const [tickets] = await pool.query(`
      SELECT st.*, c.Name AS CustomerName
      FROM SupportTicket st LEFT JOIN Customer c ON st.CustomerID = c.CustomerID
      WHERE (? = '' OR st.Title LIKE ? OR st.Category LIKE ? OR st.Message LIKE ? OR c.Name LIKE ?)
        AND (? = '' OR st.Status = ?)
      ORDER BY st.CreatedAt DESC
    `, [search, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, status, status]);
    res.json({ success: true, tickets: tickets.map(mapTicket) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load tickets' });
  }
});

app.put('/api/admin/tickets/:id', async (req, res) => {
  const { title, category, message, status, adminResponse } = req.body;
  if (!title || !category || !message || !status) return res.status(400).json({ success: false, message: 'Ticket details are required' });

  try {
    const [result] = await pool.query(`
      UPDATE SupportTicket SET Title = ?, Category = ?, Message = ?, Status = ?, AdminResponse = ?
      WHERE TicketID = ?
    `, [title, category, message, status, adminResponse || '', req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, message: 'Ticket updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update ticket' });
  }
});

app.delete('/api/admin/tickets/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM SupportTicket WHERE TicketID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete ticket' });
  }
});

app.get('/api/admin/activity', async (req, res) => {
  const { customerId = '', type = '' } = req.query;
  try {
    const [activity] = await pool.query(`
      SELECT * FROM (
        SELECT c.CustomerID, c.Name AS CustomerName, 'Order' AS Type, o.OrderDate AS ActivityDate,
          CONCAT('Order #', o.OrderID, ' - ', o.Status, ' - $', FORMAT(o.TotalAmount, 2)) AS Description
        FROM Orders o JOIN Customer c ON o.CustomerID = c.CustomerID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, 'Review' AS Type, r.ReviewDate AS ActivityDate,
          CONCAT('Reviewed ', COALESCE(p.Name, 'product'), ' - ', r.Rating, '/5') AS Description
        FROM Review r JOIN Customer c ON r.CustomerID = c.CustomerID LEFT JOIN Product p ON r.ProductID = p.ProductID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, 'Ticket' AS Type, st.CreatedAt AS ActivityDate,
          CONCAT(st.Title, ' - ', st.Status) AS Description
        FROM SupportTicket st JOIN Customer c ON st.CustomerID = c.CustomerID
        UNION ALL
        SELECT c.CustomerID, c.Name AS CustomerName, 'Wishlist' AS Type, w.CreatedAt AS ActivityDate,
          CONCAT('Saved ', COALESCE(p.Name, 'product'), ' to wishlist') AS Description
        FROM Wishlist w JOIN Customer c ON w.CustomerID = c.CustomerID LEFT JOIN Product p ON w.ProductID = p.ProductID
      ) ua
      WHERE (? = '' OR ua.CustomerID = ?) AND (? = '' OR ua.Type = ?)
      ORDER BY ua.ActivityDate DESC LIMIT 200
    `, [customerId, customerId, type, type]);
    res.json({ success: true, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load user activity' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
