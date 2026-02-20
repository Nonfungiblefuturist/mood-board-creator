"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Palette, Wand2, Grid, Download, Plus, Trash2, Lock, Unlock,
  RefreshCw, Sparkles, X, Menu, Settings, FileText, Copy, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface BoardImage {
  id: string;
  url: string;
  alt: string;
  locked: boolean;
}

interface PaletteColor {
  hex: string;
  name: string;
}

const STYLE_TAGS = [
  "Minimalist", "Bohemian", "Cyberpunk", "Vintage", "Scandinavian", 
  "Tropical", "Industrial", "Art Deco", "Mid-Century", "Rustic"
];

const DEMO_IMAGES = [
  { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop", alt: "Mountain landscape", colors: ["#4a5568", "#718096", "#a0aec0", "#e2e8f0", "#f7fafc"] },
  { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop", alt: "Ocean waves", colors: ["#1a365d", "#2b6cb0", "#4299e1", "#63b3ed", "#bee3f8"] },
  { url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=400&fit=crop", alt: "Abstract texture", colors: ["#744210", "#975a16", "#c05621", "#dd6b20", "#ed8936"] },
  { url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&h=400&fit=crop", alt: "Urban architecture", colors: ["#1a202c", "#2d3748", "#4a5568", "#718096", "#a0aec0"] },
  { url: "https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=400&h=400&fit=crop", alt: "Botanical", colors: ["#22543d", "#276749", "#2f855a", "#38a169", "#48bb78"] },
  { url: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&h=400&fit=crop", alt: "Geometric pattern", colors: ["#702459", "#97266d", "#b83280", "#d53f8c", "#ed64a6"] },
  { url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&h=400&fit=crop", alt: "Sunset gradient", colors: ["#c53030", "#dd6b20", "#d69e2e", "#38a169", "#3182ce"] },
  { url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=400&h=400&fit=crop", alt: "Purple gradient", colors: ["#553c9a", "#6b46c1", "#805ad5", "#9f7aea", "#b794f4"] },
  { url: "https://images.unsplash.com/photo-1579546929662-711aa81148cf?w=400&h=400&fit=crop", alt: "Warm tones", colors: ["#9c4221", "#c05621", "#dd6b20", "#ed8936", "#f6ad55"] },
  { url: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=400&h=400&fit=crop", alt: "Cool blue", colors: ["#2a4365", "#2c5282", "#2b6cb0", "#4299e1", "#63b3ed"] },
  { url: "https://images.unsplash.com/photo-1557682224-5b8590cd9ec5?w=400&h=400&fit=crop", alt: "Neon", colors: ["#702459", "#97266d", "#b83280", "#d53f8c", "#ed64a6"] },
  { url: "https://images.unsplash.com/photo-1557682268-e3955ed5d83f?w=400&h=400&fit=crop", alt: "Forest", colors: ["#1c4532", "#22543d", "#276749", "#2f855a", "#38a169"] },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"create" | "boards" | "settings">("create");
  const [boardName, setBoardName] = useState("My Mood Board");
  const [prompt, setPrompt] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [gridSize, setGridSize] = useState<"3x3" | "4x4">("3x3");
  const [images, setImages] = useState<BoardImage[]>([]);
  const [extractedPalette, setExtractedPalette] = useState<PaletteColor[]>([]);
  const [showDemoBadge, setShowDemoBadge] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [savedBoards, setSavedBoards] = useState<any[]>([]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("mood-boards");
    if (saved) setSavedBoards(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("mood-boards", JSON.stringify(savedBoards));
  }, [savedBoards]);

  const generateBoard = () => {
    const count = gridSize === "3x3" ? 9 : 16;
    const shuffled = [...DEMO_IMAGES].sort(() => Math.random() - 0.5).slice(0, count);
    const newImages = shuffled.map((img, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      url: img.url,
      alt: img.alt,
      locked: false,
    }));
    setImages(newImages);
    
    // Extract palette from first 5 images
    const palette = shuffled.slice(0, 5).flatMap(img => img.colors.slice(0, 1)).map((hex, idx) => ({
      hex,
      name: `Color ${idx + 1}`,
    }));
    setExtractedPalette(palette);
  };

  const toggleLock = (id: string) => {
    setImages(images.map(img => img.id === id ? { ...img, locked: !img.locked } : img));
  };

  const regenerateImage = (id: string) => {
    if (images.find(img => img.id === id)?.locked) return;
    const randomImg = DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)];
    setImages(images.map(img => 
      img.id === id ? { ...img, url: randomImg.url, alt: randomImg.alt } : img
    ));
  };

  const saveBoard = () => {
    const board = {
      id: Date.now().toString(),
      name: boardName,
      images,
      palette: extractedPalette,
      createdAt: new Date().toISOString(),
    };
    setSavedBoards([board, ...savedBoards]);
  };

  const exportBoard = () => {
    const data = JSON.stringify({ name: boardName, images, palette: extractedPalette }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${boardName.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
  };

  const exportStyleBrief = () => {
    const brief = `# Style Brief: ${boardName}

## Color Palette
${extractedPalette.map(c => `- ${c.hex} - ${c.name}`).join("\n")}

## Visual Direction
${selectedTags.length > 0 ? `Style: ${selectedTags.join(", ")}` : "No specific style selected"}
${prompt ? `\nPrompt: ${prompt}` : ""}

## Images
${images.map(img => `- ${img.alt}: ${img.url}`).join("\n")}

Generated on ${new Date().toLocaleDateString()}
`;
    const blob = new Blob([brief], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${boardName.replace(/\s+/g, "-").toLowerCase()}-brief.md`;
    a.click();
  };

  const copyColor = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const resetData = () => {
    localStorage.removeItem("mood-boards");
    setSavedBoards([]);
    setImages([]);
    setExtractedPalette([]);
  };

  return (
    <div className="min-h-screen bg-background">
      {showDemoBadge && (
        <div className="fixed top-4 right-4 z-50 bg-amber-100 border border-amber-300 text-amber-800 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <Sparkles size={16} />
          <span className="font-medium">Demo Mode</span>
          <button onClick={() => setShowDemoBadge(false)} className="ml-2 hover:text-amber-900">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex h-screen">
        <aside className={cn("bg-card border-r transition-all duration-300 flex flex-col", isSidebarOpen ? "w-64" : "w-16")}>
          <div className="p-4 border-b flex items-center justify-between">
            {isSidebarOpen && (
              <div>
                <h1 className="font-bold text-lg">Mood Board</h1>
                <p className="text-xs text-muted-foreground">Visual inspiration</p>
              </div>
            )}
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <Menu size={20} />
            </Button>
          </div>

          <nav className="flex-1 p-2 space-y-1">
            {[
              { id: "create", label: "Create", icon: Wand2 },
              { id: "boards", label: "My Boards", icon: Grid },
              { id: "settings", label: "Settings", icon: Settings },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  activeTab === id ? "bg-primary text-primary-foreground" : "hover:bg-accent text-muted-foreground"
                )}
              >
                <Icon size={20} />
                {isSidebarOpen && <span>{label}</span>}
              </button>
            ))}
          </nav>

          {isSidebarOpen && (
            <div className="p-4 border-t">
              <div className="text-sm text-muted-foreground">
                <p>{images.length} images</p>
                <p>{extractedPalette.length} colors</p>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 overflow-auto">
          {activeTab === "create" && (
            <div className="p-6 max-w-6xl mx-auto">
              <div className="mb-6">
                <Input
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  className="text-2xl font-bold border-0 bg-transparent px-0 focus-visible:ring-0"
                />
                <p className="text-muted-foreground">AI-powered mood board creator</p>
              </div>

              <Card className="mb-6">
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Describe your vision</label>
                    <Input
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g., Modern minimalist workspace with warm tones..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Style Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {STYLE_TAGS.map(tag => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-sm transition-colors",
                            selectedTags.includes(tag)
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted hover:bg-muted/80"
                          )}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Grid Size</label>
                    <div className="flex gap-2">
                      {["3x3", "4x4"].map(size => (
                        <button
                          key={size}
                          onClick={() => setGridSize(size as any)}
                          className={cn(
                            "px-4 py-2 rounded-lg border-2 transition-all",
                            gridSize === size ? "border-primary bg-primary/5" : "border-border"
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button onClick={generateBoard} className="w-full">
                    <Wand2 size={18} className="mr-2" />
                    Generate Mood Board
                  </Button>
                </CardContent>
              </Card>

              {images.length > 0 && (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={saveBoard}>
                        <Plus size={18} className="mr-2" />
                        Save Board
                      </Button>
                      <Button variant="outline" onClick={exportBoard}>
                        <Download size={18} className="mr-2" />
                        Export JSON
                      </Button>
                      <Button variant="outline" onClick={exportStyleBrief}>
                        <FileText size={18} className="mr-2" />
                        Style Brief
                      </Button>
                    </div>
                  </div>

                  <Card className="mb-6" ref={boardRef}>
                    <CardContent className="p-4">
                      <div className={cn(
                        "grid gap-2",
                        gridSize === "3x3" ? "grid-cols-3" : "grid-cols-4"
                      )}>
                        {images.map((image) => (
                          <div key={image.id} className="relative group aspect-square overflow-hidden rounded-lg bg-muted">
                            <img
                              src={image.url}
                              alt={image.alt}
                              className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={() => toggleLock(image.id)}
                                className={cn(
                                  "p-2 rounded-full transition-colors",
                                  image.locked ? "bg-primary text-primary-foreground" : "bg-white/20 text-white hover:bg-white/30"
                                )}
                              >
                                {image.locked ? <Lock size={16} /> : <Unlock size={16} />}
                              </button>
                              <button
                                onClick={() => regenerateImage(image.id)}
                                disabled={image.locked}
                                className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <RefreshCw size={16} />
                              </button>
                            </div>

                            {image.locked && (
                              <div className="absolute top-2 left-2 p-1.5 rounded-full bg-primary text-primary-foreground">
                                <Lock size={12} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {extractedPalette.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Palette size={20} />
                          Extracted Palette
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-3 flex-wrap">
                          {extractedPalette.map((color, idx) => (
                            <button
                              key={idx}
                              onClick={() => copyColor(color.hex)}
                              className="group relative"
                            >
                              <div
                                className="w-20 h-20 rounded-lg shadow-md transition-transform group-hover:scale-105"
                                style={{ backgroundColor: color.hex }}
                              />
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-black/50 text-white px-2 py-1 rounded text-xs">
                                  {copiedColor === color.hex ? (
                                    <span className="flex items-center gap-1">
                                      <Check size={12} /> Copied
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1">
                                      <Copy size={12} /> {color.hex}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === "boards" && (
            <div className="p-6 max-w-6xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">My Boards</h2>
                <p className="text-muted-foreground">Your saved mood boards</p>
              </div>

              {savedBoards.length === 0 ? (
                <Card className="p-12 text-center">
                  <Grid size={48} className="mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No saved boards</h3>
                  <p className="text-muted-foreground mb-4">Create and save your first mood board</p>
                  <Button onClick={() => setActiveTab("create")}>Create Board</Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedBoards.map((board) => (
                    <Card key={board.id} className="overflow-hidden">
                      <div className="aspect-video bg-muted grid grid-cols-4 gap-1 p-2">
                        {board.images.slice(0, 4).map((img: any, idx: number) => (
                          <img key={idx} src={img.url} alt={img.alt} className="w-full h-full object-cover rounded" />
                        ))}
                      </div>
                      <CardContent className="p-4">
                        <p className="font-medium truncate">{board.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(board.createdAt).toLocaleDateString()} • {board.images.length} images
                        </p>
                        <div className="flex gap-1 mt-2">
                          {board.palette.slice(0, 5).map((c: any, idx: number) => (
                            <div key={idx} className="w-6 h-6 rounded" style={{ backgroundColor: c.hex }} />
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="p-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-6">Settings</h2>

              <Card>
                <CardHeader>
                  <CardTitle>Data Management</CardTitle>
                  <CardDescription>Manage your saved boards</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="destructive" onClick={resetData}>
                    <Trash2 size={18} className="mr-2" />
                    Reset All Data
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
