
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Shared/LandingPage'
import Properties from './pages/Shared/Properties'
import PropertyDetails from './pages/Shared/PropertyDetails'
import Register from './pages/Auth/Register'
import VerifyEmail from './pages/Auth/VerifyEmail'

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path='/register' element={<Register />} />
        <Route path='/verify-email' element={<VerifyEmail />} />
        <Route path='/properties' element={<Properties />} />
        <Route path='/property/:id' element={<PropertyDetails />} />
      </Routes>
    </div>
  )
}

export default App
