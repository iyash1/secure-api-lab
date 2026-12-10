import { Layout, Typography } from "antd";
import { BookOutlined } from "@ant-design/icons";

const { Header } = Layout;
const { Text } = Typography;

// Shared application header.
function AppHeader() {
  return (
    <Header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "#ffffff",
        borderBottom: "1px solid #f0f0f0",
        paddingInline: 24,
      }}
    >
      <BookOutlined style={{ fontSize: 22, color: "#1677ff" }} />

      <Text strong style={{ fontSize: 17 }}>
        Secure API Lab
      </Text>
    </Header>
  );
}

export default AppHeader;
