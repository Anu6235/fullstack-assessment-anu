import { useState } from 'react'
import './App.css'
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './app/store';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Products from './pages/Products';
import Orders from './pages/Orders';
import RoleProvider from './context/RoleContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     <Provider store={store}>
      <RoleProvider>
        <BrowserRouter>
          <div className="layout">
            <aside className="sidebar">
              <h1>ERP Dashboard</h1>
              <nav>
                <NavLink to="/product" end>Products</NavLink>
                <NavLink to="/orders">Orders</NavLink>
              </nav>
            </aside>
            <main className="content">
               <Routes>
  <Route index element={<Login />} />
  <Route
    path="product"
    element={
      <ProtectedRoute>
        <Products />
      </ProtectedRoute>
    }
  />
  <Route
    path="orders"
    element={
      <ProtectedRoute>
        <Orders />
      </ProtectedRoute>
    }
  />
</Routes>
            </main>
          </div>
        </BrowserRouter>
      </RoleProvider>
    </Provider>
    </>
  )
}

export default App
