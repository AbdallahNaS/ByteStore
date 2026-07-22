
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `abdallah_nasser_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `address`
--

DROP TABLE IF EXISTS `address`;
CREATE TABLE IF NOT EXISTS `address` (
  `AddressID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  `Label` varchar(50) NOT NULL,
  `FullName` varchar(100) NOT NULL,
  `PhoneNumber` varchar(20) NOT NULL,
  `City` varchar(100) NOT NULL,
  `StreetAddress` text NOT NULL,
  `IsDefault` tinyint(1) DEFAULT '0',
  `CreatedAt` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`AddressID`),
  KEY `CustomerID` (`CustomerID`)
) ENGINE=MyISAM AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `address`
--

INSERT INTO `address` (`AddressID`, `CustomerID`, `Label`, `FullName`, `PhoneNumber`, `City`, `StreetAddress`, `IsDefault`, `CreatedAt`) VALUES
(1, 1, 'Home', 'Demo Customer', '+96170123456', 'Beirut', 'Hamra Street, Building 12', 1, '2026-05-22 11:45:15'),
(2, 1, 'Dorm', 'Demo Customer', '+96170123457', 'Beirut', 'LIU Campus Residence', 0, '2026-05-22 11:45:15'),
(3, 1, 'Office', 'Demo Customer', '+96170123458', 'Sin El Fil', 'Tech Park Block B', 0, '2026-05-22 11:45:15'),
(4, 1, 'Parents', 'Demo Customer', '+96170123459', 'Tripoli', 'Maarad Street', 0, '2026-05-22 11:45:15'),
(5, 1, 'Friend', 'Demo Customer', '+96170123450', 'Jounieh', 'Sea Road', 0, '2026-05-22 11:45:15'),
(6, 1, 'Pickup', 'Demo Customer', '+96170123451', 'Byblos', 'Old Souk Entrance', 0, '2026-05-22 11:45:15'),
(7, 1, 'Workshop', 'Demo Customer', '+96170123452', 'Zahle', 'Industrial Zone', 0, '2026-05-22 11:45:15'),
(8, 1, 'Backup', 'Demo Customer', '+96170123453', 'Sidon', 'City Center Road', 0, '2026-05-22 11:45:15');

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
CREATE TABLE IF NOT EXISTS `admin` (
  `AdminID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `CreationDate` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`AdminID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=MyISAM AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`AdminID`, `Name`, `Email`, `Password`, `CreationDate`) VALUES
