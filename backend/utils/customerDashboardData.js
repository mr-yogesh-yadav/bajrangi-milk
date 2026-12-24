const Customer = require("../models/Customer");
const getSummary = require("./customerSummary");

async function getCustomerDashboardData(customerId) {
  const customer = await Customer.findById(customerId)
    .select("name phone address cowPrice buffaloPrice")
    .lean();

  if (!customer) {
    return null;
  }

  const summary = await getSummary(customer._id);

  return {
    customer,
    ...summary,
  };
}

module.exports = getCustomerDashboardData;