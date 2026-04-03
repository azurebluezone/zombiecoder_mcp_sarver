import { FastifyPluginAsync } from 'fastify';

import { ChatRequestSchema } from '../utils/validation';
import { checkInputGuardrails } from '../plugins/guardrails';
import { calculateReliabilityScore } from '../utils/scoring';
import { verifyJWT } from './auth';

import { rewriteQuery } from '../pipeline/rewrite';
import { retrieveContext } from '../pipeline/retrieve';
import { buildSystemPrompt } from '../pipeline/prompt';
import { postCheckOutput } from '../pipeline/postcheck';
import { generateChatCompletion } from '../providers/llama/engine';

export const chatRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/completions', { preHandler: verifyJWT }, async (request, reply) => {
    const parseResult = ChatRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'ERR_VAL_001',
        message: 'Request validation failed',
        details: parseResult.error.issues,
      });
    }

    const { messages, stream, include_sources } = parseResult.data;
    const userMessage = messages[messages.length - 1]?.content || '';

    const inputCheck = checkInputGuardrails(userMessage);
    if (!inputCheck.passed) {
      return reply.status(422).send({
        error: 'ERR_GUARDRAIL_001',
        message: inputCheck.reason,
        category: inputCheck.category,
      });
    }

    const query = await rewriteQuery(userMessage);
    const rag = await retrieveContext(query);
    const reliabilityScore = calculateReliabilityScore(rag.distances, rag.sources);

    const systemPrompt = buildSystemPrompt({
      identity: fastify.identity,
      contextDocuments: rag.documents,
      disclaimer: reliabilityScore.disclaimer,
    });

    const requestOrigin = request.headers.origin;

    if (stream) {
      // IMPORTANT: Do not use reply.raw.writeHead here, otherwise Fastify plugins (like CORS)
      // may not inject headers reliably, causing browser CORS failures.
      reply.header('Content-Type', 'text/event-stream');
      reply.header('Cache-Control', 'no-cache');
      reply.header('Connection', 'keep-alive');

      // Ensure CORS headers are present for streaming responses in development.
      // (CORS plugin can be bypassed when using raw streaming primitives.)
      if (process.env.NODE_ENV !== 'production' && (requestOrigin === 'null' || requestOrigin)) {
        if (reply.getHeader('Access-Control-Allow-Origin') == null) {
          reply.header('Access-Control-Allow-Origin', requestOrigin ?? 'null');
        }
        if (reply.getHeader('Vary') == null) {
          reply.header('Vary', 'Origin');
        }
        if (reply.getHeader('Access-Control-Allow-Credentials') == null) {
          reply.header('Access-Control-Allow-Credentials', 'true');
        }
      }

      // Send headers now.
      reply.raw.flushHeaders?.();

      let fullResponse = '';

      try {
        await generateChatCompletion({
          systemPrompt,
          userMessage,
          stream: true,
          onChunk: (text) => {
            fullResponse += text;
            // OpenAI-compatible streaming shape for existing browser UI.
            reply.raw.write(
              `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`
            );
          },
        });

        const post = postCheckOutput({
          text: fullResponse,
          includeSources: Boolean(include_sources),
          sources: reliabilityScore.sources,
        });

        const doneEvent: any = {
          done: true,
          similarity_score: reliabilityScore.similarity_score,
          confidence: reliabilityScore.confidence,
          is_reliable: reliabilityScore.is_reliable,
        };

        if (reliabilityScore.disclaimer) doneEvent.disclaimer = reliabilityScore.disclaimer;
        if (include_sources && reliabilityScore.sources.length > 0) doneEvent.sources = reliabilityScore.sources;
        if (post.filtered) {
          doneEvent.filtered = true;
          doneEvent.filter_reason = post.filter_reason;
        }

        // Final event for UIs that want metadata.
        reply.raw.write(`data: ${JSON.stringify({ ...doneEvent, choices: [{ delta: {}, finish_reason: 'stop' }] })}\n\n`);
        // Sentinel for UIs expecting OpenAI's terminator.
        reply.raw.write('data: [DONE]\n\n');
        reply.raw.end();
        return;
      } catch (err) {
        fastify.log.error({ err, code: 'ERR_SYS_002' }, 'LLM inference failed');
        reply.raw.write(
          `data: ${JSON.stringify({ error: 'ERR_SYS_002', message: 'LLM Engine unavailable', choices: [{ delta: {}, finish_reason: 'error' }] })}\n\n`
        );
        reply.raw.write('data: [DONE]\n\n');
        reply.raw.end();
        return;
      }
    }

    try {
      const responseText = await generateChatCompletion({
        systemPrompt,
        userMessage,
        stream: false,
      });

      const post = postCheckOutput({
        text: responseText,
        includeSources: Boolean(include_sources),
        sources: reliabilityScore.sources,
      });

      const result: any = {
        response: post.text,
        similarity_score: reliabilityScore.similarity_score,
        confidence: reliabilityScore.confidence,
        is_reliable: reliabilityScore.is_reliable,
      };

      if (reliabilityScore.disclaimer) result.disclaimer = reliabilityScore.disclaimer;
      if (include_sources) {
        result.sources = reliabilityScore.sources;
        result.source_attribution = post.source_attribution;
      }

      if (post.filtered) {
        result.filtered = true;
        result.filter_reason = post.filter_reason;
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      fastify.log.error({ err, code: 'ERR_SYS_002' }, 'LLM inference failed');
      return reply.status(503).send({
        error: 'ERR_SYS_002',
        message: `LLM Engine unavailable: ${message}`,
      });
    }
  });
};
