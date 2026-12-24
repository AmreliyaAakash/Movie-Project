import React, { useState } from "react"
import { PlayCircleIcon } from "lucide-react"
import { dummyTrailers } from "../assets/assets"
import { reveal } from "../Lib/reveal"

const getEmbedUrl = (url) => {
    const id = url.split("v=")[1]
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&rel=0`
}

const TrailersSection = () => {
    const [currentIndex, setCurrentIndex] = useState(0)

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-44 py-16">

            <h2 ref={reveal} className="reveal-up text-white text-2xl sm:text-3xl font-bold tracking-tight mb-8">
                Trailers
            </h2>

            <div ref={reveal} className="reveal-scale bg-surface border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
                <div key={currentIndex} className="hero-entrance relative pt-[56.25%]">
                    <iframe
                        key={dummyTrailers[currentIndex].videoUrl}
                        src={getEmbedUrl(dummyTrailers[currentIndex].videoUrl)}
                        className="absolute top-0 left-0 w-full h-full"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        title="Trailer"
                    />
                </div>
            </div>

            {/* 🎞 THUMBNAILS */}
            <div className="stagger mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                {dummyTrailers.map((trailer, index) => (
                    <div key={index} ref={reveal} className="reveal-up">
                    <button
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`Play trailer ${index + 1}`}
                        className={`group relative block aspect-video w-full overflow-hidden rounded-xl border-2 cursor-pointer transition-all duration-300 ${index === currentIndex ? "border-primary shadow-lg shadow-primary/20" : "border-white/10 opacity-75 hover:border-white/30 hover:opacity-100"}`}
                    >
                        <img
                            src={trailer.image}
                            alt="trailer"
                            className="w-full h-full object-cover brightness-75 transition duration-500 group-hover:scale-105 group-hover:brightness-100"
                        />
                        <PlayCircleIcon className="absolute inset-0 m-auto w-10 h-10 text-white drop-shadow-lg transition-transform group-hover:scale-110" />
                    </button>
                    </div>
                ))}
            </div>

        </div>
    )
}

export default TrailersSection