(1, 'Demo Admin', 'admin@bytestore.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '2026-05-22 11:45:15');

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

DROP TABLE IF EXISTS `cart`;
CREATE TABLE IF NOT EXISTS `cart` (
  `CartID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  PRIMARY KEY (`CartID`),
  UNIQUE KEY `CustomerID` (`CustomerID`)
) ENGINE=MyISAM AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `cart`
--

INSERT INTO `cart` (`CartID`, `CustomerID`) VALUES
(1, 1),
(2, 2);

-- --------------------------------------------------------

--
-- Table structure for table `cartitem`
--

DROP TABLE IF EXISTS `cartitem`;
CREATE TABLE IF NOT EXISTS `cartitem` (
  `CartItemID` int NOT NULL AUTO_INCREMENT,
  `CartID` int DEFAULT NULL,
  `ProductID` int DEFAULT NULL,
  `Quantity` int NOT NULL,
  PRIMARY KEY (`CartItemID`),
  UNIQUE KEY `unique_cart_product` (`CartID`,`ProductID`),
  KEY `ProductID` (`ProductID`)
) ENGINE=MyISAM AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `cartitem`
--

INSERT INTO `cartitem` (`CartItemID`, `CartID`, `ProductID`, `Quantity`) VALUES
(1, 1, 1, 1),
(2, 1, 2, 2),
(3, 1, 3, 3),
(4, 1, 4, 1),
(5, 1, 5, 2),
(6, 1, 6, 3),
(7, 1, 7, 1),
(8, 1, 8, 2),
(9, 1, 22, 1),
(10, 1, 19, 1);

-- --------------------------------------------------------

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
CREATE TABLE IF NOT EXISTS `category` (
  `CategoryID` int NOT NULL AUTO_INCREMENT,
  `CategoryName` varchar(100) NOT NULL,
  PRIMARY KEY (`CategoryID`),
  UNIQUE KEY `CategoryName` (`CategoryName`)
) ENGINE=MyISAM AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `category`
--

INSERT INTO `category` (`CategoryID`, `CategoryName`) VALUES
(1, 'Laptops'),
(2, 'Desktops'),
(3, 'Monitors'),
(4, 'Accessories'),
(5, 'Components'),
(6, 'Networking'),
(7, 'Printers'),
(8, 'Software'),
(9, 'Repeaters'),
(10, 'Routers'),
(11, 'Keyboards'),
(12, 'Mouses'),
(13, 'Storage');

-- --------------------------------------------------------

--
-- Table structure for table `customer`
--

DROP TABLE IF EXISTS `customer`;
CREATE TABLE IF NOT EXISTS `customer` (
  `CustomerID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `PhoneNumber` varchar(20) DEFAULT NULL,
  `City` varchar(100) DEFAULT NULL,
  `Address` text,
  `DateOfBirth` date DEFAULT NULL,
  `ProfileImage` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`CustomerID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=MyISAM AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `customer`
--

INSERT INTO `customer` (`CustomerID`, `Name`, `Email`, `Password`, `PhoneNumber`, `City`, `Address`, `DateOfBirth`, `ProfileImage`) VALUES
(1, 'abdallah', 'abdallah@bytestore.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '+96170123456', 'Beirut', 'Hamra Main Street, Beirut', '2001-05-15', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'),
(3, 'Maya Haddad', 'maya.haddad@example.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '70111222', 'Beirut', 'Hamra Street, Beirut', NULL, NULL),
(4, 'Karim Mansour', 'karim.mansour@example.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '71333444', 'Tripoli', 'Mina Road, Tripoli', NULL, NULL),
(5, 'Lina Saab', 'lina.saab@example.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '70555666', 'Sidon', 'Old Souk, Sidon', NULL, NULL),
(6, 'Omar Khoury', 'omar.khoury@example.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '70777888', 'Byblos', 'Port Road, Byblos', NULL, NULL),
(7, 'Nour Daher', 'nour.daher@example.com', '$2b$10$wqzhaAfTJ00lSVxivVVpGuT9y2YbwR/UCDQTg0xxE6amR648iyVgS', '70999000', 'Zahle', 'Main Boulevard, Zahle', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `orderdetail`
--

DROP TABLE IF EXISTS `orderdetail`;
CREATE TABLE IF NOT EXISTS `orderdetail` (
  `OrderDetailID` int NOT NULL AUTO_INCREMENT,
  `OrderID` int DEFAULT NULL,
  `ProductID` int DEFAULT NULL,
  `Quantity` int NOT NULL,
  `UnitPrice` decimal(10,2) NOT NULL,
  PRIMARY KEY (`OrderDetailID`),
  KEY `OrderID` (`OrderID`),
  KEY `ProductID` (`ProductID`)
) ENGINE=MyISAM AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `orderdetail`
--

INSERT INTO `orderdetail` (`OrderDetailID`, `OrderID`, `ProductID`, `Quantity`, `UnitPrice`) VALUES
(1, 1, 1, 1, 99.00),
(2, 2, 2, 2, 144.00),
(3, 3, 3, 1, 189.00),
(4, 4, 4, 2, 234.00),
(5, 5, 5, 1, 279.00),
(6, 6, 6, 2, 324.00),
(7, 7, 7, 1, 369.00),
(8, 8, 8, 2, 414.00),
(9, 9, 1, 1, 1099.00),
(10, 9, 5, 1, 169.00),
(11, 10, 3, 1, 1599.00),
(12, 10, 4, 2, 379.00),
(13, 11, 6, 2, 199.00),
(14, 11, 7, 1, 129.00),
(15, 12, 4, 1, 379.00),
(16, 12, 5, 1, 169.00),
(17, 13, 2, 1, 749.00),
(18, 13, 6, 1, 199.00),
(19, 14, 3, 1, 1599.00),
(20, 15, 7, 2, 129.00),
(21, 15, 6, 1, 199.00),
(22, 16, 4, 1, 379.00),
(23, 16, 5, 2, 169.00),
(24, 17, 1, 1, 1099.00),
(25, 17, 8, 1, 259.00);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
CREATE TABLE IF NOT EXISTS `orders` (
  `OrderID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  `OrderDate` datetime DEFAULT CURRENT_TIMESTAMP,
  `Status` varchar(50) DEFAULT NULL,
  `TotalAmount` decimal(10,2) DEFAULT NULL,
  `ShippingAddress` text,
  `PaymentMethod` varchar(50) DEFAULT NULL,
  `PaymentStatus` varchar(50) DEFAULT 'Pending',
  PRIMARY KEY (`OrderID`),
  KEY `CustomerID` (`CustomerID`)
) ENGINE=MyISAM AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`OrderID`, `CustomerID`, `OrderDate`, `Status`, `TotalAmount`, `ShippingAddress`, `PaymentMethod`, `PaymentStatus`) VALUES
(1, 1, '2026-05-22 11:45:15', 'Processing', 75.00, 'Hamra Street, Building 12, Beirut', 'Cash on delivery', 'Pending'),
(2, 1, '2026-05-22 11:45:15', 'Packed', 185.00, 'LIU Campus Residence, Beirut', 'Cash on delivery', 'Pending'),
(3, 1, '2026-05-22 11:45:15', 'Shipped', 295.00, 'Tech Park Block B, Sin El Fil', 'Cash on delivery', 'Pending'),
(4, 1, '2026-05-22 11:45:15', 'Delivered', 405.00, 'Maarad Street, Tripoli', 'Cash on delivery', 'Paid'),
(5, 1, '2026-05-22 11:45:15', 'Cash on delivery confirmed', 515.00, 'Sea Road, Jounieh', 'Cash on delivery', 'Pending'),
(6, 1, '2026-05-22 11:45:15', 'Delivered', 625.00, 'Old Souk Entrance, Byblos', 'Cash on delivery', 'Paid'),
(7, 1, '2026-05-22 11:45:15', 'Cancelled', 735.00, 'Industrial Zone, Zahle', 'Cash on delivery', 'Cancelled'),
(8, 1, '2026-05-22 11:45:15', 'Processing', 845.00, 'City Center Road, Sidon', 'Cash on delivery', 'Pending'),
(9, 3, '2026-01-14 10:20:00', 'Delivered', 1273.00, 'Maya Haddad\n70111222\nHamra Street, Beirut\nBeirut', 'Cash on delivery', 'Pending'),
(10, 4, '2026-02-03 15:40:00', 'Delivered', 2362.00, 'Karim Mansour\n71333444\nMina Road, Tripoli\nTripoli', 'Cash on delivery', 'Pending'),
(11, 5, '2026-02-21 12:10:00', 'Cash on delivery confirmed', 532.00, 'Lina Saab\n70555666\nOld Souk, Sidon\nSidon', 'Cash on delivery', 'Pending'),
(12, 6, '2026-03-09 09:35:00', 'Delivered', 553.00, 'Omar Khoury\n70777888\nPort Road, Byblos\nByblos', 'Cash on delivery', 'Pending'),
(13, 7, '2026-03-28 17:05:00', 'Processing', 953.00, 'Nour Daher\n70999000\nMain Boulevard, Zahle\nZahle', 'Cash on delivery', 'Pending'),
(14, 3, '2026-04-11 11:45:00', 'Delivered', 1604.00, 'Maya Haddad\n70111222\nHamra Street, Beirut\nBeirut', 'Cash on delivery', 'Pending'),
(15, 4, '2026-04-19 18:15:00', 'Cash on delivery confirmed', 462.00, 'Karim Mansour\n71333444\nMina Road, Tripoli\nTripoli', 'Cash on delivery', 'Pending'),
(16, 5, '2026-05-07 14:55:00', 'Delivered', 722.00, 'Lina Saab\n70555666\nOld Souk, Sidon\nSidon', 'Cash on delivery', 'Pending'),
(17, 6, '2026-05-15 16:25:00', 'Cash on delivery confirmed', 1363.00, 'Omar Khoury\n70777888\nPort Road, Byblos\nByblos', 'Cash on delivery', 'Pending');

