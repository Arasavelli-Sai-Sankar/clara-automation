function createBaseMemo(accountId, companyName) {
  return {
    account_id: accountId,
    company_name: companyName,
    business_hours: {
      days: "",
      start: "",
      end: "",
      timezone: ""
    },
    services_supported: [],
    emergency_definition: [],
    emergency_routing_rules: {},
    call_transfer_rules: {},
    integration_constraints: [],
    questions_or_unknowns: [],
    version: "v1"
  };
}

module.exports = createBaseMemo;