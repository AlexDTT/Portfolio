import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Experience from './pages/Experience.jsx'
import Projects from './pages/Projects.jsx'
import Project from './pages/Project.jsx'
import Writeups from './pages/Writeups.jsx'
import Blog from './pages/Blog.jsx'

// Split out so the Markdown renderer only loads when a series is opened.
const WriteupSeries = lazy(() => import('./pages/WriteupSeries.jsx'))
const Post = lazy(() => import('./pages/Post.jsx'))

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<Project />} />
          <Route path="/writeups" element={<Writeups />} />
          <Route
            path="/writeups/:seriesId"
            element={
              <Suspense fallback={null}>
                <WriteupSeries />
              </Suspense>
            }
          />
          <Route path="/blog" element={<Blog />} />
          <Route
            path="/blog/:slug"
            element={
              <Suspense fallback={null}>
                <Post />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