-- --------------------------------------------------------

--
-- Table structure for table `product`
--

DROP TABLE IF EXISTS `product`;
CREATE TABLE IF NOT EXISTS `product` (
  `ProductID` int NOT NULL AUTO_INCREMENT,
  `SerialNumber` varchar(100) DEFAULT NULL,
  `Name` varchar(150) NOT NULL,
  `Brand` varchar(100) DEFAULT NULL,
  `Processor` varchar(100) DEFAULT NULL,
  `RAM` varchar(50) DEFAULT NULL,
  `Storage` varchar(50) DEFAULT NULL,
  `Image` varchar(255) DEFAULT NULL,
  `Description` text,
  `Details` text,
  `Price` decimal(10,2) NOT NULL,
  `StockQuantity` int DEFAULT '0',
  `CategoryID` int DEFAULT NULL,
  `AdminID` int DEFAULT NULL,
  PRIMARY KEY (`ProductID`),
  UNIQUE KEY `SerialNumber` (`SerialNumber`),
  KEY `CategoryID` (`CategoryID`),
  KEY `AdminID` (`AdminID`)
) ENGINE=MyISAM AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `product`
--

INSERT INTO `product` (`ProductID`, `SerialNumber`, `Name`, `Brand`, `Processor`, `RAM`, `Storage`, `Image`, `Description`, `Details`, `Price`, `StockQuantity`, `CategoryID`, `AdminID`) VALUES
(1, 'DEMO-LAP-001', 'Lenovo Legion Slim 5', 'Lenovo', 'Ryzen 7', '16GB', '1TB SSD', 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/24066/80055/ln2__45053.1714198211.png?c=2?imbypass=on4', 'Lenovo Legion Slim 5 demo product for database testing.', 'Seeded product with full management data for admin testing.', 1099.00, 12, 1, NULL),
(2, 'DEMO-LAP-002', 'ASUS Vivobook Pro', 'ASUS', 'Intel i5', '16GB', '512GB SSD', 'https://technomediatrade.com/wp-content/uploads/2026/05/white-pro-15-front.png', 'ASUS Vivobook Pro demo product for database testing.', 'Seeded product with full management data for admin testing.', 749.00, 16, 1, NULL),
(3, 'DEMO-PC-003', 'ByteStore Studio Tower', 'ByteStore', 'Ryzen 9', '32GB', '2TB SSD', 'https://thermaltake.azureedge.net/pub/media/wysiwyg/key3/img/Tower300_BEE/bg21_992.png', 'ByteStore Studio Tower demo product for database testing.', 'Seeded product with full management data for admin testing.', 1599.00, 4, 2, NULL),
(4, 'DEMO-MON-004', 'LG UltraGear 27', 'LG', NULL, NULL, NULL, 'https://www.dslr-zone.com/wp-content/uploads/2024/09/1-105.jpg', 'LG UltraGear 27 demo product for database testing.', 'Seeded product with full management data for admin testing.', 379.00, 20, 3, NULL),
(5, 'DEMO-ACC-005', 'Razer BlackWidow V4', 'Razer', NULL, NULL, NULL, 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/16289/66109/PRODUCT_IMAGE_12__85283.1695798107.png?c=2', 'Razer BlackWidow V4 demo product for database testing.', 'Seeded product with full management data for admin testing.', 169.00, 30, 4, NULL),
(6, 'DEMO-CMP-006', 'Samsung 990 Pro 2TB', 'Samsung', NULL, NULL, '2TB NVMe', 'https://pcandparts.com/wp-content/uploads/samsung-990-pro-ssd-1.jpg', 'Samsung 990 Pro 2TB demo product for database testing.', 'Seeded product with full management data for admin testing.', 199.00, 24, 5, NULL),
(7, 'DEMO-NET-007', 'TP-Link Archer AX73', 'TP-Link', NULL, NULL, NULL, 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/6441/38780/Archer_AX73US1.0_A_rgb_normal_1598425219977h__57130.1642599199.jpg?c=2?imbypass=on', 'TP-Link Archer AX73 demo product for database testing.', 'Seeded product with full management data for admin testing.', 129.00, 7, 6, NULL),
(8, 'DEMO-PRN-008', 'HP LaserJet Pro M404', 'HP', NULL, NULL, NULL, 'https://m.media-amazon.com/images/I/61n1Vw2BpkL.jpg', 'HP LaserJet Pro M404 demo product for database testing.', 'Seeded product with full management data for admin testing.', 259.00, 2, 7, NULL),
(9, 'ADD-LAP-001', 'Dell XPS 15 9530', 'Dell', 'Intel i7', '16GB', '1TB SSD', 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-15-9530/media-gallery/touch-black/notebook-xps-15-9530-t-black-gallery-4.psd?fmt=pjpg&pscan=auto&scl=1&wid=3482&hei=2067&qlt=100,1&resM', 'Premium laptop for business, design, coding, and everyday performance.', 'Slim aluminum laptop with strong display quality, fast SSD storage, and reliable productivity performance.', 1399.00, 8, 1, NULL),
(10, 'ADD-LAP-002', 'HP Victus 16 Gaming', 'HP', 'Intel i5', '16GB', '512GB SSD', 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/7191/41726/2WC-0001-02S11-V04__56668.1652454342.1280.1280__19037.1655537800.jpg?c=2?imbypass=on', 'Gaming laptop with strong cooling and smooth full HD performance.', 'Built for students and gamers who need a balanced laptop for games, classes, and work.', 899.00, 10, 1, NULL),
(11, 'ADD-LAP-003', 'Lenovo ThinkPad E14', 'Lenovo', 'Ryzen 5', '16GB', '512GB SSD', 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/53003/131552/Layer_1_19__09699.1762587659.png?c=2', 'Durable business laptop with comfortable keyboard and long battery life.', 'Reliable daily laptop for office users, students, and professional workflows.', 749.00, 13, 1, NULL),
(12, 'ADD-PRN-001', 'Canon PIXMA G3420', 'Canon', NULL, NULL, NULL, 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/11093/53543/pixma-g3420-frt-04_gallery_bc252724311948fdb39b941dd900bfee__98733.1676714682.jpg?c=2?imbypass=on', 'Wireless ink tank printer for home and office documents.', 'Economical print, scan, and copy printer with refillable ink tank support.', 229.00, 9, 7, NULL),
(13, 'ADD-PRN-002', 'Brother HL-L2350DW', 'Brother', NULL, NULL, NULL, 'https://m.media-amazon.com/images/I/71vFKBpKakL.jpg', 'Compact wireless monochrome laser printer.', 'Fast black-and-white printing for offices, students, and document-heavy workflows.', 189.00, 11, 7, NULL),
(14, 'ADD-RPT-001', 'TP-Link RE305 AC1200', 'TP-Link', NULL, NULL, NULL, 'https://pcandparts.com/wp-content/uploads/tplink-re300-universal-wifi-extender.jpg', 'Dual-band Wi-Fi range extender for larger home coverage.', 'Improves wireless coverage in weak signal areas with simple wall-plug setup.', 49.00, 20, 9, NULL),
(15, 'ADD-RTR-001', 'ASUS RT-AX58U WiFi 6 Router', 'ASUS', NULL, NULL, NULL, 'https://i.ebayimg.com/images/g/y20AAOSwAEJfyTbU/s-l400.jpg', 'Wi-Fi 6 router for fast home and office networking.', 'Modern router with strong coverage, low latency, and high-speed wireless connectivity.', 169.00, 7, 10, NULL),
(16, 'ADD-KBD-001', 'Logitech MX Mechanical', 'Logitech', NULL, NULL, NULL, 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/11277/54145/mx-mechanical-keyboard-top-view-graphite-us__96333.1677143687.png?c=2', 'Low-profile wireless mechanical keyboard.', 'Quiet tactile typing, multi-device pairing, and premium productivity design.', 159.00, 14, 11, NULL),
(17, 'ADD-KBD-002', 'Redragon K552 Kumara', 'Redragon', NULL, NULL, NULL, 'https://m.media-amazon.com/images/I/71kr3WAj1FL.jpg', 'Compact mechanical gaming keyboard.', 'Tenkeyless mechanical keyboard with strong build quality for gaming setups.', 55.00, 22, 11, NULL),
(18, 'ADD-MSE-001', 'Logitech MX Master 3S', 'Logitech', NULL, NULL, NULL, 'https://m.media-amazon.com/images/I/61ni3t1ryQL.jpg', 'Premium wireless productivity mouse.', 'Ergonomic mouse with precise sensor, quiet clicks, and advanced scrolling.', 99.00, 15, 12, NULL),
(19, 'ADD-MSE-002', 'Razer DeathAdder Essential', 'Razer', NULL, NULL, NULL, 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/7874/44047/mice1__47563.1643979645.1280.1280__49336.1660904709.jpg?c=2', 'Comfortable wired gaming mouse.', 'Reliable gaming mouse with ergonomic shape and accurate optical tracking.', 39.00, 25, 12, NULL),
(20, 'ADD-HDD-001', 'Seagate BarraCuda 2TB HDD', 'Seagate', NULL, NULL, '2TB HDD', 'https://cdn11.bigcommerce.com/s-sp9oc95xrw/images/stencil/1280x1280/products/5370/32201/81-ZDiZBt5L._AC_SL1500___52617.1626691451.jpg?c=2?imbypass=on', 'Large-capacity internal hard drive for files and backups.', 'Reliable 3.5 inch HDD storage for desktops, archives, projects, and media files.', 69.00, 18, 13, NULL),
(21, 'ADD-MON-001', 'Dell UltraSharp U2723QE', 'Dell', NULL, NULL, NULL, 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/peripherals/monitors/u-series/u2723qe/spi/ng/monitor-u2723qe-relsize-500-ng.psd?fmt=jpg&wid=500&hei=368', '27 inch 4K professional monitor.', 'Sharp color-focused display for productivity, design, coding, and office work.', 549.00, 6, 3, NULL),
(22, 'ADD-MON-002', 'AOC 24G2SP Gaming Monitor', 'AOC', NULL, NULL, NULL, 'https://cdn.sanity.io/images/hf5b3axp/production/063d6075285c40e7c0c6a30acdb4c7ab7705dd7e-3840x3840.png?w=1920&fit=max&auto=format', '24 inch high-refresh gaming monitor.', 'Fast 165Hz monitor for smooth competitive gaming and compact desk setups.', 199.00, 12, 3, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
CREATE TABLE IF NOT EXISTS `review` (
  `ReviewID` int NOT NULL AUTO_INCREMENT,
  `ProductID` int DEFAULT NULL,
  `CustomerID` int DEFAULT NULL,
  `Rating` int DEFAULT NULL,
  `Comment` text,
  `ReviewDate` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ReviewID`),
  KEY `ProductID` (`ProductID`),
  KEY `CustomerID` (`CustomerID`)
) ;

--
-- Dumping data for table `review`
--

INSERT INTO `review` (`ReviewID`, `ProductID`, `CustomerID`, `Rating`, `Comment`, `ReviewDate`) VALUES
(1, 1, 1, 1, 'Excellent performance and clean delivery.', '2026-05-22 11:45:15'),
(2, 2, 1, 2, 'Good value for the price.', '2026-05-22 11:45:15'),
(3, 3, 1, 3, 'Setup was easy and everything worked.', '2026-05-22 11:45:15'),
(4, 4, 1, 4, 'Fast device, packaging was solid.', '2026-05-22 11:45:15'),
(5, 5, 1, 5, 'Support helped me choose the right item.', '2026-05-22 11:45:15'),
(6, 6, 1, 1, 'Great upgrade for university work.', '2026-05-22 11:45:15'),
(7, 7, 1, 2, 'Quality is better than expected.', '2026-05-22 11:45:15'),
(8, 8, 1, 3, 'Would buy again from ByteStore.', '2026-05-22 11:45:15'),
(9, 1, 3, 5, 'Excellent laptop for university and gaming.', '2026-05-23 15:37:01'),
(10, 3, 4, 5, 'Very fast studio tower and quiet under load.', '2026-05-23 15:37:01'),
(11, 6, 5, 4, 'Great storage upgrade and easy to install.', '2026-05-23 15:37:01'),
(12, 4, 6, 5, 'Smooth monitor with sharp colors.', '2026-05-23 15:37:01'),
(13, 2, 7, 4, 'Strong performance for the price.', '2026-05-23 15:37:01'),
(14, 5, 3, 5, 'Comfortable keyboard for long work sessions.', '2026-05-23 15:37:01');

-- --------------------------------------------------------

--
-- Table structure for table `supportticket`
--

DROP TABLE IF EXISTS `supportticket`;
CREATE TABLE IF NOT EXISTS `supportticket` (
  `TicketID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  `Title` varchar(150) NOT NULL,
  `Category` varchar(80) NOT NULL,
  `Message` text NOT NULL,
  `Status` varchar(50) DEFAULT 'Open',
  `AdminResponse` text,
  `CreatedAt` datetime DEFAULT CURRENT_TIMESTAMP,
  `UpdatedAt` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`TicketID`),
  KEY `CustomerID` (`CustomerID`)
) ENGINE=MyISAM AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `supportticket`
--

INSERT INTO `supportticket` (`TicketID`, `CustomerID`, `Title`, `Category`, `Message`, `Status`, `AdminResponse`, `CreatedAt`, `UpdatedAt`) VALUES
(1, 1, 'Warranty request', 'Warranty', 'I need warranty details for my laptop.', 'Open', 'We are checking your warranty period.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(2, 1, 'Delivery timing', 'Delivery', 'Can I receive my order before Friday?', 'In progress', 'Delivery team has been notified.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(3, 1, 'Repair quote', 'Repair', 'Please quote a keyboard replacement.', 'Open', 'Please bring the device for inspection.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(4, 1, 'Order status', 'Order', 'I want an update on my latest order.', 'Resolved', 'Your order is out for delivery.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(5, 1, 'Product compatibility', 'Product question', 'Is this SSD compatible with my laptop?', 'Resolved', 'Yes, it supports NVMe M.2 drives.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(6, 1, 'Invoice copy', 'Order', 'Please send another copy of my invoice.', 'Closed', 'Invoice was sent to your email.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(7, 1, 'Monitor issue', 'Repair', 'The monitor flickers after startup.', 'In progress', 'Try another cable while we schedule service.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(8, 1, 'Accessory return', 'Order', 'I want to return an unopened keyboard.', 'Open', 'Return request received.', '2026-05-22 11:45:15', '2026-05-22 11:45:15'),
(9, 3, 'Laptop warranty question', 'Warranty', 'Can I extend the warranty for my laptop?', 'Open', '', '2026-05-23 15:37:01', '2026-05-23 15:37:01'),
(10, 4, 'Desktop delivery timing', 'Delivery', 'Please confirm delivery time for my desktop order.', 'Resolved', 'Delivery confirmed for tomorrow afternoon.', '2026-05-23 15:37:01', '2026-05-23 15:37:01'),
(11, 5, 'SSD installation support', 'Product question', 'I need help installing the NVMe drive.', 'In progress', 'Our technician will contact you with installation steps.', '2026-05-23 15:37:01', '2026-05-23 15:37:01'),
(12, 6, 'Monitor repair request', 'Repair', 'The monitor stand arrived scratched.', 'Open', '', '2026-05-23 15:37:01', '2026-05-23 15:37:01'),
(13, 7, 'Order confirmation', 'Order', 'Please confirm my cash on delivery order.', 'Closed', 'Your order is confirmed.', '2026-05-23 15:37:01', '2026-05-23 15:37:01');

-- --------------------------------------------------------

--
-- Table structure for table `wishlist`
--

DROP TABLE IF EXISTS `wishlist`;
CREATE TABLE IF NOT EXISTS `wishlist` (
  `WishlistID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  `ProductID` int DEFAULT NULL,
  `CreatedAt` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`WishlistID`),
  UNIQUE KEY `unique_customer_product_wishlist` (`CustomerID`,`ProductID`),
  KEY `ProductID` (`ProductID`)
) ENGINE=MyISAM AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 ;

--
-- Dumping data for table `wishlist`
--

INSERT INTO `wishlist` (`WishlistID`, `CustomerID`, `ProductID`, `CreatedAt`) VALUES
(1, 1, 1, '2026-05-22 11:45:15'),
(17, 1, 20, '2026-05-23 20:26:48'),
(18, 1, 19, '2026-05-23 20:26:49'),
(19, 1, 21, '2026-05-23 20:26:49'),
(9, 3, 4, '2026-05-23 15:37:01'),
(10, 3, 6, '2026-05-23 15:37:01'),
(11, 4, 1, '2026-05-23 15:37:01'),
(12, 5, 3, '2026-05-23 15:37:01'),
(13, 6, 7, '2026-05-23 15:37:01'),
(14, 7, 4, '2026-05-23 15:37:01'),
(15, 7, 5, '2026-05-23 15:37:01');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
