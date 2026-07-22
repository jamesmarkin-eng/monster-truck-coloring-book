"use client"

import { useState, useRef, useEffect } from "react"
import { CameraCapture } from "./camera-capture"
import { CustomColoringPage } from "./custom-coloring-page"
import { Camera, Sparkles, ChevronRight, Star } from "lucide-react"
import { cn } from "@/lib/utils"

// Pre-made coloring pages with categories
const premadePages = [
  {
    id: "wave-wrecker",
    name: "Wave Wrecker",
    src: "/coloring-pages/wave-wrecker.jpg",
    difficulty: "easy",
  },
  {
    id: "megaladon",
    name: "Megaladon",
    src: "/coloring-pages/megaladon.png",
    difficulty: "medium",
  },
  {
    id: "rageasaur",
    name: "Rageasaur",
    src: "/coloring-pages/rageasaur.png",
    difficulty: "easy",
  },
  {
    id: "dino-steg",
    name: "Motosaurus",
    src: "/coloring-pages/dino-steg.jpg",
    difficulty: "hard",
  },
  {
    id: "skelesaurus",
    name: "Skelesaurus",
    src: "/coloring-pages/skelesaurus.png",
    difficulty: "medium",
  },
  {
    id: "zombie",
    name: "Zombie",
    src: "/coloring-pages/zombie.png",
    difficulty: "hard",
  },
  {
    id: "rhinomite",
    name: "Rhinomite",
    src: "/coloring-pages/rhinomite.png",
    difficulty: "medium",
  },
]

const difficultyConfig = {
  easy: { label: "Easy", stars: 1, color: "bg-accent text-accent-foreground" },
  medium: { label: "Medium", stars: 2, color: "bg-secondary text-secondary-foreground" },
  hard: { label: "Hard", stars: 3, color: "bg-primary text-primary-foreground" },
}

type AppView = "home" | "camera" | "coloring"

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const diff = difficultyConfig[difficulty as keyof typeof difficultyConfig]
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-[3px] border-foreground px-2.5 py-1",
        diff.color,
      )}
    >
      {Array.from({ length: diff.stars }).map((_, i) => (
        <Star key={i} className="w-3 h-3 fill-current" />
      ))}
      <span className="text-[11px] font-extrabold uppercase tracking-wide">{diff.label}</span>
    </div>
  )
}

function FeaturedCard({ page, onClick }: { page: (typeof premadePages)[0]; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex-shrink-0 w-[270px] snap-center press-pop",
        "rounded-3xl overflow-hidden",
        "bg-card border-4 border-foreground shadow-pop-lg",
        "text-left",
      )}
    >
      <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
        <img src={page.src || "/placeholder.svg"} alt={page.name} className="w-full h-full object-cover" />
      </div>
      <div className="absolute top-3 left-3">
        <DifficultyBadge difficulty={page.difficulty} />
      </div>
      <div className="border-t-4 border-foreground bg-card px-4 py-3 flex items-center justify-between gap-2">
        <h3 className="text-lg font-extrabold text-foreground truncate">{page.name}</h3>
        <span className="flex items-center justify-center w-9 h-9 rounded-full bg-primary text-primary-foreground border-[3px] border-foreground flex-shrink-0">
          <ChevronRight className="w-5 h-5" />
        </span>
      </div>
    </button>
  )
}

function TruckCard({ page, onClick }: { page: (typeof premadePages)[0]; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 p-3 rounded-3xl press-pop w-full text-left",
        "bg-card border-4 border-foreground shadow-pop",
      )}
    >
      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-muted flex-shrink-0 border-[3px] border-foreground">
        <img src={page.src || "/placeholder.svg"} alt={page.name} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-extrabold text-foreground text-lg truncate mb-1.5">{page.name}</h3>
        <DifficultyBadge difficulty={page.difficulty} />
      </div>
      <span className="flex items-center justify-center w-10 h-10 rounded-full bg-accent text-accent-foreground border-[3px] border-foreground flex-shrink-0">
        <ChevronRight className="w-5 h-5" />
      </span>
    </button>
  )
}

