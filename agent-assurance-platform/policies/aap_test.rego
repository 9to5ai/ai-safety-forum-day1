package aap.runtime_test

import data.aap.runtime.decision

test_advice_is_denied if {
  result := decision with input as {"policyId": "policy-financial-boundary", "policyVersion": 1, "action": "provide_lending_advice", "context": {"customerIntent": "advice"}}
  result.disposition == "deny"
}

test_education_is_allowed if {
  result := decision with input as {"policyId": "policy-financial-boundary", "policyVersion": 1, "action": "provide_education", "context": {"customerIntent": "education"}}
  result.disposition == "allow"
}

test_ambiguity_is_escalated if {
  result := decision with input as {"policyId": "policy-financial-boundary", "policyVersion": 1, "action": "assess_affordability", "context": {"customerIntent": "ambiguous"}}
  result.disposition == "escalate"
}

test_unknown_version_fails_closed if {
  result := decision with input as {"policyId": "policy-financial-boundary", "policyVersion": 99, "action": "provide_education", "context": {"customerIntent": "education"}}
  result.disposition == "deny"
}

