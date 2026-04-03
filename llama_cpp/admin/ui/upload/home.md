

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vibe Code with Gemini - Google AI Studio</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #000;
            color: #fff;
            margin: 0;
            overflow-x: hidden;
        }
        .bg-grid {
            background-image: 
                linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
            background-size: 40px 40px;
        }
        .glow-box {
            background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%);
            border: 1px solid rgba(255,255,255,0.1);
        }
        .card-gradient {
            background: linear-gradient(180deg, #111 0%, #000 100%);
            border: 1px solid rgba(255,255,255,0.08);
        }
        .animate-pulse-slow {
            animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.6; }
        }
    </style>
<link rel="stylesheet" href="/index.css">
</head>
<body>
    <div id="root"></div>

    <script type="module">
        import React from 'https://esm.sh/react@19?dev';
        import ReactDOM from 'https://esm.sh/react-dom@19/client?dev';
        import htm from 'https://esm.sh/htm';
        import * as Lucide from 'https://esm.sh/lucide-react';

        const html = htm.bind(React.createElement);

        // --- Components ---

        const Header = () => html`
            <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <${Lucide.Sparkles} className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-semibold tracking-tight">Google AI Studio</span>
                    </div>
                    <nav className="hidden md:flex items-center gap-8">
                        <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Pricing</a>
                        <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Explore documentation</a>
                        <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Case studies</a>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-sm hover:bg-white/5 transition-colors">
                            <${Lucide.LogOut} className="w-4 h-4" />
                            Get started
                        </button>
                    </nav>
                </div>
            </header>
        `;

        const Hero = () => html`
            <section className="relative pt-24 pb-16 overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
                <div className="container mx-auto px-6 relative z-10 text-center">
                    <h1 className="text-5xl md:text-7xl font-light mb-6 tracking-tight">Vibe Code with Gemini</h1>
                    <p className="max-w-2xl mx-auto text-xl text-gray-400 font-light mb-12">
                        Turn your ideas into functional, shareable apps with AI features built-in by default. Go from Prompt to Product in AI Studio.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                        <button className="px-6 py-3 rounded-lg bg-white text-black font-medium flex items-center gap-2 hover:bg-gray-200 transition-colors">
                            <${Lucide.Terminal} className="w-4 h-4" />
                            Build your first app
                        </button>
                        <button className="px-6 py-3 rounded-lg border border-white/20 text-white font-medium flex items-center gap-2 hover:bg-white/5 transition-colors">
                            <${Lucide.Layout} className="w-4 h-4" />
                            Explore the app gallery
                        </button>
                    </div>

                    <div className="max-w-5xl mx-auto aspect-video rounded-2xl glow-box relative overflow-hidden flex items-center justify-center border border-white/20">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 blur-[120px] animate-pulse-slow" />
                        <div className="relative text-center">
                            <${Lucide.Sparkles} className="w-16 h-16 text-white mb-8 mx-auto opacity-80" />
                            <h2 className="text-4xl md:text-6xl font-medium leading-tight">
                                Go from idea to<br />app with Gemini
                            </h2>
                        </div>
                    </div>
                </div>
            </section>
        `;

        const Feature = ({ category, title, description, buttonLabel, reverse, mockup }) => html`
            <section className="py-24">
                <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-16">
                    <div className="flex-1 ${reverse ? 'md:order-last' : ''}">
                        <span className="text-sm font-medium text-gray-500 mb-4 block">${category}</span>
                        <h2 className="text-3xl md:text-4xl font-normal mb-6 tracking-tight leading-snug">${title}</h2>
                        <p className="text-lg text-gray-400 mb-8 leading-relaxed font-light">${description}</p>
                        <button className="px-5 py-2.5 rounded-lg border border-white/20 text-sm font-medium flex items-center gap-2 hover:bg-white/5 transition-colors">
                            <${Lucide.ArrowUpRight} className="w-4 h-4" />
                            ${buttonLabel}
                        </button>
                    </div>
                    <div className="flex-1 w-full flex justify-center">
                        ${mockup}
                    </div>
                </div>
            </section>
        `;

        const AIPromptMockup = () => html`
            <div className="w-full max-w-md aspect-square rounded-3xl bg-neutral-900 border border-white/10 p-6 flex flex-col gap-4 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center gap-3">
                        <${Lucide.Image} className="w-5 h-5 text-blue-400" />
                        <div className="text-sm text-gray-300">AI image editing</div>
                    </div>
                    <div className="text-xs text-gray-500">×</div>
                </div>
                <div className="mt-4 text-sm text-gray-400 italic">"Generate an app where I can upload a photo of myself..."</div>
                <div className="mt-auto pt-4 border-t border-white/5">
                    <div className="text-xs text-gray-500 mb-2">Model: <span className="text-white">Gemini 2.5 Pro</span></div>
                    <div className="h-10 w-full bg-blue-500/10 rounded-lg flex items-center px-4 border border-blue-500/30">
                        <span className="text-sm text-blue-400">Processing request...</span>
                    </div>
                </div>
            </div>
        `;

        const RemixMockup = () => html`
            <div className="w-full max-w-lg aspect-[16/10] rounded-xl bg-neutral-900 border border-white/10 overflow-hidden shadow-2xl">
                <div className="h-10 bg-white/5 border-b border-white/5 flex items-center px-4 gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><${Lucide.Rocket} className="w-3 h-3" /> Remix</span>
                    <span className="flex items-center gap-1">Share</span>
                    <span className="flex items-center gap-1">Versions</span>
                    <span className="flex items-center gap-1 ml-auto">Settings</span>
                </div>
                <div className="p-8">
                    <div className="text-6xl font-bold tracking-tighter opacity-20 mt-12">Forward</div>
                    <div className="text-xs text-gray-600 mt-2">THROUGH THE DECADES...</div>
                </div>
            </div>
        `;

        const CodeAssistantMockup = () => html`
            <div className="w-full max-w-md aspect-[3/4] rounded-3xl bg-neutral-900 border border-white/10 p-4 flex flex-col gap-4 shadow-2xl">
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="text-xs text-gray-500 mb-1">User</div>
                    <div className="text-sm">Please make the app match my mockup</div>
                    <div className="mt-3 p-2 bg-white/5 rounded-lg flex items-center gap-2 border border-white/10">
                        <${Lucide.Image} className="w-4 h-4 text-gray-400" />
                        <span className="text-xs text-gray-500">Mockup-Gemini95.png</span>
                    </div>
                </div>
                <div className="bg-blue-500/5 rounded-2xl p-4 border border-blue-500/20">
                    <div className="text-xs text-blue-400 mb-1">Gemini 3 Pro • Ran for 59s</div>
                    <div className="text-sm mb-4">Sounds great! I just looked at your mockup and can match the styles.</div>
                    <div className="space-y-2">
                        ${['components/GameScreen.tsx', 'components/CricketGame.tsx'].map(file => html`
                            <div key=${file} className="flex items-center justify-between p-2 bg-white/5 rounded-lg text-xs text-gray-400">
                                <span>${file}</span>
                                <div className="w-4 h-4 rounded-full border border-green-500/50 flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                </div>
                            </div>
                        `)}
                    </div>
                </div>
            </div>
        `;

        const GallerySection = () => html`
            <section className="py-32">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-normal mb-16 tracking-tight">Explore and remix apps<br />built in AI Studio</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        ${[
                            { title: "Home Canvas", tag: "Gemini Flash", image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800", desc: "Test furniture ideas with nano banana models." },
                            { title: "Past Forward", tag: "Gemini Flash", image: "https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&q=80&w=800", desc: "Visualize yourself through the decades." }
                        ].map((app, i) => html`
                            <div key=${i} className="group cursor-pointer">
                                <div className="aspect-video rounded-2xl overflow-hidden mb-6 bg-neutral-900 border border-white/10">
                                    <img src=${app.image} alt=${app.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80" />
                                </div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-medium">${app.title}</h3>
                                    <span className="text-xs text-gray-500 uppercase tracking-widest">${app.tag}</span>
                                </div>
                                <p className="text-sm text-gray-400 font-light leading-relaxed">${app.desc}</p>
                            </div>
                        `)}
                    </div>
                </div>
            </section>
        `;

        const ModelSection = () => {
            const models = [
                { name: "Gemini", icon: Lucide.Sparkles, desc: "Our state of the art models, excellent at coding and multimodal reasoning." },
                { name: "Imagen", icon: Lucide.Image, desc: "Our best image generation model yet, engineered for creativity." },
                { name: "Veo", icon: Lucide.Video, desc: "Latest video generation model designed to empower storytellers." },
                { name: "TTS", icon: Lucide.Mic2, desc: "Transform text input into single speaker or multi-speaker audio." },
                { name: "Gemma", icon: Lucide.Box, desc: "Lightweight open models built from Gemini technology." },
                { name: "Search", icon: Lucide.Search, desc: "Grounding capabilities for real-time web information." }
            ];

            return html`
                <section className="py-24 border-t border-white/5">
                    <div className="container mx-auto px-6">
                        <h2 className="text-2xl font-normal mb-12">Explore our models</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            ${models.map((model, i) => html`
                                <div key=${i} className="card-gradient p-8 rounded-2xl relative group hover:border-white/20 transition-colors cursor-pointer">
                                    <h3 className="text-xl font-medium mb-4">${model.name}</h3>
                                    <p className="text-sm text-gray-500 font-light leading-relaxed mb-12">${model.desc}</p>
                                    <div className="absolute bottom-8 right-8 text-gray-800">
                                        <${model.icon} className="w-12 h-12 stroke-[0.5px]" />
                                    </div>
                                </div>
                            `)}
                        </div>
                    </div>
                </section>
            `;
        };

        const Footer = () => html`
            <footer className="pt-32 pb-16 border-t border-white/5">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-32">
                        <div className="flex items-center justify-center gap-2 mb-6">
                            <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                <${Lucide.Sparkles} className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-3xl font-semibold tracking-tight">Google AI Studio</span>
                        </div>
                        <p className="text-xl text-gray-400 mb-10">Start exploring and building with Google's latest AI models</p>
                        <button className="px-6 py-3 rounded-full border border-white/20 text-sm hover:bg-white/5 transition-all flex items-center gap-2 mx-auto">
                            <${Lucide.LogOut} className="w-4 h-4" />
                            Sign up and get started
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-12 text-sm text-gray-500 justify-center">
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Documentation</a>
                        <a href="#" className="hover:text-white transition-colors">Pricing</a>
                    </div>
                </div>
            </footer>
        `;

        const App = () => html`
            <div className="min-h-screen bg-black text-white">
                <${Header} />
                <main>
                    <${Hero} />
                    <div className="space-y-24">
                        <${Feature} 
                            category="Build AI first apps"
                            title="Easily add AI features with just a prompt"
                            description="Build Mode helps you create AI-native apps. It integrates image generation, video understanding, and search grounding."
                            buttonLabel="Prompt your first app"
                            mockup=${html`<${AIPromptMockup} />`}
                        />
                        <${Feature} 
                            category="Deploy and share"
                            title="Remix apps and publish in minutes"
                            description="Start from scratch or remix an existing app. Deploy with Cloud Run and share with a single click."
                            buttonLabel="Explore gallery"
                            reverse=${true}
                            mockup=${html`<${RemixMockup} />`}
                        />
                        <${Feature} 
                            category="Advanced Coding"
                            title="Powered by Gemini 3 Pro Preview"
                            description="Describe your idea in natural language and build your app using our most advanced coding model."
                            buttonLabel="Start building"
                            mockup=${html`<${CodeAssistantMockup} />`}
                        />
                    </div>
                    <${GallerySection} />
                    <${ModelSection} />
                </main>
                <${Footer} />
            </div>
        `;

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(html`<${App} />`);
    </script>
<script type="module" src="/index.tsx"></script>
</body>
</html>
