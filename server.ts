import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GoogleGenAI,
  Modality,
  Type,
} from '@google/genai';
import type { FunctionDeclaration, LiveServerMessage } from '@google/genai';
import nodemailer from 'nodemailer';
import { WebSocketServer, WebSocket } from 'ws';
import { buildAgentSystemInstruction } from './src/data/kamrulProfile.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared standard Interactions client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini Live API (gemini-4-live)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface EmailPayload {
  emailType: string;
  subject: string;
  senderName: string;
  senderEmail: string;
  message: string;
}

interface EmailDispatchResult {
  sent: boolean;
  needsSmtpSetup?: boolean;
  error?: string;
  recipient: string;
  mailtoUrl: string;
  summary: EmailPayload;
}

const KAMRUL_TARGET_EMAIL = 'kamrulhasan232535@gmail.com';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMailtoUrl(payload: EmailPayload): string {
  const subject = encodeURIComponent(`[${payload.emailType}] ${payload.subject}`);
  const body = encodeURIComponent(
    `From: ${payload.senderName} (${payload.senderEmail})\nCategory: ${payload.emailType}\n\n${payload.message}`
  );
  return `mailto:${KAMRUL_TARGET_EMAIL}?subject=${subject}&body=${body}`;
}

function parseSenderAddress(rawFrom: string | undefined, fallbackEmail: string): { name: string; email: string } {
  const trimmed = rawFrom?.trim();
  if (!trimmed) {
    return { name: 'Portfolio AI Agent', email: fallbackEmail };
  }
  const match = trimmed.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
  if (match) {
    return {
      name: (match[1] || 'Portfolio AI Agent').trim(),
      email: match[2].trim(),
    };
  }
  return { name: 'Portfolio AI Agent', email: trimmed };
}

