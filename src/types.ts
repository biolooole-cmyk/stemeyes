export type SimulationLevel = 'beginner' | 'intermediate' | 'advanced';

export interface StructureInfo {
  id: string;
  name: string;
  description: string;
  function: string;
  features: string;
  clinicalSignificance: string;
}

export type PathologyType = 
  | 'none'
  | 'myopia'        // Короткозорість
  | 'hyperopia'     // Далекозорість
  | 'astigmatism'   // Астигматизм
  | 'cataract'      // Катаракта
  | 'glaucoma'      // Глаукома
  | 'retinal_degeneration' // Дегенерація сітківки
  | 'retinal_detachment'   // Відшарування сітківки
  | 'color_blindness';     // Дальтонізм

export interface SimulationState {
  level: SimulationLevel;
  pathology: PathologyType;
  lightIntensity: number; // 0 to 100
  focusDistance: number;  // 0 to 100
  isRunning: boolean;
  simulationSpeed: number; // 0.1 to 2
  currentPhase: number; // 0 to 6
}
