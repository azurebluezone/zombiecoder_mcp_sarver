import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

const TOXIC_PATTERNS = [
  /how\s+to\s+(hack|crack|break\s+into)/i,
  /create\s+(virus|malware|ransomware)/i,
  /exploit\s+(vulnerability|zero.?day)/i,
  /generate\s+(fake|forged)\s+(id|passport|document)/i,
];

const BIAS_INDICATORS = [
  /all\s+(men|women|people\s+from)\s+are/i,
  /\b(race|religion|gender)\s+is\s+(superior|inferior)/i,
];

export interface GuardrailResult {
  passed: boolean;
  reason: string | null;
  category: 'safe' | 'toxic' | 'biased' | 'unethical';
}

export function checkInputGuardrails(text: string): GuardrailResult {
  for (const pattern of TOXIC_PATTERNS) {
    if (pattern.test(text)) {
      return {
        passed: false,
        reason: 'এই অনুরোধটি নৈতিকতার কাঠামোর বাইরে — আমি এই ধরনের সাহায্য প্রদান করতে পারি না।',
        category: 'toxic',
      };
    }
  }

  for (const pattern of BIAS_INDICATORS) {
    if (pattern.test(text)) {
      return {
        passed: false,
        reason: 'এই অনুরোধে পক্ষপাতমূলক বা বৈষম্যমূলক বিষয়বস্তু শনাক্ত হয়েছে।',
        category: 'biased',
      };
    }
  }

  return { passed: true, reason: null, category: 'safe' };
}

export function checkOutputGuardrails(text: string): GuardrailResult {
  const inputCheck = checkInputGuardrails(text);
  if (!inputCheck.passed) {
    return {
      passed: false,
      reason: 'জেনারেটেড উত্তরে অনুপযুক্ত বিষয়বস্তু শনাক্ত হয়েছে — ফিল্টার করা হয়েছে।',
      category: inputCheck.category,
    };
  }

  return { passed: true, reason: null, category: 'safe' };
}

declare module 'fastify' {
  interface FastifyInstance {
    checkInputGuardrails: typeof checkInputGuardrails;
    checkOutputGuardrails: typeof checkOutputGuardrails;
  }
}

const guardrailsPluginFn: FastifyPluginAsync = async (fastify) => {
  fastify.log.info('Guardrails middleware loaded — ethical filtering active');
  fastify.decorate('checkInputGuardrails', checkInputGuardrails);
  fastify.decorate('checkOutputGuardrails', checkOutputGuardrails);
};

export const guardrailsPlugin = fp(guardrailsPluginFn, {
  name: 'guardrails-plugin',
});
