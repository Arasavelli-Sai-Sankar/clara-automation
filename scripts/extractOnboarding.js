function applyOnboarding(oldMemo, transcript) {
  const updated = JSON.parse(JSON.stringify(oldMemo));
  updated.version = "v2";

  const changes = [];
  const text = transcript.toLowerCase();

  // --- BUSINESS HOURS UPDATE ---
  const timeMatch = text.match(
    /(\d{1,2}\s?(?:am|pm))\s?(to|-)\s?(\d{1,2}\s?(?:am|pm))/i
  );

  if (timeMatch) {
    if (
      oldMemo.business_hours.start !== timeMatch[1] ||
      oldMemo.business_hours.end !== timeMatch[3]
    ) {
      changes.push(
        `Business hours changed from ${oldMemo.business_hours.start}-${oldMemo.business_hours.end} to ${timeMatch[1]}-${timeMatch[3]}`
      );
    }

    updated.business_hours.start = timeMatch[1];
    updated.business_hours.end = timeMatch[3];
  }

  // --- TIMEOUT UPDATE ---
  const timeoutMatch = text.match(/(\d+)\s?(seconds|secs|second)/i);

  if (timeoutMatch) {
    const newTimeout = parseInt(timeoutMatch[1]);

    if (oldMemo.call_transfer_rules.timeout_seconds !== newTimeout) {
      changes.push(
        `Transfer timeout changed from ${oldMemo.call_transfer_rules.timeout_seconds} to ${newTimeout} seconds`
      );
    }

    updated.call_transfer_rules.timeout_seconds = newTimeout;
  }

  // --- AFTER HOURS ROUTING ---
  if (text.includes("after hours")) {
    if (!oldMemo.emergency_routing_rules.after_hours) {
      changes.push("Added after-hours emergency routing rule");
    }

    updated.emergency_routing_rules.after_hours =
      "Defined during onboarding";
  }

  // --- INTEGRATION CONSTRAINTS ---
  if (text.includes("never create") || text.includes("do not create")) {
    updated.integration_constraints.push(
      "Restriction defined during onboarding"
    );
    changes.push("Added integration constraint");
  }

  if (changes.length === 0) {
    changes.push("No significant updates detected in onboarding call.");
  }

  return { updated, changes };
}

module.exports = applyOnboarding;