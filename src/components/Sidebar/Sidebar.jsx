import "./Sidebar.css";
import { NavLink } from "react-router-dom";
import { useState } from "react";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Hamburger Button - Only visible on mobile when sidebar is closed */}
      {!isOpen && (
        <button
          className="hamburger-btn"
          onClick={toggleSidebar}
          aria-label="Toggle menu"
        >
          <div className="hamburger-icon">
            <span className="bar bar-top"></span>
            <span className="bar bar-middle"></span>
            <span className="bar bar-bottom"></span>
          </div>
        </button>
      )}

      {/* Overlay - Only visible on mobile when sidebar is open */}
      <div
        className={isOpen ? "sidebar-overlay active" : "sidebar-overlay"}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <div className={isOpen ? "sidebar sidebar-open" : "sidebar"}>
        {/* Content Section */}
        <div className="sidebar-section">
          <h3 className="section-title">ADMIN</h3>
          <div className="sidebar-options">
            <NavLink to="/addcategory" className="sidebar-option" onClick={closeSidebar}>
              <p>Create Chores Category</p>
            </NavLink>
            <NavLink to="/addservice" className="sidebar-option" onClick={closeSidebar}>
              <p>Create Chores</p>
            </NavLink>
            <NavLink to="/getcategory" className="sidebar-option" onClick={closeSidebar}>
              <p>Get All Chores Category</p>
            </NavLink>
            <NavLink to="/getallservices" className="sidebar-option" onClick={closeSidebar}>
              <p>Get All Chores</p>
            </NavLink>
           
            <NavLink to="/adminbookings" className="sidebar-option" onClick={closeSidebar}>
              <p>Bookings</p>
            </NavLink>
            <NavLink to="/addposts" className="sidebar-option" onClick={closeSidebar}>
              <p>Add Chores Posts</p>
            </NavLink>
            <NavLink to="/choresposts" className="sidebar-option" onClick={closeSidebar}>
              <p>Get Chores Posts</p>
            </NavLink>
          </div>
        </div>

        {/* Financial Section */}
         <div className="sidebar-section">
          <h3 className="section-title">FINANCIALS</h3>
          <div className="sidebar-options">
            <NavLink to="/manual-refund" className="sidebar-option" onClick={closeSidebar}>
              <p>Manual Refunds</p>
            </NavLink>
            <NavLink to="/manual-payouts" className="sidebar-option" onClick={closeSidebar}>
              <p>Manual Payouts</p>
            </NavLink>
            <NavLink to="/payouts-history" className="sidebar-option" onClick={closeSidebar}>
              <p>Payouts History</p>
            </NavLink>
             <NavLink to="/earnings" className="sidebar-option" onClick={closeSidebar}>
              <p>Admin & Providers Earnings</p>
            </NavLink>
             <NavLink to="/reviews" className="sidebar-option" onClick={closeSidebar}>
              <p>Customer Reviews</p>
            </NavLink>
          </div>
        </div>

      {/* Communication Section */}
        <div className="sidebar-section">
          <h3 className="section-title">Communication</h3>
          <div className="sidebar-options">
            <NavLink to="/chat" className="sidebar-option" onClick={closeSidebar}>
              <p>Chat With Chores Helpers</p>
            </NavLink>
          </div>
        </div>

        {/* Request Section */}
        <div className="sidebar-section">
          <h3 className="section-title">Request</h3>
          <div className="sidebar-options">
            <NavLink to="/approveproviders" className="sidebar-option" onClick={closeSidebar}>
              <p>Chores Helper Request</p>
            </NavLink>
          </div>
        </div>

        {/* People Section */}
        <div className="sidebar-section">
          <h3 className="section-title">People</h3>
          <div className="sidebar-options">
            <NavLink to="/allproviders" className="sidebar-option" onClick={closeSidebar}>
              <p>Chores Helper</p>
            </NavLink>
            <NavLink to="/users" className="sidebar-option" onClick={closeSidebar}>
              <p>Customers</p>
            </NavLink>
          </div>
        </div>

        
      </div>
    </>
  );
};

export default Sidebar;
