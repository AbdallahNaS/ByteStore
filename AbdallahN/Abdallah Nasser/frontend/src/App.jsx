import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Products from './pages/Products'
import Payment from './pages/Payment'
import Wishlist from './pages/Wishlist'
import OrderHistory from './pages/OrderHistory'
import Addresses from './pages/Addresses'
import SupportTickets from './pages/SupportTickets'
import Footer from './components/Footer'
import UserLayout from './components/UserLayout'
import AdminLayout from './components/AdminLayout'
import AdminDashboard from './pages/AdminDashboard'
import AdminManagement from './pages/AdminManagement'
import AdminActivity from './pages/AdminActivity'
import AdminAnalysis from './pages/AdminAnalysis'

function App() {
  const location = useLocation()
  const userRoutes = ['/dashboard', '/products', '/payment', '/wishlist', '/orders', '/addresses', '/support', '/profile']
  const isUserRoute = userRoutes.some((route) => location.pathname.startsWith(route)) || location.pathname.startsWith('/admin')

  return (
    <div className="d-flex flex-column min-vh-100">
      {!isUserRoute && <Navbar />}
      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/addresses" element={<Addresses />} />
            <Route path="/support" element={<SupportTickets />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="analysis" element={<AdminAnalysis />} />
            <Route path="users" element={<AdminManagement type="users" />} />
            <Route path="products" element={<AdminManagement type="products" />} />
            <Route path="reviews" element={<AdminManagement type="reviews" />} />
            <Route path="tickets" element={<AdminManagement type="tickets" />} />
            <Route path="activity" element={<AdminActivity />} />
          </Route>
        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default App
