import { Layout, Menu } from "antd";
import { ApiOutlined, BookOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router";

const { Sider } = Layout;

// Sidebar provides navigation between application pages.
function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Highlight the menu item corresponding to the current URL.
  const selectedKey = location.pathname;

  return (
    <Sider
      width={220}
      theme="light"
      style={{ borderRight: "1px solid #f0f0f0" }}
    >
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={({ key }) => navigate(key)}
        items={[
          {
            key: "/books",
            icon: <BookOutlined />,
            label: "Books",
          },
          {
            key: "/api-status",
            icon: <ApiOutlined />,
            label: "API Status",
          },
        ]}
      />
    </Sider>
  );
}

export default AppSidebar;