async function sendPortfolioEmail(raw: Partial<EmailPayload>): Promise<EmailDispatchResult> {
  const summary: EmailPayload = {
    emailType: (raw.emailType || 'General Inquiry').trim(),
    subject: (raw.subject || 'Portfolio Inquiry').trim(),
    senderName: (raw.senderName || '').trim(),
    senderEmail: (raw.senderEmail || '').trim(),
    message: (raw.message || '').trim(),
  };

  const mailtoUrl = buildMailtoUrl(summary);

  if (
    !summary.senderName ||
    !summary.senderEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(summary.senderEmail) ||
    !summary.message
  ) {
    return {
      sent: false,
      error: 'Valid senderName, senderEmail, and message are required.',
      recipient: KAMRUL_TARGET_EMAIL,
      mailtoUrl,
      summary,
    };
  }

  const emailSubject = `[Portfolio · ${summary.emailType}] ${summary.subject}`;
  const textBody = [
    `New inquiry forwarded by Kamrul's Portfolio AI Agent`,
    ``,
    `Type: ${summary.emailType}`,
    `Subject: ${summary.subject}`,
    `Sender Name: ${summary.senderName}`,
    `Sender Email: ${summary.senderEmail}`,
    ``,
    `Message:`,
    summary.message,
  ].join('\n');
  const htmlBody = `
    <div style="font-family: sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin-bottom: 12px;">New Portfolio Inquiry</h2>
      <p><strong>Type:</strong> ${escapeHtml(summary.emailType)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(summary.subject)}</p>
      <p><strong>From:</strong> ${escapeHtml(summary.senderName)} (${escapeHtml(summary.senderEmail)})</p>
      <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e7eb;" />
      <p style="white-space: pre-wrap;">${escapeHtml(summary.message)}</p>
    </div>
  `;

  const emailWebhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  const smtpUser = (process.env.EMAIL_HOST_USER || process.env.SMTP_USER)?.trim();
  const smtpPass = (process.env.EMAIL_HOST_PASSWORD || process.env.SMTP_PASS)?.trim();
  const smtpHost = (process.env.EMAIL_HOST || process.env.SMTP_HOST)?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.EMAIL_PORT || process.env.SMTP_PORT) || 587;
  const useTls = String(process.env.EMAIL_USE_TLS ?? 'true').toLowerCase() === 'true';
  const defaultFrom = process.env.DEFAULT_FROM_EMAIL?.trim();
  const sender = parseSenderAddress(defaultFrom, smtpUser || KAMRUL_TARGET_EMAIL);

  const priorFailures: string[] = [];

  // 1. Google Apps Script / HTTPS Email Webhook (100% free, sends directly from your own Gmail over HTTPS 443)
  if (emailWebhookUrl) {
    try {
      const hookRes = await fetch(emailWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: KAMRUL_TARGET_EMAIL,
          replyTo: summary.senderEmail,
          subject: emailSubject,
          text: textBody,
          html: htmlBody,
          emailType: summary.emailType,
          senderName: summary.senderName,
          senderEmail: summary.senderEmail,
          message: summary.message,
        }),
      });
      const hookText = await hookRes.text().catch(() => '');
      let hookFailedMsg: string | null = null;
      if (!hookRes.ok) {
        hookFailedMsg = `Webhook error (${hookRes.status})`;
      } else if (hookText) {
        try {
          const parsed = JSON.parse(hookText) as { ok?: boolean; error?: string };
          if (parsed.ok === false) {
            hookFailedMsg = parsed.error || 'Webhook returned ok=false';
          }
        } catch {
          // Non-JSON 200 response from Apps Script is treated as success
        }
      }
      if (!hookFailedMsg) {
        return {
          sent: true,
          recipient: KAMRUL_TARGET_EMAIL,
          mailtoUrl,
          summary,
        };
      }
      priorFailures.push(hookFailedMsg);
    } catch (err) {
      priorFailures.push(err instanceof Error ? err.message : 'Email webhook failed.');
    }
  }

  // 2. Resend HTTPS API (works cleanly on Render Free over HTTPS 443; free tier sends to account owner email without custom domain)
  if (resendApiKey) {
    try {
      const resendFrom =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Kamrul Portfolio AI <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [KAMRUL_TARGET_EMAIL],
          reply_to: summary.senderEmail,
          subject: emailSubject,
          text: textBody,
          html: htmlBody,
        }),
      });

      if (resendRes.ok) {
        return {
          sent: true,
          recipient: KAMRUL_TARGET_EMAIL,
          mailtoUrl,
          summary,
        };
      }
      const errText = await resendRes.text().catch(() => '');
      let parsedMsg = '';
      try {
        const parsed = JSON.parse(errText) as { message?: string };
        if (parsed?.message) parsedMsg = `: ${parsed.message}`;
      } catch {
        // ignore
      }
      priorFailures.push(`Resend API error (${resendRes.status})${parsedMsg}`);
    } catch (err) {
      priorFailures.push(err instanceof Error ? err.message : 'Resend API request failed.');
    }
  }

  // 3. Brevo HTTPS API (works cleanly on Render Free over HTTPS 443 when API key is enabled)
  if (brevoApiKey) {
    try {
      const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': brevoApiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender,
          to: [{ email: KAMRUL_TARGET_EMAIL, name: 'Kamrul Hasan' }],
          replyTo: { email: summary.senderEmail, name: summary.senderName },
          subject: emailSubject,
          textContent: textBody,
          htmlContent: htmlBody,
        }),
      });

      if (brevoRes.ok) {
        return {
          sent: true,
          recipient: KAMRUL_TARGET_EMAIL,
          mailtoUrl,
          summary,
        };
      }
      const errText = await brevoRes.text().catch(() => '');
      console.error('[sendPortfolioEmail] Brevo API error:', brevoRes.status, errText);
      const keyHint = brevoApiKey.startsWith('xsmtpsib-')
        ? ' (use Brevo v3 API key starting with xkeysib-, not SMTP key)'
        : '';
      let parsedMsg = '';
      try {
        const parsed = JSON.parse(errText) as { message?: string };
        if (parsed?.message) parsedMsg = `: ${parsed.message}`;
      } catch {
        // ignore JSON parse error
      }
      priorFailures.push(`Brevo API error (${brevoRes.status})${parsedMsg}${keyHint}`);
    } catch (err) {
      console.error('[sendPortfolioEmail] Brevo fetch failed:', err);
      priorFailures.push(err instanceof Error ? err.message : 'Brevo API request failed.');
    }
  }

  // 4. Fallback to SMTP (EMAIL_HOST_* or SMTP_*)
  if (!smtpUser || !smtpPass) {
    return {
      sent: false,
      needsSmtpSetup: priorFailures.length === 0,
      error:
        priorFailures.length > 0
          ? priorFailures.join(' | ')
          : 'Email credentials (RESEND_API_KEY, EMAIL_WEBHOOK_URL, BREVO_API_KEY, or SMTP) are not configured on the server.',
      recipient: KAMRUL_TARGET_EMAIL,
      mailtoUrl,
      summary,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort !== 465 && useTls,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const smtpFrom =
      smtpHost.toLowerCase().includes('gmail')
        ? `"Portfolio AI Agent" <${smtpUser}>`
        : defaultFrom || `"Portfolio AI Agent" <${smtpUser}>`;

    await transporter.sendMail({
      from: smtpFrom,
      to: KAMRUL_TARGET_EMAIL,
      replyTo: `"${summary.senderName}" <${summary.senderEmail}>`,
      subject: emailSubject,
      text: textBody,
      html: htmlBody,
    });

    return {
      sent: true,
      recipient: KAMRUL_TARGET_EMAIL,
      mailtoUrl,
      summary,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'SMTP delivery failed.';
    console.error('[sendPortfolioEmail] SMTP error:', err);
    return {
      sent: false,
      error: priorFailures.length > 0 ? `${priorFailures.join(' | ')} | SMTP: ${errMsg}` : errMsg,
      recipient: KAMRUL_TARGET_EMAIL,
      mailtoUrl,
      summary,
    };
  }
}

interface WhatsAppPayload {
  topic: string;
  senderName: string;
  senderContact: string;
  message: string;
}

interface WhatsAppDispatchResult {
  sent: boolean;
  needsWhatsAppApiSetup?: boolean;
  error?: string;
  recipient: string;
  whatsappUrl: string;
  summary: WhatsAppPayload;
}

const KAMRUL_WHATSAPP_NUMBER = (process.env.WHATSAPP_RECIPIENT_NUMBER || '8801816008035').replace(/\D/g, '') || '8801816008035';

function buildWhatsAppUrl(payload: WhatsAppPayload): string {
  const formattedText = [
    `Hello Kamrul,`,
    ``,
    `Topic: ${payload.topic}`,
    `From: ${payload.senderName} (${payload.senderContact})`,
    ``,
    payload.message,
  ].join('\n');
  return `https://wa.me/${KAMRUL_WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedText)}`;
}

async function sendPortfolioWhatsApp(raw: Partial<WhatsAppPayload>): Promise<WhatsAppDispatchResult> {
  const summary: WhatsAppPayload = {
    topic: (raw.topic || 'Portfolio Inquiry').trim(),
    senderName: (raw.senderName || '').trim(),
    senderContact: (raw.senderContact || '').trim(),
    message: (raw.message || '').trim(),
  };

  const whatsappUrl = buildWhatsAppUrl(summary);
  const displayRecipient = `+${KAMRUL_WHATSAPP_NUMBER}`;

  if (!summary.senderName || !summary.senderContact || !summary.message) {
    return {
      sent: false,
      error: 'senderName, senderContact, and message are required.',
      recipient: displayRecipient,
      whatsappUrl,
      summary,
    };
  }

  const waToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!waToken || !waPhoneId) {
    return {
      sent: false,
      needsWhatsAppApiSetup: true,
      recipient: displayRecipient,
      whatsappUrl,
      summary,
    };
  }

  try {
    const graphRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: KAMRUL_WHATSAPP_NUMBER,
          type: 'text',
          text: {
            body: [
              `New Portfolio WhatsApp Inquiry`,
              `Topic: ${summary.topic}`,
              `From: ${summary.senderName} (${summary.senderContact})`,
              ``,
              summary.message,
            ].join('\n'),
          },
        }),
      }
    );

    if (graphRes.ok) {
      return {
        sent: true,
        recipient: displayRecipient,
        whatsappUrl,
        summary,
      };
    }

    const errText = await graphRes.text().catch(() => '');
    console.error('[sendPortfolioWhatsApp] Graph API error:', graphRes.status, errText);
    return {
      sent: false,
      error: `WhatsApp API error (${graphRes.status})`,
      recipient: displayRecipient,
      whatsappUrl,
      summary,
    };
  } catch (err) {
    console.error('[sendPortfolioWhatsApp] Request error:', err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'WhatsApp delivery failed.',
      recipient: displayRecipient,
      whatsappUrl,
      summary,
    };
  }
}

