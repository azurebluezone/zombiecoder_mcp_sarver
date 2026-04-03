import { checkOutputGuardrails } from '../plugins/guardrails';
import { formatSourceAttribution } from '../utils/scoring';

export function postCheckOutput(params: {
  text: string;
  includeSources: boolean;
  sources: string[];
}): {
  text: string;
  filtered: boolean;
  filter_reason?: string;
  source_attribution?: string;
} {
  const { text, includeSources, sources } = params;

  const outputCheck = checkOutputGuardrails(text);

  const result: any = {
    text: outputCheck.passed ? text : '[Content filtered by guardrails]',
    filtered: !outputCheck.passed,
  };

  if (!outputCheck.passed) {
    result.filter_reason = outputCheck.reason;
  }

  if (includeSources) {
    result.source_attribution = formatSourceAttribution(sources);
  }

  return result;
}
