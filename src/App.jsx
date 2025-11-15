import Navbar from "./components/Navbar/Navbar.jsx";
import Sidebar from "./components/Sidebar/Sidebar";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AddCategory from "./Pages/AddCategory/Add";
import AddService from "./Pages/AddService/Service";
import GetCat from './Pages/GetCategory/getCategory'
import GetAllServices from './Pages/GetAllServices/GetAllservice'
import Approveservice from './Pages/ApproveService/Approveservice'
import Allproviders from './Pages/Allproviders/Allproviders'
import AdminBookingsTable from "./Pages/BookingHistory/BookingHistory";
import UserTable from "./Pages/Users/UsersTable";
import Providers from "./Pages/Allproviders/Allproviders"
import ChoresPosts from "./Pages/ChoresPosts/Choresposts"
import AddChorePosts from "./Pages/AddChorePosts/AddChorePost"
import AdminChats from "./Pages/AdminChat.js/AdminChat";
import Earnings from "./Pages/Earnings/Earnings.jsx"
import baseUrl from "../server.js";
import ManualRefund from "./Pages/ManualRefund/ManualRefund.jsx";
import ManualPayout from "./Pages/ManualPayouts/ManualPayouts.jsx";
import PayoutHistory from "./Pages/PayoutHistory/PayoutHistory.jsx";
import Reviews from "./Pages/Reviews/Reviews.jsx";


const App = () => {
  const url = baseUrl;

  return (
    <div>
      <ToastContainer position="top-center" autoClose={2000}/>
      <Navbar />
      <hr />
      <div className="app-content">
        <Sidebar />
        <Routes>
          <Route path="/addcategory" element={<AddCategory url={url} />} />
          <Route path="/addservice" element={<AddService url={url} />} />
          <Route path="/getcategory" element={<GetCat url={url} />} />
          <Route path="/getallservices" element={<GetAllServices url={url} />} />
          <Route path="/approveproviders" element={<Approveservice url={url} />} />
          <Route path="/allproviders" element={<Allproviders url={url} />} />
          <Route path="/adminbookings" element={<AdminBookingsTable url={url} />} />
          <Route path="/users" element={<UserTable url={url}/>} />
          <Route path="/providers" element={<Providers url={url}/>} />
          <Route path="/choresposts" element={<ChoresPosts url={url} />} />
          <Route path="/addposts" element={<AddChorePosts url={url} />} />
          <Route path="/chat" element={<AdminChats url={url}/>} />
          <Route path="/earnings" element={<Earnings url={url} />} />
          <Route path="/manual-refund" element={<ManualRefund url={url}/>} />
          <Route path="/manual-payouts" element={<ManualPayout url={url} />} />
          <Route path="/payouts-history" element={<PayoutHistory url={url} />} />
          <Route path="/reviews" element={<Reviews url={url} />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
