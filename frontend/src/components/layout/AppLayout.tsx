import { Layout } from "antd";
import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";

const { Content } = Layout;

// Provides the common layout shared by all application pages.
function AppLayout() {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <AppHeader />

      <Layout>
        <AppSidebar />

        <Content style={{ padding: 24, background: "#f5f5f5" }}>
          {/* React Router renders the selected child page here. */}
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default AppLayout;
