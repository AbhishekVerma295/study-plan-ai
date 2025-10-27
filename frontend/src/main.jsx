import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import SubjectsPage from './pages/SubjectsPage.jsx'
import SchedulePage from './pages/SchedulePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import './index.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'subjects', element: <SubjectsPage /> },
      { path: 'schedule', element: <SchedulePage /> },
      { path: 'login', element: <LoginPage /> },
    ],
  },
])

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
)
