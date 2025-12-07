import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import TopBanner from './components/layout/TopBanner';
import ScrollToTop from './components/common/ScrollToTop';
import Home from './pages/Home';
import AllProducts from './pages/AllProducts';
import Categories from './pages/Categories';
import SubCategoryPage from './pages/SubCategoryPage';
import MainCategoryPage from './pages/MainCategoryPage';
import BestSellers from './pages/BestSellers';
import NewArrivals from './pages/NewArrivals';
import ProductDetail from './pages/ProductDetail';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Contact from './pages/Contact';
import About from './pages/About';
import FAQs from './pages/FAQs';
import RefundPolicy from './pages/RefundPolicy';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ShippingPolicy from './pages/ShippingPolicy';
import TermsOfService from './pages/TermsOfService';
import OrderProcess from './pages/OrderProcess';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminContacts from './pages/AdminContacts';
import AdminMainCategories from './pages/AdminMainCategories';
import AdminSubCategories from './pages/AdminSubCategories';
import AdminProducts from './pages/AdminProducts';
import AdminBlogs from './pages/AdminBlogs';
import AdminSettings from './pages/AdminSettings';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen">
        <Routes>
          {/* Admin Routes (without Navbar/Footer) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/main-categories" element={<AdminMainCategories />} />
          <Route path="/admin/sub-categories" element={<AdminSubCategories />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/blogs" element={<AdminBlogs />} />
          <Route path="/admin/messages" element={<AdminContacts />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          
          {/* Public Routes (with Navbar/Footer) */}
          <Route path="/" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <Home />
              </main>
              <Footer />
            </>
          } />
          <Route path="/products" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <AllProducts />
              </main>
              <Footer />
            </>
          } />
          <Route path="/best-sellers" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <BestSellers />
              </main>
              <Footer />
            </>
          } />
          <Route path="/new-arrivals" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <NewArrivals />
              </main>
              <Footer />
            </>
          } />
          <Route path="/categories" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <Categories />
              </main>
              <Footer />
            </>
          } />
          <Route path="/main-category/:slug" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <MainCategoryPage />
              </main>
              <Footer />
            </>
          } />
          <Route path="/sub-category/:slug" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <SubCategoryPage />
              </main>
              <Footer />
            </>
          } />
          <Route path="/product/:slug" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <ProductDetail />
              </main>
              <Footer />
            </>
          } />
          <Route path="/blog" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <Blog />
              </main>
              <Footer />
            </>
          } />
          <Route path="/blog/:slug" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <BlogPost />
              </main>
              <Footer />
            </>
          } />
          <Route path="/contact" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <Contact />
              </main>
              <Footer />
            </>
          } />
          <Route path="/about" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <About />
              </main>
              <Footer />
            </>
          } />
          <Route path="/faqs" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <FAQs />
              </main>
              <Footer />
            </>
          } />
          <Route path="/refund-policy" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <RefundPolicy />
              </main>
              <Footer />
            </>
          } />
          <Route path="/privacy-policy" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <PrivacyPolicy />
              </main>
              <Footer />
            </>
          } />
          <Route path="/shipping-policy" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <ShippingPolicy />
              </main>
              <Footer />
            </>
          } />
          <Route path="/terms-of-service" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <TermsOfService />
              </main>
              <Footer />
            </>
          } />
          <Route path="/order-process" element={
            <>
              <TopBanner />
              <Navbar />
              <main className="flex-grow">
                <OrderProcess />
              </main>
              <Footer />
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

