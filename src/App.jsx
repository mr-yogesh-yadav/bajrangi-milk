
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./Component/Navbar";
import Hero from "./Component/Hero";
import About from "./Component/About";
import OurStory from "./Component/OurStory";
import Delivery from "./Component/Delivery";
import Order from "./Component/Order";
import Footer from "./Component/Footer";
import FloatingContact from "./Component/FloatingContact";

import AdminLogin from "./Admin/AdminLogin";
import AdminDashboard from "./Admin/AdminDashboard";

import CustomerLogin from "./Customer/CustomerLogin";
import CustomerDashboard from "./Customer/CustomerDashboard";
function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <OurStory />
        <Delivery />
        <Order />
      </main>
      <Footer />
      <FloatingContact />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/customer-login" element={<CustomerLogin />} />
        <Route
  path="/customer/dashboard"
  element={<CustomerDashboard />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
