
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Shared/LandingPage'

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
      </Routes>
    </div>
  )
}

export default App
