// lib/app.config.ts

import { outfitMatchingModule } from "./src/lib/outfitMatching";
import type { ContentModule } from "./src/lib/types";


// This is the only line that changes between the 50 apps.
// Point it at whichever content module this deployment should use.
export const activeModule: ContentModule = outfitMatchingModule;
// export const activeModule: ContentModule = weatherMatchingModule;
