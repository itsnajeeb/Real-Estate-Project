
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Shared/LandingPage'
import Properties from './pages/Shared/Properties'
import PropertyDetails from './pages/Shared/PropertyDetails'
import Register from './pages/Auth/Register'
import VerifyEmail from './pages/Auth/VerifyEmail'
import Login from './pages/Auth/Login'
import ForgotPassword from './pages/Auth/ForgotPassword'
import ResetPassword from './pages/Auth/ResetPassword'
import Profile from './pages/Shared/Profile'
import AdminDashboard from './pages/admin/adminDashboard'
import AdminLayout from './components/AdminLayout'

const App = () => {
  return (
    <div>
      <Routes>
        <Route path='/register' element={<Register />} />
        <Route path='/login' element={<Login />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />
        <Route path='/verify-email' element={<VerifyEmail />} />
        <Route path='/reset-password/:token' element={<ResetPassword />} />

        <Route path="/" element={<LandingPage />} />
        <Route path='/properties' element={<Properties />} />
        <Route path='/property/:id' element={<PropertyDetails />} />

        <Route path='/profile' element={<Profile />} />

        <Route element={<AdminLayout />}>
          <Route path='/admin-dashboard' element={<AdminDashboard />} />
        </Route>


      </Routes>
    </div>
  )
}

export default App
