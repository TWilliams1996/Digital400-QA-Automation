const URLS = {
  LOGIN: '/web/index.php/auth/login',
  DASHBOARD: '/web/index.php/dashboard/index',
  ADMIN: '/web/index.php/admin/viewSystemUsers',
  PIM: '/web/index.php/pim/viewEmployeeList',
  PIM_ADD: '/web/index.php/pim/addEmployee',
};

const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 30000,
  EXTRA_LONG: 60000,
};

module.exports = { URLS, TIMEOUTS };
