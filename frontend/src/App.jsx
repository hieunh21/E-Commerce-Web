import AdminUserPage from './pages/AdminUserPage/AdminUserPage';

function App() {
  return (
    <div>
      <Router>
        <Routes>
          {/* Existing routes */}
          
          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute isAdmin>
              <AdminPage />
            </ProtectedRoute>
          } />
          <Route path="/admin/products" element={
            <ProtectedRoute isAdmin>
              <AdminProductPage />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute isAdmin>
              <AdminUserPage />
            </ProtectedRoute>
          } />
          
          {/* Other routes */}
        </Routes>
      </Router>
    </div>
  );
}

export default App; 