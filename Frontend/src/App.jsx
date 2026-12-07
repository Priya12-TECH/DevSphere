import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import { useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { setUserData } from './redux/userSlice'
import { me } from './features/me'
import ProjectPage from './pages/ProjectPage'

const App = () => {
  const dispatch = useDispatch()
  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await me()
        dispatch(setUserData(data))
      } catch (err) {
        dispatch(setUserData(null))
      }
    }
    fetch()
  }, [dispatch])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/project/:id" element={<ProjectPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
