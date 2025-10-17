'use client';

import { FormEvent, useMemo, useState } from 'react';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
};

type ModelPricing = {
  name: string;
  family: string;
  contextWindow: string;
  inputPrice: number;
  outputPrice: number;
  notes?: string;
};

const MODEL_PRICING: ModelPricing[] = [
  {
    name: 'gpt-4.1',
    family: 'Flagship multimodal',
    contextWindow: '128K tokens',
    inputPrice: 5,
    outputPrice: 15,
    notes: 'Most capable GPT-4.1 flagship model for multimodal production workloads.',
  },
  {
    name: 'gpt-4.1-mini',
    family: 'Flagship multimodal',
    contextWindow: '128K tokens',
    inputPrice: 0.6,
    outputPrice: 2.4,
    notes: 'Lightweight GPT-4.1 option balancing speed and intelligence.',
  },
  {
    name: 'gpt-4o',
    family: 'Omni',
    contextWindow: '128K tokens',
    inputPrice: 5,
    outputPrice: 15,
    notes: 'General purpose GPT-4o with fast multimodal capabilities.',
  },
  {
    name: 'gpt-4o-mini',
    family: 'Omni',
    contextWindow: '128K tokens',
    inputPrice: 0.15,
    outputPrice: 0.6,
    notes: 'Cost-effective GPT-4o mini with strong reasoning for production apps.',
  },
  {
    name: 'o1',
    family: 'Reasoning',
    contextWindow: '200K tokens',
    inputPrice: 15,
    outputPrice: 60,
    notes: 'State-of-the-art reasoning model for complex analytical tasks.',
  },
  {
    name: 'o1-mini',
    family: 'Reasoning',
    contextWindow: '200K tokens',
    inputPrice: 3,
    outputPrice: 12,
    notes: 'Faster o1 reasoning model optimized for iterative workloads.',
  },
  {
    name: 'gpt-4-turbo',
    family: 'Legacy GPT-4',
    contextWindow: '128K tokens',
    inputPrice: 10,
    outputPrice: 30,
    notes: 'Legacy GPT-4 Turbo model, still supported for existing integrations.',
  },
  {
    name: 'gpt-3.5-turbo',
    family: 'Legacy GPT-3.5',
    contextWindow: '16K tokens',
    inputPrice: 0.5,
    outputPrice: 1.5,
    notes: 'Legacy GPT-3.5 Turbo model for lightweight conversational use-cases.',
  },
];

const baseUrl = process.env.NODE_ENV === 'development' ? '' : '/ai-hackathon-2025';

const formatPrice = (price: number) => {
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }

  if (price >= 0.1) {
    return `$${price.toFixed(2)}`;
  }

  return `$${price.toFixed(4)}`;
};

const assistantReply = (messageCount: number) => {
  if (messageCount === 0) {
    return 'Welcome! Ask me anything about OpenAI models or scroll down to see the most recent pricing overview.';
  }

  return "I've recorded your question. Check out the pricing section below for a comprehensive comparison across models.";
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'assistant',
      content: assistantReply(0),
    },
  ]);
  const [input, setInput] = useState('');

  const totalModels = useMemo(() => MODEL_PRICING.length, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: prev.length,
        role: 'user',
        content: trimmed,
      },
      {
        id: prev.length + 1,
        role: 'assistant',
        content: assistantReply(prev.length),
      },
    ]);

    setInput('');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-20 pt-16 sm:px-10 lg:gap-14 lg:pt-24">
        <header className="flex flex-col gap-6 text-center sm:text-left">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <img
              className="h-10 w-10"
              src={`${baseUrl}/next.svg`}
              alt="OpenAI playground logo"
            />
            <div className="text-left">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">AI Hackathon 2025</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Experiment, chat, and track model pricing in real-time
              </h1>
            </div>
          </div>
          <p className="text-base text-slate-300 sm:text-lg">
            Build and test prompts while staying on top of the latest OpenAI token costs. Chat with the assistant and monitor
            pricing data without leaving the page.
          </p>
        </header>

        <section
          aria-labelledby="chat-heading"
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md"
        >
          <div className="flex flex-col gap-6 p-6 sm:p-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="chat-heading" className="text-xl font-semibold text-white sm:text-2xl">
                  Chat playground
                </h2>
                <p className="text-sm text-slate-300 sm:text-base">
                  Iterate on prompts and capture quick notes before moving down to the pricing section.
                </p>
              </div>
              <span className="text-xs uppercase tracking-[0.3em] text-slate-400">
                {messages.length} messages
              </span>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 max-h-[28rem] overflow-y-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm sm:text-base ${
                      message.role === 'user'
                        ? 'bg-violet-500/80 text-white'
                        : 'bg-white/10 text-slate-100'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed">{message.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="chat-input">
                Message the assistant
              </label>
              <input
                id="chat-input"
                name="chat"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about model limits, pricing, or capabilities..."
                className="w-full flex-1 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500 sm:text-base"
                autoComplete="off"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-2xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 sm:w-auto sm:text-base"
              >
                Send
              </button>
            </form>
          </div>
        </section>

        <section
          aria-labelledby="pricing-heading"
          className="rounded-3xl border border-white/10 bg-slate-950/60 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex flex-col gap-8 p-6 sm:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <h2 id="pricing-heading" className="text-2xl font-semibold text-white sm:text-3xl">
                  Latest OpenAI token prices
                </h2>
                <p className="text-sm text-slate-300 sm:text-base">
                  Updated February 2025. Values represent on-demand pricing in USD per 1 million tokens. Visit the official
                  OpenAI pricing guide for enterprise tiers and volume discounts.
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 rounded-2xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-left text-xs text-violet-100 sm:text-sm">
                <span className="font-semibold tracking-[0.2em] uppercase text-violet-200">
                  Snapshot
                </span>
                <span className="text-lg font-semibold text-white sm:text-xl">{totalModels} models</span>
                <p className="max-w-[16rem] text-xs leading-relaxed text-slate-200">
                  Pricing pulled from the public OpenAI documentation. Monitor updates regularly when planning launches.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
                <thead className="text-xs uppercase tracking-[0.25em] text-slate-400">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Model
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Family
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Context window
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Input (per 1M tokens)
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Output (per 1M tokens)
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {MODEL_PRICING.map((model) => (
                    <tr key={model.name} className="transition hover:bg-white/5">
                      <td className="px-4 py-4 font-semibold text-white">
                        {model.name}
                      </td>
                      <td className="px-4 py-4 text-slate-200">{model.family}</td>
                      <td className="px-4 py-4 text-slate-300">{model.contextWindow}</td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          {formatPrice(model.inputPrice)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                          {formatPrice(model.outputPrice)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-300">{model.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <p>
                Disclaimer: Pricing is provided for rapid prototyping during the hackathon and should be cross-checked with the
                official OpenAI documentation before making purchasing decisions. Rates may change without notice.
              </p>
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center gap-3 border-t border-white/10 pt-8 text-center text-xs text-slate-400 sm:flex-row sm:justify-between sm:text-left">
          <p>
            © {new Date().getFullYear()} AI Hackathon 2025. Built with Next.js and Tailwind CSS.
          </p>
          <div className="flex items-center gap-6">
            <a
              className="transition hover:text-white"
              href="https://openai.com/pricing"
              target="_blank"
              rel="noopener noreferrer"
            >
              OpenAI pricing
            </a>
            <a
              className="transition hover:text-white"
              href="https://platform.openai.com/docs/overview"
              target="_blank"
              rel="noopener noreferrer"
            >
              Platform docs
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
