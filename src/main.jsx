import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, useOutletContext } from 'react-router'
import App, { Home } from './App.jsx'
import { ArticlePage, CoursePage, CoursesPage, FaqPage, JournalPage, NotFoundPage } from './pages.jsx'
import './styles.css'
import './pages.css'

function HomeRoute() {
  const { open } = useOutletContext()
  return <Home open={open} />
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <HomeRoute /> },
      { path: 'courses', element: <CoursesPage /> },
      { path: 'courses/:id', element: <CoursePage /> },
      { path: 'journal', element: <JournalPage /> },
      { path: 'journal/:id', element: <ArticlePage /> },
      { path: 'faq', element: <FaqPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
