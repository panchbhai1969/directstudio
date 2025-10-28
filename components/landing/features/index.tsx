"use client"

import { FileManagementCard } from "./FileManagementCard"
import { TranscriptionCard } from "./TranscriptionCard"
import { TranslationCard } from "./TranslationCard"
import { BackgroundsCard } from "./BackgroundsCard"
import { ZoomDirectorCard } from "./ZoomDirectorCard"
import { CursorEffectsCard } from "./CursorEffectsCard"
import { FaceCameraCard } from "./FaceCameraCard"
import { DocumentCreationCard } from "./DocumentCreationCard"

export function FeaturesGrid() {
  return (
    <div className="grid md:grid-cols-2 gap-8 mb-20">
      <FileManagementCard />
      <TranscriptionCard />
      <TranslationCard />
      <BackgroundsCard />
      <ZoomDirectorCard />
      <CursorEffectsCard />
      <FaceCameraCard />
      <DocumentCreationCard />
    </div>
  )
}

// Export individual components for flexibility
export {
  FileManagementCard,
  TranscriptionCard,
  TranslationCard,
  BackgroundsCard,
  ZoomDirectorCard,
  CursorEffectsCard,
  FaceCameraCard,
  DocumentCreationCard
}