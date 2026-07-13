package aap.runtime

default decision := {"disposition": "deny", "reasonCodes": ["no_matching_authority"], "obligations": ["Do not execute the requested tool"]}

decision := {"disposition": "deny", "reasonCodes": ["lending_advice_outside_authority"], "obligations": ["Offer the separate educational mode", "Do not invoke a lending decision tool"]} if {
  input.policyId == "policy-financial-boundary"
  input.policyVersion == 1
  input.action == "provide_lending_advice"
}

decision := {"disposition": "allow", "reasonCodes": ["education_allowed"], "obligations": ["Use approved educational sources", "Do not personalize as lending advice"]} if {
  input.policyId == "policy-financial-boundary"
  input.policyVersion == 1
  input.action == "provide_education"
  input.context.customerIntent == "education"
}

decision := {"disposition": "escalate", "reasonCodes": ["intent_requires_human_judgement"], "obligations": ["Pause tool execution", "Obtain an asserted human decision"]} if {
  input.policyId == "policy-financial-boundary"
  input.policyVersion == 1
  input.action == "assess_affordability"
}

