"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Upload, Sparkles, Users, Zap, ImageIcon, Layers } from "lucide-react"

export default function HomePage() {
  const [dragActive, setDragActive] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [prompt, setPrompt] = useState("")
  const [selectedModel, setSelectedModel] = useState("google/gemini-3-pro-image-preview")
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file: File) => {
    setError(null)

    const maxBytes = 10 * 1024 * 1024
    if (!file.type.startsWith("image/")) {
      setError("请选择图片文件（PNG/JPG/WEBP 等）")
      return
    }
    if (file.size > maxBytes) {
      setError("图片过大，请选择 10MB 以内的图片")
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string)
      setGeneratedImages([])
    }
    reader.readAsDataURL(file)
  }

  const handleGenerate = async () => {
    setError(null)

    const trimmedPrompt = prompt.trim()
    if (!uploadedImage) {
      setError("请先上传图片")
      return
    }
    if (!trimmedPrompt) {
      setError("请输入提示词")
      return
    }

    setIsGenerating(true)
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          imageDataUrl: uploadedImage,
          model: selectedModel,
        }),
      })
      const data = (await res.json().catch(() => null)) as any
      if (!res.ok) {
        throw new Error(data?.error || "生成失败")
      }
      setGeneratedImages(Array.isArray(data?.images) ? data.images : [])
      if (!Array.isArray(data?.images) || data.images.length === 0) {
        setError("生成成功但未返回图片")
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "生成失败"
      setError(message)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🍌</span>
            <span className="text-2xl font-bold">Nano Banana</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm hover:text-primary transition-colors">
              Features
            </a>
            <a href="#showcase" className="text-sm hover:text-primary transition-colors">
              Showcase
            </a>
            <a href="#testimonials" className="text-sm hover:text-primary transition-colors">
              Reviews
            </a>
            <a href="#faq" className="text-sm hover:text-primary transition-colors">
              FAQ
            </a>
          </nav>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Try Now</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center relative overflow-hidden">
        <div className="absolute top-10 left-10 opacity-20 text-9xl">🍌</div>
        <div className="absolute bottom-10 right-10 opacity-20 text-9xl rotate-45">🍌</div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-banana/10 rounded-full mb-6 border border-banana/20">
            <Sparkles className="w-4 h-4 text-banana" />
            <span className="text-sm font-medium">The AI model that outperforms competitors</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-balance">Transform Images with AI Magic</h1>

          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Experience the future of AI image editing. Transform any photo with simple text prompts. Nano Banana
            delivers consistent character editing and scene preservation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <span>Start Editing</span>
              <span className="ml-2">🍌</span>
            </Button>
            <Button size="lg" variant="outline">
              View Examples
            </Button>
          </div>
        </div>
      </section>

      {/* Image Upload Section */}
      <section id="editor" className="container mx-auto px-4 py-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Get Started</h2>
          <p className="text-center text-muted-foreground mb-12">Experience the power of AI-powered image editing</p>

          <Card className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Upload Area */}
              <div>
                <h3 className="text-xl font-semibold mb-4">Upload Your Image</h3>
                <form
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className="relative"
                >
                  <input type="file" id="file-upload" accept="image/*" onChange={handleChange} className="hidden" />
                  <label
                    htmlFor="file-upload"
                    className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                      dragActive ? "border-banana bg-banana/5" : "border-border hover:border-banana/50 hover:bg-accent"
                    }`}
                  >
                    {uploadedImage ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={uploadedImage || "/placeholder.svg"}
                          alt="Uploaded"
                          fill
                          unoptimized
                          className="object-contain rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6">
                        <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="mb-2 text-sm font-medium">
                          <span className="text-primary">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP (MAX. 10MB)</p>
                      </div>
                    )}
                  </label>
                </form>
              </div>

              {/* Prompt Area */}
              <div>
                <h3 className="text-xl font-semibold mb-4">Enter Your Prompt</h3>
                <textarea
                  className="w-full h-32 p-4 border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring bg-background"
                  placeholder="Describe how you want to transform your image..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">AI Model</label>
                    <select
                      className="w-full p-2 border border-border rounded-lg bg-background"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                    >
                      <option value="google/gemini-3-pro-image-preview">Gemini 3 Pro Image Preview（Nano Banana Pro）</option>
                    </select>
                  </div>

                  <Button
                    className="w-full bg-banana text-black hover:bg-banana/90"
                    onClick={handleGenerate}
                    disabled={isGenerating || !uploadedImage || prompt.trim().length === 0}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {isGenerating ? "Generating..." : "Generate Now"}
                  </Button>

                  {error ? <p className="text-sm text-destructive">{error}</p> : null}
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4">Output Gallery</h3>
            {generatedImages.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedImages.map((src, index) => (
                  <Card key={`${src.slice(0, 32)}-${index}`} className="overflow-hidden">
                    <div className="relative h-64 w-full bg-muted/30">
                      <Image
                        src={src}
                        alt={`Generated ${index + 1}`}
                        fill
                        unoptimized
                        className="object-contain"
                      />
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-muted-foreground">
                <p>上传图片并输入提示词后点击 Generate Now，生成结果会显示在这里。</p>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Core Features</h2>
          <p className="text-center text-muted-foreground mb-12">Why Choose Nano Banana?</p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Natural Language Editing</h3>
              <p className="text-muted-foreground">
                Edit images using simple text prompts. Our AI understands complex instructions like GPT for images.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Character Consistency</h3>
              <p className="text-muted-foreground">
                Maintain perfect character details across edits. Excels at preserving faces and identities.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <ImageIcon className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Scene Preservation</h3>
              <p className="text-muted-foreground">
                Seamlessly blend edits with original backgrounds. Superior scene fusion technology.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">One-Shot Editing</h3>
              <p className="text-muted-foreground">
                Perfect results in a single attempt. Solve one-shot image editing challenges effortlessly.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <Layers className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-Image Context</h3>
              <p className="text-muted-foreground">
                Process multiple images simultaneously. Support for advanced multi-image editing workflows.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-banana/10 rounded-lg flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-banana" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI UGC Creation</h3>
              <p className="text-muted-foreground">
                Create consistent AI influencers and UGC content. Perfect for social media and marketing.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section id="showcase" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Showcase</h2>
          <p className="text-center text-muted-foreground mb-12">Lightning-Fast AI Creations</p>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 relative">
                <Image src="/ai-generated-mountain-landscape.jpg" alt="AI Generated Mountain" fill className="object-cover" />
              </div>
              <div className="p-6">
                <div className="inline-block px-3 py-1 bg-banana/10 text-banana text-sm rounded-full mb-2">
                  Nano Banana Speed
                </div>
                <h3 className="text-xl font-semibold mb-2">Ultra-Fast Mountain Generation</h3>
                <p className="text-muted-foreground">{"Created in 0.8 seconds with Nano Banana's optimized neural engine"}</p>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-green-500 to-emerald-600 relative">
                <Image src="/ai-generated-beautiful-garden.jpg" alt="AI Generated Garden" fill className="object-cover" />
              </div>
              <div className="p-6">
                <div className="inline-block px-3 py-1 bg-banana/10 text-banana text-sm rounded-full mb-2">
                  Nano Banana Speed
                </div>
                <h3 className="text-xl font-semibold mb-2">Instant Garden Creation</h3>
                <p className="text-muted-foreground">
                  Complex scene rendered in milliseconds using Nano Banana technology
                </p>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-orange-500 to-pink-600 relative">
                <Image src="/ai-generated-tropical-beach-sunset.jpg" alt="AI Generated Beach" fill className="object-cover" />
              </div>
              <div className="p-6">
                <div className="inline-block px-3 py-1 bg-banana/10 text-banana text-sm rounded-full mb-2">
                  Nano Banana Speed
                </div>
                <h3 className="text-xl font-semibold mb-2">Real-time Beach Synthesis</h3>
                <p className="text-muted-foreground">Nano Banana delivers photorealistic results at lightning speed</p>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-indigo-500 to-cyan-600 relative">
                <Image src="/ai-generated-northern-lights-aurora.jpg" alt="AI Generated Aurora" fill className="object-cover" />
              </div>
              <div className="p-6">
                <div className="inline-block px-3 py-1 bg-banana/10 text-banana text-sm rounded-full mb-2">
                  Nano Banana Speed
                </div>
                <h3 className="text-xl font-semibold mb-2">Rapid Aurora Generation</h3>
                <p className="text-muted-foreground">Advanced effects processed instantly with Nano Banana AI</p>
              </div>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button size="lg" variant="outline">
              Try Nano Banana Generator
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="container mx-auto px-4 py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">User Reviews</h2>
          <p className="text-center text-muted-foreground mb-12">What creators are saying</p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-banana rounded-full flex items-center justify-center text-2xl">👨‍🎨</div>
                <div>
                  <div className="font-semibold">AIArtistPro</div>
                  <div className="text-sm text-muted-foreground">Digital Creator</div>
                </div>
              </div>
              <p className="text-muted-foreground">
                {
                  '"This editor completely changed my workflow. The character consistency is incredible - miles ahead of competitors!"'
                }
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-banana rounded-full flex items-center justify-center text-2xl">👩‍💼</div>
                <div>
                  <div className="font-semibold">ContentCreator</div>
                  <div className="text-sm text-muted-foreground">UGC Specialist</div>
                </div>
              </div>
              <p className="text-muted-foreground">
                {'"Creating consistent AI influencers has never been easier. It maintains perfect face details across edits!"'}
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-banana rounded-full flex items-center justify-center text-2xl">📸</div>
                <div>
                  <div className="font-semibold">PhotoEditor</div>
                  <div className="text-sm text-muted-foreground">Professional Editor</div>
                </div>
              </div>
              <p className="text-muted-foreground">
                {'"One-shot editing is basically solved with this tool. The scene blending is so natural and realistic!"'}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">FAQs</h2>
          <p className="text-center text-muted-foreground mb-12">Frequently Asked Questions</p>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                What is Nano Banana?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {"It's a revolutionary AI image editing model that transforms photos using natural language prompts. This"}
                is currently one of the most powerful image editing models available, with exceptional consistency and
                superior performance for consistent character editing and scene preservation.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                How does it work?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Simply upload an image and describe your desired edits in natural language. The AI understands complex
                {
                  'instructions like "place the subject in a snowy mountain" or "change the background to a tropical beach". It processes your text prompt and generates perfectly edited images.'
                }
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                What makes it better than competitors?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                This model excels in character consistency, scene blending, and one-shot editing. Users report superior
                performance in preserving facial features and seamlessly integrating edits with backgrounds. It also
                supports multi-image context, making it ideal for creating consistent AI influencers.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                Can I use it for commercial projects?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {"Yes! It's perfect for creating AI UGC content, social media campaigns, and marketing materials. Many"}
                users leverage it for creating consistent AI influencers and product photography. The high-quality
                outputs are suitable for professional use.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                What types of edits can it handle?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                The editor handles complex edits including face completion, background changes, object placement, style
                transfers, and character modifications. It excels at understanding contextual instructions while
                maintaining photorealistic quality.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                How fast is the generation process?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Nano Banana is optimized for speed, with most generations completing in under a second. Our neural
                engine delivers lightning-fast results without compromising on quality, making it perfect for rapid
                iteration and real-time workflows.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🍌</span>
                <span className="text-xl font-bold">Nano Banana</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Transform any image with simple text prompts. Experience the future of AI image editing.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    API
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Documentation
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Cookie Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-12 pt-8 text-center text-sm text-muted-foreground">
            <p>© 2025 Nano Banana. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
