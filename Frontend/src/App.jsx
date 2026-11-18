
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Shared/LandingPage'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
    </Routes>
  )
}

export default App
