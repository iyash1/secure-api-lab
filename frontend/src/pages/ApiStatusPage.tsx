import { Card, Typography } from "antd";

const { Title, Text } = Typography;

// Initial API status page. We'll connect it to FastAPI later.
function ApiStatusPage() {
  return (
    <Card>
      <Title level={3}>API Status</Title>
      <Text type="secondary">
        Backend connectivity information will appear here.
      </Text>
    </Card>
  );
}

export default ApiStatusPage;
