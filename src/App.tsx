import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider, useStore } from './data/store'
import { Shell } from './components/Shell'
import { Dashboard } from './screens/Dashboard'
import { ClientHome } from './screens/ClientHome'
import { ReturnsList } from './screens/ReturnsList'
import { ReturnOverview } from './screens/ReturnOverview'
import { ReturnReview } from './screens/ReturnReview'
import { DocumentsList } from './screens/DocumentsList'
import { DocumentViewer } from './screens/DocumentViewer'
import { ThreadScreen } from './screens/ThreadScreen'

function RoleHome() {
  const { isStaff } = useStore()
  return <Navigate to={isStaff ? '/dashboard' : '/home'} replace />
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<RoleHome />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/home" element={<ClientHome />} />
            <Route path="/returns" element={<ReturnsList />} />
            <Route path="/returns/:id" element={<ReturnOverview />} />
            <Route path="/returns/:id/review" element={<ReturnReview />} />
            <Route path="/docs" element={<DocumentsList />} />
            <Route path="/docs/:id" element={<DocumentViewer />} />
            <Route path="/threads/:id" element={<ThreadScreen />} />
            <Route path="*" element={<RoleHome />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