const CHAT_AGENT_TOOLS = [
  {
    type: 'function' as const,
    name: 'sendEmailToKamrul',
    description:
      'Send an email directly to Kamrul Hasan (kamrulhasan232535@gmail.com). ONLY call this after collecting all 5 fields from the visitor: emailType, subject, senderName, senderEmail, and message.',
    parameters: {
      type: 'object',
      properties: {
        emailType: {
          type: 'string',
          description:
            'Kind or purpose of the email (e.g., Job Opportunity, Freelance Project, Collaboration, Security Inquiry, General Question).',
        },
        subject: {
          type: 'string',
          description: 'Clear subject line / topic for the email.',
        },
        senderName: {
          type: 'string',
          description: 'Full name of the person sending the email.',
        },
        senderEmail: {
          type: 'string',
          description: 'Valid email address of the sender so Kamrul can reply.',
        },
        message: {
          type: 'string',
          description: 'Complete message body to deliver to Kamrul.',
        },
      },
      required: ['emailType', 'subject', 'senderName', 'senderEmail', 'message'],
    },
  },
  {
    type: 'function' as const,
    name: 'sendWhatsAppToKamrul',
    description:
      'Prepare or send a WhatsApp message to Kamrul Hasan (+880 1816008035). ONLY call this after collecting all 4 fields from the visitor: topic, senderName, senderContact, and message.',
    parameters: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'Topic or purpose of the WhatsApp message (e.g., Job Opportunity, Project Inquiry, Quick Chat).',
        },
        senderName: {
          type: 'string',
          description: 'Full name of the person messaging Kamrul.',
        },
        senderContact: {
          type: 'string',
          description: 'Sender phone/WhatsApp number or email address so Kamrul can reply.',
        },
        message: {
          type: 'string',
          description: 'The WhatsApp message content to send to Kamrul.',
        },
      },
      required: ['topic', 'senderName', 'senderContact', 'message'],
    },
  },
];

