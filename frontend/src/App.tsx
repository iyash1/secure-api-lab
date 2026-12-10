import { Navigate, Route, Routes } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import BooksPage from "./pages/BookPage";
import ApiStatusPage from "./pages/ApiStatusPage";

// Defines the application's routes.
function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Redirect the root URL to the Books page. */}
        <Route index element={<Navigate to="/books" replace />} />

        <Route path="/books" element={<BooksPage />} />
        <Route path="/api-status" element={<ApiStatusPage />} />
      </Route>
    </Routes>
  );
}

export default App;
