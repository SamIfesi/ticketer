import api from './api';

const DevService = {
  async getOverview() {
    const response = await api.get('/dev/overview', { skipLoader: true });
    return response.data.data; // {users, bookings, events, table_counts, server_time, php_version, environment}
  },
};

export default DevService;