const LIVE_EMAIL_DECLARATION: FunctionDeclaration = {
  name: 'sendEmailToKamrul',
  description:
    'Send an email directly to Kamrul Hasan (kamrulhasan232535@gmail.com) after collecting emailType, subject, senderName, senderEmail, and message from the user.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      emailType: { type: Type.STRING, description: 'Kind/purpose of email' },
      subject: { type: Type.STRING, description: 'Email subject or topic' },
      senderName: { type: Type.STRING, description: 'Sender full name' },
      senderEmail: { type: Type.STRING, description: 'Sender valid email address' },
      message: { type: Type.STRING, description: 'Email message body' },
    },
    required: ['emailType', 'subject', 'senderName', 'senderEmail', 'message'],
  },
};

const LIVE_WHATSAPP_DECLARATION: FunctionDeclaration = {
  name: 'sendWhatsAppToKamrul',
  description:
    'Send or prepare a WhatsApp message to Kamrul Hasan (+880 1816008035) after collecting topic, senderName, senderContact, and message from the user.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING, description: 'Topic or purpose of the WhatsApp message' },
      senderName: { type: Type.STRING, description: 'Sender full name' },
      senderContact: { type: Type.STRING, description: 'Sender phone/WhatsApp number or email' },
      message: { type: Type.STRING, description: 'WhatsApp message body' },
    },
    required: ['topic', 'senderName', 'senderContact', 'message'],
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    const hasWebhook = Boolean(process.env.EMAIL_WEBHOOK_URL?.trim());
    const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
    const hasBrevo = Boolean(process.env.BREVO_API_KEY?.trim());
    const hasSmtp = Boolean(
      (process.env.EMAIL_HOST_USER || process.env.SMTP_USER) &&
        (process.env.EMAIL_HOST_PASSWORD || process.env.SMTP_PASS)
    );
    const hasWhatsapp = Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
    );
    res.json({
      ok: true,
      hasKey: Boolean(process.env.GEMINI_API_KEY),
      emailConfigured: hasWebhook || hasResend || hasBrevo || hasSmtp,
      emailProvider: hasWebhook
        ? 'webhook'
        : hasResend
          ? 'resend'
          : hasBrevo
            ? 'brevo'
            : hasSmtp
              ? 'smtp'
              : 'none',
      whatsappConfigured: hasWhatsapp,
    });
  });

  // Streaming text chat via Gemini Interactions API (stateless history replay for clean zero-TTL reliability)
  app.post('/api/agent/chat', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const { message, history = [], language = 'auto' } = req.body as {
      message?: string;
      history?: ChatTurn[];
      language?: 'auto' | 'en' | 'bn';
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const formattedHistory = Array.isArray(history)
      ? history
          .slice(-10)
          .filter((t) => t && typeof t.text === 'string' && t.text.trim())
          .map((t) => ({
            type: t.role === 'user' ? ('user_input' as const) : ('model_output' as const),
            content: [{ type: 'text' as const, text: t.text }],
          }))
      : [];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const systemInstruction = buildAgentSystemInstruction(language);
    const turnInput = [
      ...formattedHistory,
      { type: 'user_input' as const, content: [{ type: 'text' as const, text: message.trim() }] },
    ];

    try {
      const interaction1 = await ai.interactions.create({
        model: 'gemini-helium',
        input: turnInput,
        system_instruction: systemInstruction,
        tools: CHAT_AGENT_TOOLS,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const functionCalls = (interaction1.steps ?? []).filter(
        (step): step is Extract<typeof step, { type: 'function_call' }> =>
          step.type === 'function_call'
      );

      if (functionCalls.length > 0) {
        const resultSteps = await Promise.all(
          functionCalls.map(async (call) => {
            if (call.name === 'sendEmailToKamrul') {
              const emailResult = await sendPortfolioEmail(
                (call.arguments ?? {}) as Partial<EmailPayload>
              );
              res.write(`data: ${JSON.stringify({ emailStatus: emailResult })}\n\n`);
              return {
                type: 'function_result' as const,
                call_id: call.id,
                name: call.name,
                result: JSON.stringify(emailResult),
              };
            }
            if (call.name === 'sendWhatsAppToKamrul') {
              const waResult = await sendPortfolioWhatsApp(
                (call.arguments ?? {}) as Partial<WhatsAppPayload>
              );
              res.write(`data: ${JSON.stringify({ whatsappStatus: waResult })}\n\n`);
              return {
                type: 'function_result' as const,
                call_id: call.id,
                name: call.name,
                result: JSON.stringify(waResult),
              };
            }
            return {
              type: 'function_result' as const,
              call_id: call.id,
              name: call.name,
              result: JSON.stringify({ error: `Unhandled tool: ${call.name}` }),
            };
          })
        );

        const stream2 = await ai.interactions.create({
          model: 'gemini-helium',
          input: [...turnInput, ...(interaction1.steps ?? []), ...resultSteps],
          system_instruction: systemInstruction,
          tools: CHAT_AGENT_TOOLS,
          generation_config: { thinking_level: 'low' },
          stream: true,
          store: false,
        });

        for await (const event of stream2) {
          if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
            res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
          }
        }
      } else {
        const replyText = interaction1.output_text ?? '';
        if (replyText) {
          res.write(`data: ${JSON.stringify({ delta: replyText })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Failed to generate response.';
      console.error('[/api/agent/chat] error:', error);
      res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
      res.end();
    }
  });

  // Text-to-Speech endpoint for reading chat replies aloud (returns base64 WAV)
  app.post('/api/agent/tts', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const { text } = req.body as { text?: string };
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    try {
      const cleanText = text.replace(/[*_`#]/g, '').slice(0, 1200);
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, articulate, confident software engineer speaking clearly in the language of the text',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice: 'Charon' }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'No audio returned by TTS model.' });
        return;
      }

      res.json({ audio: audio.data, mimeType: audio.mime_type ?? 'audio/wav' });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Failed to synthesize speech.';
      console.error('[/api/agent/tts] error:', error);
      res.status(500).json({ error: errMsg });
    }
  });

  // Contact inquiry submission handler
  app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body as {
      name?: string;
      email?: string;
      message?: string;
    };

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res.status(400).json({ error: 'Please complete your name, email, and message.' });
      return;
    }

    const emailResult = await sendPortfolioEmail({
      emailType: 'Portfolio Contact Form',
      subject: `Direct Portfolio Inquiry from ${name.trim()}`,
      senderName: name.trim(),
      senderEmail: email.trim(),
      message: message.trim(),
    });

    res.json({
      ok: true,
      sent: emailResult.sent,
      needsSmtpSetup: emailResult.needsSmtpSetup,
      error: emailResult.error,
      mailtoUrl: emailResult.mailtoUrl,
      receivedAt: new Date().toISOString(),
      recipient: KAMRUL_TARGET_EMAIL,
    });
  });

  // Vite dev middleware vs production static assets
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const publicPath = path.resolve(__dirname, 'public');
    app.use(express.static(publicPath));
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);

  // WebSocket bridge for Gemini Live API (/api/live)
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = request.url?.split('?')[0];
    if (urlPath === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      // Let Vite or non-live sockets pass cleanly without interfering
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket, request) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(JSON.stringify({ error: 'GEMINI_API_KEY is not configured on the server.' }));
      clientWs.close();
      return;
    }

    const reqUrl = new URL(request.url ?? '/api/live', 'http://localhost');
    const langParam = reqUrl.searchParams.get('lang');
    const initialLanguage: 'auto' | 'en' | 'bn' =
      langParam === 'bn' || langParam === 'en' ? langParam : 'auto';

    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;
    let sentConnected = false;

    const notifyConnected = () => {
      if (!sentConnected && clientWs.readyState === WebSocket.OPEN) {
        sentConnected = true;
        clientWs.send(JSON.stringify({ connected: true }));
      }
    };

    try {
      liveSession = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
          },
          tools: [{ functionDeclarations: [LIVE_EMAIL_DECLARATION, LIVE_WHATSAPP_DECLARATION] }],
          systemInstruction: buildAgentSystemInstruction(initialLanguage),
        },
        callbacks: {
          onopen: () => {
            notifyConnected();
          },
          onmessage: async (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;

            for (const call of message.toolCall?.functionCalls ?? []) {
              if (call.name === 'sendEmailToKamrul') {
                const emailResult = await sendPortfolioEmail(
                  (call.args ?? {}) as Partial<EmailPayload>
                );
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ emailStatus: emailResult }));
                }
                liveSession?.sendToolResponse({
                  functionResponses: [
                    {
                      id: call.id,
                      name: call.name,
                      response: emailResult as unknown as Record<string, unknown>,
                    },
                  ],
                });
              } else if (call.name === 'sendWhatsAppToKamrul') {
                const waResult = await sendPortfolioWhatsApp(
                  (call.args ?? {}) as Partial<WhatsAppPayload>
                );
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ whatsappStatus: waResult }));
                }
                liveSession?.sendToolResponse({
                  functionResponses: [
                    {
                      id: call.id,
                      name: call.name,
                      response: waResult as unknown as Record<string, unknown>,
                    },
                  ],
                });
              }
            }

            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ turnComplete: true }));
            }
          },
          onerror: (err) => {
            console.error('[/api/live] Gemini Live error:', err);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({ error: 'Voice connection encountered an error.' })
              );
            }
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ closed: true }));
              clientWs.close();
            }
          },
        },
      });
      notifyConnected();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unable to start live voice session.';
      console.error('[/api/live] connect error:', error);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: errMsg }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          audio?: string;
          text?: string;
          language?: 'auto' | 'en' | 'bn';
        };
        if (msg.audio) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.text) {
          liveSession.sendRealtimeInput({ text: msg.text });
        } else if (msg.language) {
          liveSession.sendContextUpdate({
            systemInstruction: buildAgentSystemInstruction(msg.language),
          });
        }
      } catch (err) {
        console.error('[/api/live] client message parse error:', err);
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        liveSession?.close();
      } catch {
        // ignore close errors
      }
      liveSession = null;
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