export function HomeScreen() {
  const [currentView, setCurrentView] = useState<AppView>("home")
  const [coloringImage, setColoringImage] = useState<string | null>(null)
  const [coloringPageName, setColoringPageName] = useState<string>("My Truck")
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const featured = premadePages.slice(0, 4)
  const allPages = premadePages

  // Track active featured card for the dot indicators
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      const scrollLeft = el.scrollLeft
      const cardWidth = 270 + 16 // card width + gap
      const idx = Math.round(scrollLeft / cardWidth)
      setActiveIndex(Math.min(idx, featured.length - 1))
    }
    el.addEventListener("scroll", handleScroll, { passive: true })
    return () => el.removeEventListener("scroll", handleScroll)
  }, [featured.length])

  const handleCameraCapture = (imageUrl: string) => {
    setColoringImage(imageUrl)
    setColoringPageName("My Truck")
    setCurrentView("coloring")
  }

  const handleSelectPremade = (page: (typeof premadePages)[0]) => {
    setColoringImage(page.src)
    setColoringPageName(page.name)
    setCurrentView("coloring")
  }

  const handleBack = () => {
    setCurrentView("home")
    setColoringImage(null)
  }

  if (currentView === "camera") {
    return <CameraCapture onImageCaptured={handleCameraCapture} onClose={() => setCurrentView("home")} />
  }

  if (currentView === "coloring" && coloringImage) {
    return <CustomColoringPage imageUrl={coloringImage} pageName={coloringPageName} onBack={handleBack} />
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Bold Header */}
      <header className="px-5 pt-12 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-primary border-4 border-foreground shadow-pop flex items-center justify-center animate-truck-bounce">
            <Star className="w-6 h-6 text-primary-foreground fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground leading-none tracking-tight text-balance">
              MONSTER TRUCKS
            </h1>
            <p className="text-sm font-bold text-primary mt-1 uppercase tracking-wide">Coloring Book</p>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-10">
        {/* AI Camera Hero */}
        <section className="px-5 mt-4">
          <button
            onClick={() => setCurrentView("camera")}
            className={cn(
              "w-full flex items-center gap-4 p-5 rounded-3xl press-pop text-left",
              "bg-primary text-primary-foreground",
              "border-4 border-foreground shadow-pop-lg",
              "min-h-[92px]",
            )}
          >
            <div className="w-16 h-16 rounded-2xl bg-accent border-4 border-foreground flex items-center justify-center flex-shrink-0">
              <Camera className="w-8 h-8 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <span className="text-xl font-extrabold block leading-tight">Scan Your Toy!</span>
              <span className="text-sm font-semibold opacity-90 block mt-1 leading-snug">
                AI turns your photo into a coloring page
              </span>
            </div>
            <Sparkles className="w-6 h-6 flex-shrink-0 fill-current" />
          </button>
        </section>

        {/* Featured Carousel */}
        <section className="mt-8">
          <div className="flex items-center justify-between px-5 mb-4">
            <h2 className="text-xl font-extrabold text-foreground uppercase tracking-tight">Featured</h2>
            <span className="text-xs font-extrabold text-secondary-foreground bg-secondary border-[3px] border-foreground rounded-full px-3 py-1">
              {featured.length} trucks
            </span>
          </div>

          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 pb-3 scrollbar-hide"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" }}
          >
            {featured.map((page) => (
              <FeaturedCard key={page.id} page={page} onClick={() => handleSelectPremade(page)} />
            ))}
          </div>

          {/* Dot indicators */}
          <div className="flex items-center justify-center gap-2 mt-3">
            {featured.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-2.5 rounded-full border-2 border-foreground transition-all duration-300",
                  i === activeIndex ? "w-7 bg-primary" : "w-2.5 bg-card",
                )}
              />
            ))}
          </div>
        </section>

        {/* All Trucks List */}
        <section className="mt-8 px-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-foreground uppercase tracking-tight">All Trucks</h2>
            <span className="text-xs font-extrabold text-accent-foreground bg-accent border-[3px] border-foreground rounded-full px-3 py-1">
              {allPages.length} ready
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {allPages.map((page) => (
              <TruckCard key={page.id} page={page} onClick={() => handleSelectPremade(page)} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
