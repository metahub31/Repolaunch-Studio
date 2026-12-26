import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Check your Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractErrorMessage(error: unknown): { status: number; message: string } {
  if (error instanceof Error) {
    const msg = error.message || 'Unexpected AI service error.';
    if (msg.includes('GEMINI_API_KEY') || msg.includes('API_KEY_INVALID')) {
      return {
        status: 400,
        message: 'Gemini API key is missing or invalid. Please check Settings > Secrets.',
      };
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      return {
        status: 429,
        message: 'API rate limit reached. Please wait a moment and try again.',
      };
    }
    return { status: 500, message: msg };
  }
  return { status: 500, message: 'Failed to communicate with Gemini.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Generate 3 distinct, non-cliche GitHub project candidates
  app.post('/api/ideas/generate', async (req: Request, res: Response) => {
    try {
      const { domain, scope, interestPrompt } = req.body ?? {};
      const cleanDomain =
        typeof domain === 'string' && domain.trim() ? domain.trim() : 'Full-Stack & AI';
      const cleanScope =
        typeof scope === 'string' && scope.trim() ? scope.trim() : 'First Repo (Weekend)';
      const cleanPrompt =
        typeof interestPrompt === 'string' ? interestPrompt.trim().slice(0, 400) : '';

      const ai = getAiClient();

      const prompt = [
        `Generate 3 genuinely original, intuitive, portfolio-worthy GitHub project ideas for a developer starting out on GitHub.`,
        `Target domain: ${cleanDomain}.`,
        `Project scope: ${cleanScope}.`,
        cleanPrompt
          ? `Developer interests / context: "${cleanPrompt}".`
          : `Developer wants something innovative, intuitive, and impressive for a first flagship repository.`,
        `Avoid generic clones (no basic todo list, weather app, calculator, or generic chatbot wrapper).`,
        `Each idea must solve a concrete problem with a memorable visual or interactive hook, clear engineering story, and realistic tech stack (4-5 concise technologies).`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a principal software architect and open-source mentor helping new GitHub developers craft standout, intuitive projects. Return clean, practical, non-cliche engineering concepts.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ideas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {
                      type: Type.STRING,
                      description: 'Crisp, memorable project name (2-4 words).',
                    },
                    slug: {
                      type: Type.STRING,
                      description: 'Lowercase kebab-case GitHub repository slug.',
                    },
                    hook: {
                      type: Type.STRING,
                      description: 'One punchy sentence explaining what the project does.',
                    },
                    problemSolved: {
                      type: Type.STRING,
                      description: 'Concrete real-world pain point it addresses in 1-2 sentences.',
                    },
                    standoutFactor: {
                      type: Type.STRING,
                      description: 'Why recruiters or open-source developers immediately appreciate this repo.',
                    },
                    techStack: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '4 to 5 concise technology names.',
                    },
                    estimatedTime: {
                      type: Type.STRING,
                      description: 'Realistic build estimate, e.g. "2-3 days" or "1-2 weeks".',
                    },
                  },
                  required: [
                    'title',
                    'slug',
                    'hook',
                    'problemSolved',
                    'standoutFactor',
                    'techStack',
                    'estimatedTime',
                  ],
                },
              },
            },
            required: ['ideas'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      const ideas = Array.isArray(parsed.ideas)
        ? parsed.ideas.slice(0, 3).map((item: Record<string, unknown>, idx: number) => ({
            id: `idea_${Date.now()}_${idx}`,
            title: String(item.title || `Project Concept ${idx + 1}`),
            slug: String(item.slug || `project-concept-${idx + 1}`)
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, '-'),
            hook: String(item.hook || ''),
            problemSolved: String(item.problemSolved || ''),
            standoutFactor: String(item.standoutFactor || ''),
            techStack: Array.isArray(item.techStack)
              ? item.techStack.map((t) => String(t)).slice(0, 6)
              : ['TypeScript', 'React', 'Node.js'],
            estimatedTime: String(item.estimatedTime || '1 weekend'),
          }))
        : [];

      if (ideas.length === 0) {
        res.status(502).json({ error: 'Gemini returned an empty idea list. Please try again.' });
        return;
      }

      res.json({ ideas });
    } catch (error) {
      const { status, message } = extractErrorMessage(error);
      res.status(status).json({ error: message });
    }
  });

  // 2. Expand a chosen IdeaCandidate into a full ProjectBlueprint
  app.post('/api/blueprint/expand', async (req: Request, res: Response) => {
    try {
      const { candidate, domain, scope } = req.body ?? {};
      if (!candidate || typeof candidate.title !== 'string') {
        res.status(400).json({ error: 'Invalid project candidate provided.' });
        return;
      }

      const ai = getAiClient();
      const prompt = [
        `Expand this GitHub project idea into a complete, launch-ready repository blueprint:`,
        `Title: ${candidate.title}`,
        `Slug: ${candidate.slug}`,
        `Hook: ${candidate.hook}`,
        `Problem Solved: ${candidate.problemSolved}`,
        `Standout Factor: ${candidate.standoutFactor}`,
        `Tech Stack: ${(candidate.techStack || []).join(', ')}`,
        `Domain: ${domain || 'Full-Stack & AI'}`,
        `Scope: ${scope || 'First Repo (Weekend)'}`,
        ``,
        `Requirements:`,
        `1. architectureSteps: Exactly 4 sequential architectural layers (e.g., Client Interface, API Gateway, Core Engine, Persistence) explaining data flow.`,
        `2. milestones: 6 concrete, beginner-friendly implementation tasks split across "Setup", "Core Build", and "Polish & Ship".`,
        `3. readmeMarkdown: A polished, GitHub-flavored README.md with title, concise summary, key features, tech stack list, quickstart bash commands, and architecture notes. Use clean Markdown without HTML tags.`,
        `4. starterFiles: Exactly 5 practical starter files for the repo (README.md, .gitignore, .env.example, package.json or pyproject.toml, and a core source entry file like src/index.ts or server.ts) with realistic, clean starter code.`,
        `5. launchKit: A repository description strictly under 160 characters, 5 lowercase GitHub topic tags, and a concise 2-sentence launch post for LinkedIn/X.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'You are an experienced staff engineer crafting complete, practical GitHub repository blueprints for new builders. Keep code clean, idiomatic, and ready to copy into a real repository.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tagline: { type: Type.STRING },
              problemStatement: { type: Type.STRING },
              whyItStandsOut: { type: Type.STRING },
              architectureSteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    layer: { type: Type.STRING },
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['layer', 'title', 'detail'],
                },
              },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: {
                      type: Type.STRING,
                      description: 'One of: Setup, Core Build, Polish & Ship',
                    },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['phase', 'title', 'description'],
                },
              },
              readmeMarkdown: { type: Type.STRING },
              starterFiles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING },
                    language: { type: Type.STRING },
                    description: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['path', 'language', 'description', 'content'],
                },
              },
              launchKit: {
                type: Type.OBJECT,
                properties: {
                  repoDescription: { type: Type.STRING },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  launchPost: { type: Type.STRING },
                },
                required: ['repoDescription', 'topics', 'launchPost'],
              },
            },
            required: [
              'tagline',
              'problemStatement',
              'whyItStandsOut',
              'architectureSteps',
              'milestones',
              'readmeMarkdown',
              'starterFiles',
              'launchKit',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const data = JSON.parse(raw);
      const now = new Date().toISOString();

      const validPhase = (p: string): 'Setup' | 'Core Build' | 'Polish & Ship' => {
        if (p === 'Setup' || p === 'Core Build' || p === 'Polish & Ship') return p;
        if (p.toLowerCase().includes('setup')) return 'Setup';
        if (p.toLowerCase().includes('polish') || p.toLowerCase().includes('ship')) {
          return 'Polish & Ship';
        }
        return 'Core Build';
      };

      const blueprint = {
        id: `bp_${Date.now()}`,
        slug: String(candidate.slug || 'my-github-project'),
        title: String(candidate.title),
        tagline: String(data.tagline || candidate.hook || ''),
        domain: domain || 'Full-Stack & AI',
        scope: scope || 'First Repo (Weekend)',
        problemStatement: String(data.problemStatement || candidate.problemSolved || ''),
        whyItStandsOut: String(data.whyItStandsOut || candidate.standoutFactor || ''),
        techStack: Array.isArray(candidate.techStack) ? candidate.techStack : [],
        architectureSteps: Array.isArray(data.architectureSteps)
          ? data.architectureSteps.slice(0, 4).map((step: Record<string, unknown>, i: number) => ({
              id: `arch_${i}`,
              layer: String(step.layer || `Layer ${i + 1}`),
              title: String(step.title || ''),
              detail: String(step.detail || ''),
            }))
          : [],
        milestones: Array.isArray(data.milestones)
          ? data.milestones.map((m: Record<string, unknown>, i: number) => ({
              id: `ms_${Date.now()}_${i}`,
              phase: validPhase(String(m.phase || 'Core Build')),
              title: String(m.title || `Task ${i + 1}`),
              description: String(m.description || ''),
              completed: false,
            }))
          : [],
        readmeMarkdown: String(data.readmeMarkdown || `# ${candidate.title}\n\n${candidate.hook}`),
        starterFiles: Array.isArray(data.starterFiles)
          ? data.starterFiles.map((f: Record<string, unknown>) => ({
              path: String(f.path || 'README.md'),
              language: String(f.language || 'text'),
              description: String(f.description || ''),
              content: String(f.content || ''),
            }))
          : [],
        launchKit: {
          repoDescription: String(data.launchKit?.repoDescription || candidate.hook || '').slice(
            0,
            160
          ),
          topics: Array.isArray(data.launchKit?.topics)
            ? data.launchKit.topics.map((t: unknown) =>
                String(t).toLowerCase().replace(/[^a-z0-9-]/g, '-')
              )
            : ['open-source', 'typescript'],
          launchPost: String(data.launchKit?.launchPost || ''),
        },
        createdAt: now,
        updatedAt: now,
      };

      res.json({ blueprint });
    } catch (error) {
      const { status, message } = extractErrorMessage(error);
      res.status(status).json({ error: message });
    }
  });

  // 3. Targeted AI refinement for README.md
  app.post('/api/readme/refine', async (req: Request, res: Response) => {
    try {
      const { title, readmeMarkdown, instruction } = req.body ?? {};
      if (typeof readmeMarkdown !== 'string' || typeof instruction !== 'string' || !instruction.trim()) {
        res.status(400).json({ error: 'Both README content and a refinement instruction are required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          `Project Title: ${typeof title === 'string' ? title : 'GitHub Repository'}`,
          `Refinement Request: ${instruction.trim().slice(0, 300)}`,
          ``,
          `Current README.md:`,
          `\`\`\`markdown`,
          readmeMarkdown.slice(0, 12000),
          `\`\`\``,
        ].join('\n'),
        config: {
          systemInstruction:
            'You are a technical documentation editor. Apply the requested improvement to the README.md while preserving accurate project details and clean GitHub-flavored Markdown. Output ONLY the updated Markdown text inside the JSON schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              updatedMarkdown: {
                type: Type.STRING,
                description: 'The complete updated README.md content.',
              },
            },
            required: ['updatedMarkdown'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      const updatedMarkdown = String(parsed.updatedMarkdown || '').trim();
      if (!updatedMarkdown) {
        res.status(502).json({ error: 'Could not generate an updated README. Please try again.' });
        return;
      }

      res.json({ readmeMarkdown: updatedMarkdown });
    } catch (error) {
      const { status, message } = extractErrorMessage(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RepoLaunch Studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
